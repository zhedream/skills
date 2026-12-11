[AGENTS](AGENTS.md) @AGENTS.md
[文档索引](docs/README.md) @docs/README.md

AGENTS 是 AI Agent 的文档，用于指导 AI Agent 如何使用和开发。

文档索引是项目的文档导航，用于查阅项目的各个文档。

及时维护更新 AGENTS 和 docs/README.md 以及其他相关文档，以保证文档的准确性和完整性。

## 项目简介

**data-monitor** — 数据监控系统前端，基于 Vue 3 + Vite 构建的单页应用。

## 技术栈

- **框架**: Vue 3.5（Composition API）
- **构建**: Vite 6
- **语言**: TypeScript 5.8
- **状态**: Pinia 3
- **路由**: Vue Router 5

## 常用命令

```bash
pnpm dev          # 启动开发服务器
pnpm build        # 构建生产版本（含 vue-tsc 类型检查）
pnpm preview      # 预览生产构建
pnpm check:docs   # 检查文档索引完整性
```

## 注意事项

- 使用 **pnpm**，不要用 npm 或 yarn
- 组件统一使用 `<script setup lang="ts">` + Composition API
- 页面视图组件放 `src/views/`，以 `View` 结尾命名
- 全局状态用 Pinia，store 放 `src/stores/`
- 路由配置集中在 `src/router/`

---

> 详细文档见 [AGENTS.md](AGENTS.md) | 文档索引 [docs/README.md](docs/README.md)
