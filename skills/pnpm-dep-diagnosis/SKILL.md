---
name: pnpm-dep-diagnosis
description: |
  pnpm 依赖问题诊断方法论。当用户遇到以下情况时触发：
  - "缺少组件/模块"但明明已经安装了
  - pnpm 项目中出现 "Cannot find module"、"is not a function"、"xxx is undefined" 等运行时错误，且依赖确实存在
  - 多个包共享全局单例（如 Vue plugin、EventBus、core registry）但行为不一致
  - pnpm 的 peer dependency 警告、依赖冲突、幽灵依赖（phantom dependency）问题
  - 用户提到 "pnpm 依赖"、"node_modules 问题"、"单例分裂"、"依赖隔离" 等关键词
  即使用户没有明确说 "pnpm"，只要报错模式符合单例分裂特征（注册了但找不到、安装了但 undefined），也应考虑使用此 skill。
---

# pnpm 依赖问题诊断方法论

## 核心认知

pnpm 使用**严格的依赖隔离**机制。每个包只能访问自己 `package.json` 中声明的依赖，而不是像 npm/yarn 那样通过 hoisting 让所有包共享 `node_modules`。

这种隔离在大多数情况下是优势（避免幽灵依赖），但当**多个包需要共享同一个全局单例对象**时，如果它们解析到了不同的物理实例，就会产生"明明安装了却找不到"的诡异现象。

## 诊断流程

### Step 1: 识别问题模式

当看到以下报错模式时，应立即怀疑**单例分裂**：

- 包 A 注册了某个东西（组件、插件、事件），包 B 说找不到
- `app.use(Plugin)` 执行了，但运行时 Plugin 提供的功能不生效
- 同一个库的两个消费者表现不一致

关键特征：**代码逻辑没有错，安装也没有遗漏，但运行时就是不工作。**

### Step 2: 定位共享核心包

找到问题涉及的**核心单例包**。通常是：
- UI 框架的核心注册器（如 `@vxe-ui/core` 的 `VxeUI`）
- Vue/React 的 plugin 系统
- 任何使用全局 Map/Set/Object 来注册和查找的包

```bash
# 查看核心包的依赖来源
pnpm why <core-package>
```

### Step 3: 检查是否存在多个物理实例

```bash
# 在 .pnpm 目录中查找同一个包的多个实例
find node_modules/.pnpm -maxdepth 1 -type d -name '<package-name>@*'
```

如果找到多个目录（通常后缀不同，如 `typescript@5.8.3_` vs `typescript@6.0.2_`），说明存在多实例。

### Step 4: 追踪解析路径

确认不同的消费者实际解析到了哪个实例：

```bash
# 模拟包 A 解析核心包的路径
node -e "console.log(require.resolve('<core-package>', { paths: ['node_modules/.pnpm/<package-A>@.../node_modules/<package-A>/es/'] }))"

# 模拟包 B 解析核心包的路径
node -e "console.log(require.resolve('<core-package>', { paths: ['node_modules/.pnpm/<package-B>@.../node_modules/<package-B>/es/'] }))"
```

如果两个路径指向不同的物理目录，问题确认。

### Step 5: 分析分裂原因

多实例的常见原因：

1. **transitive peer dependency 版本差异** — 某个上游包（如 `vue`）将 `typescript` 声明为 peer dependency（`"*"`），当项目中存在多个 typescript 版本时，下游包会被复制成多个实例
2. **幽灵依赖** — 包 A 在代码中 `import` 了包 C，但 `package.json` 没有声明对 C 的依赖。pnpm 的严格模式下，A 只能通过 `.pnpm/node_modules/` 的公共链接解析 C，而这个公共链接可能指向错误的实例
3. **lockfile 历史残留** — 升级依赖后 lockfile 没有完全清理旧版本的解析记录

```bash
# 检查 pnpm 公共 hoisted 链接指向哪个实例
realpath node_modules/.pnpm/node_modules/<core-package>

# 对比各消费者实例内部的链接
realpath node_modules/.pnpm/<consumer-A>@.../node_modules/<core-package>
realpath node_modules/.pnpm/<consumer-B>@.../node_modules/<core-package>
```

### Step 6: 选择修复方案

按推荐优先级排列：

#### 方案 1: 清理 lockfile（推荐，彻底）

如果原因是 lockfile 历史残留或 peer dependency 版本分叉：

```bash
rm pnpm-lock.yaml && rm -f node_modules/.modules.yaml && pnpm install
```

重新生成 lockfile 会让 pnpm 基于当前 `package.json` 重新解析所有依赖，消除历史残留。

#### 方案 2: 显式声明 + Vite alias（稳妥，防御性）

在 `package.json` 中显式添加核心包为项目依赖，确保根目录有统一实例：

```json
{
  "dependencies": {
    "<core-package>": "^x.y.z"
  }
}
```

在 `vite.config.ts` 中添加 alias，强制 bundler 使用同一个实例：

```ts
resolve: {
  alias: {
    "<core-package>": fileURLToPath(
      new URL("./node_modules/<core-package>", import.meta.url)
    ),
  },
}
```

此方案可作为方案 1 的补充防御层，避免未来升级时再次踩坑。

#### 方案 3: pnpm overrides（强制统一版本）

在 `package.json` 中使用 pnpm 的 overrides 强制所有依赖使用同一版本：

```json
{
  "pnpm": {
    "overrides": {
      "<problematic-package>": "<version>"
    }
  }
}
```

#### 方案 4: .npmrc 配置提升

```ini
# .npmrc
public-hoist-pattern[]=*<core-package>*
```

或极端情况下：

```ini
shamefully-hoist=true
```

注意：`shamefully-hoist=true` 会破坏 pnpm 的依赖隔离优势，仅作最后手段。

## 经典案例：vxe-table "缺少 vxe-form 组件"

### 现象

```
[vxe table v4.18.10] 缺少 "vxe-form" 组件，请检查是否正确安装。
[vxe table v4.18.10] 缺少 "vxe-pager" 组件，请检查是否正确安装。
```

`main.ts` 中 `app.use(VxeUI)` 和 `app.use(VXETable)` 都正确调用了，`vxe-pc-ui` 也安装了。

### 根因

`vxe-pc-ui` 和 `vxe-table` 都依赖 `@vxe-ui/core`，通过其 `VxeUI` 单例注册和查找组件。但 pnpm 因为 `vue@3.6.0-beta.9` 的 peer dependency `"typescript": "*"` 和项目中存在两个 typescript 版本（5.8.3 残留 + 6.0.2 当前），为 `@vxe-ui/core` 创建了两个实例：

- `vxe-pc-ui` -> `@vxe-ui/core` (typescript@6.0.2) -> 注册了 VxeForm
- `vxe-table` -> `@vxe-ui/core` (typescript@5.8.3) -> 查找 VxeForm -> 找不到

### 诊断命令

```bash
# 1. 发现两个 @vxe-ui/core 实例
find node_modules/.pnpm -maxdepth 1 -type d -name '@vxe-ui+core@*'

# 2. 确认解析路径不同
node -e "console.log(require.resolve('@vxe-ui/core', { paths: ['node_modules/.pnpm/vxe-table@.../node_modules/vxe-table/es/ui'] }))"
node -e "console.log(require.resolve('@vxe-ui/core', { paths: ['node_modules/.pnpm/vxe-pc-ui@.../node_modules/vxe-pc-ui/es/form'] }))"

# 3. 发现 typescript 5.8.3 残留
find node_modules/.pnpm -maxdepth 1 -type d -name 'typescript@5.8.3*'
```

### 修复

1. 删除 `pnpm-lock.yaml`，重新 `pnpm install`，消除 typescript@5.8.3 残留
2. `package.json` 显式添加 `"@vxe-ui/core": "^4.4.3"`
3. `vite.config.ts` 添加 `@vxe-ui/core` alias 作为防御层

## 速查清单

遇到 pnpm 项目中"安装了却找不到"的问题时：

- [ ] 确认报错涉及的核心包是什么（通常是某个全局注册器/单例）
- [ ] `pnpm why <core-package>` 查看依赖来源
- [ ] `find node_modules/.pnpm -maxdepth 1 -name '<core-package>@*'` 检查多实例
- [ ] `node -e "require.resolve(...)"` 确认不同消费者的解析路径
- [ ] 如果存在多实例，检查 peer dependency 传播链和 lockfile 残留
- [ ] 优先用「清理 lockfile」修复，辅以「显式声明 + alias」防御
