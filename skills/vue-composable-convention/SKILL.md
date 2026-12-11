---
name: vue-composable-convention
description: 'Vue composable（hook）编写规范。当需要新建或重构 Vue composable 文件（useXxx.ts）时使用。触发词：新建 composable、抽 hook、useXxx、hook 规范、proxyRefs、内部状态约定、_ 结尾、ctx.xxx、videoSteps.xxx、暴露接口。'
argument-hint: '描述要创建或重构的 composable 功能'
---

# Vue Composable 编写规范

## 核心约定

### 1. 返回值用 `proxyRefs` 包装

```ts
import { proxyRefs } from 'vue'

export function useXxx() {
  const count = ref(0)
  const label = computed(() => `共 ${count.value} 项`)

  return proxyRefs({ count, label })
}
```

**为什么用 `proxyRefs` 而不是 `reactive`：**
- `reactive` 语义是"让容器本身变成响应式的"，会对整个对象做深层代理
- `proxyRefs` 语义是"让对象里的 ref 免 `.value` 访问"，仅做浅层解包，不重复包装已有的 ref/computed
- 这正是 Vue `<script setup>` 内部处理 setup() 返回值的底层机制

### 2. 调用侧用具名对象，不解构

```ts
// ✅ 内聚，一眼看出来源
const videoSteps = useHikvisionVideoSteps(...)
videoSteps.loadChannels()
videoSteps.selectedChannelKey = 'xxx'

// ❌ 扁平解构，失去归属感
const { loadChannels, selectedChannelKey } = useHikvisionVideoSteps(...)
```

命名规范：去掉 `use` 前缀取有意义的名词，如：
- `useHikvisionVideoSteps` → `videoSteps`
- `useTableQuery` → `tableQuery`
- `useFormValidation` → `formValidation`

### 3. 内部符号加 `_` 后缀

**内部**（不暴露）的 ref、函数、计算属性，一律加 `_` 后缀：

```ts
export function useXxx() {
  // ✅ 内部状态：_ 结尾
  const loggedInId_ = ref<string>()
  const busyFlag_ = ref(false)

  // ✅ 内部函数：_ 结尾
  function makeKey_(item: Item) { return item.id }
  function resetState_() { ... }
  async function runLoginStep_() { ... }

  // ✅ 公开暴露：无 _ 后缀
  const selectedKey = ref<string>()
  function loadData() { ... }

  return proxyRefs({ selectedKey, loadData })
}
```

**如需将内部符号提升为公开**：移除 `_` 后缀，加入 `proxyRefs({...})` 的返回对象。

## 完整结构模板

```ts
import { computed, proxyRefs, ref } from 'vue'

export function useXxx(/* 外部依赖通过参数注入 */) {
  // ── 公开状态 ──────────────────────────
  const publicState = ref(...)

  // ── 内部状态（_ 结尾）────────────────
  const internalState_ = ref(...)

  // ── 计算属性 ──────────────────────────
  const derivedValue = computed(...)

  // ── 内部辅助函数（_ 结尾）────────────
  function helper_() { ... }

  // ── 公开方法 ──────────────────────────
  function doSomething() { ... }

  // ── 返回公开接口 ──────────────────────
  return proxyRefs({
    publicState,
    derivedValue,
    doSomething,
  })
}
```

## 判断是否应该暴露

| 问题 | 结论 |
|------|------|
| 模板/父组件需要直接读写？ | 暴露，去掉 `_` |
| 仅在 hook 内部调用？ | 保留 `_`，不暴露 |
| 需要让父组件手动触发？ | 暴露为方法 |
| 是实现细节（辅助计算、中间状态）？ | 保留 `_` |

## 常见错误

```ts
// ❌ 用 reactive 包返回值
return reactive({ count, label })

// ❌ 不包装直接返回
return { count, label }  // 外部需要 .value

// ❌ 把内部函数暴露出去
return proxyRefs({ count, makeKey_, resetState_ })  // 内部函数不应暴露
```
