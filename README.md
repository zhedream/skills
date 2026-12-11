# zhedream/skills

个人通用 Agent Skills 单一事实源仓库（跨平台支持 Windows / macOS / Linux，兼容 `~/.agents/skills`、`pnpx skills` 与 CC Switch 统一目录模式）。

> **归属边界**
> - 本仓库**仅存放个人通用自创 Skill**，不包含公司内部业务流程（如 `cis-workflow` 仅保留在对应项目内）与任何明文密钥/Token。
> - 随工具产品源码共生的 Skill（如 `t3-team-hub`、`shared-ssh-terminal`、`ego-browser`、`cua-driver`）留在各自项目仓/安装目录，直接挂载到 `~/.agents/skills`。
> - 外部社区开源 Skill 通过 `pnpx skills add <owner/repo> -g` 安装与升级。

## 已收录 Skills

| Skill | 说明 |
|---|---|
| `init-project-docs` | 通用全栈项目知识与文档体系初始化/维护纲领 |
| `pnpm-dep-diagnosis` | pnpm 依赖隔离、幽灵依赖与单例分裂排查方法论 |
| `t3-team-boot` | 在 T3 Code 中启动或扩展项目 AI 团队（旧本地协作方案留档） |
| `vue-composable-convention` | Vue composable（`useXxx.ts`）编写与暴露规范 |
| `vue-script-sections` | Vue 单文件组件分区顺序与代码分块规范 |
| `vue-tsc-max-call-debug` | 诊断并解决 `vue-tsc` / TypeScript `Maximum call stack size exceeded` 问题 |

## 安装与跨机同步（Windows / macOS / Linux 通用）

### 方式 1：本地开发软链（推荐，改完即生效，零依赖 Node.js）

脚本采用与 `t3-team-hub` 一致的跨平台软链策略：
- **macOS / Linux**：标准目录符号链接（`dir` symlink）；
- **Windows**：优先创建标准目录 `SymbolicLink`（开启「设置 → 系统 → 开发者选项 → 开发者模式」即可免管理员权限创建，避免 Antigravity 等跨平台运行时静默跳过 `Junction`），仅在无权限时自动回退 `Junction` 并提示。

```bash
# 查看当前链接状态
node scripts/link-skills.mjs --status

# 链接全部 Skill 到 ~/.agents/skills（已有同名实体目录或需升级旧 Junction 时加 --force）
node scripts/link-skills.mjs

# 仅卸载指向本仓库的软链（绝不删除本仓源码）
node scripts/link-skills.mjs --unlink
```

也可直接用 npm/pnpm scripts：`pnpm run skills:status`、`pnpm run skills:link`、`pnpm run skills:unlink`。

### 方式 2：通过 Vercel `skills` CLI 从 Git 仓库安装（适合新电脑一键拉取）

```bash
pnpx skills add zhedream/skills -g
# 后续统一更新
pnpx skills update
```
