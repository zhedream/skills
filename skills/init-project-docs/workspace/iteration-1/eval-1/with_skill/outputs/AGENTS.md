# AGENTS.md — AI 开发指南

[CLAUDE.md](./CLAUDE.md) @CLAUDE.md
[文档索引](docs/README.md) @docs/README.md

本文档为 AI Agent 提供项目架构、代码组织和开发指南。

及时维护更新 AGENTS 和 docs/README.md 以及其他相关文档，以保证文档的准确性和完整性。

## 项目概览

**项目名称**: data-monitor（数据监控系统前端）
**技术栈**: Vue 3.5 + TypeScript 5.8 + Vite 6 + Pinia 3 + Vue Router 5
**架构模式**: SPA 单页应用，布局容器 + 路由驱动页面 + 组合式函数
**状态管理**: Pinia（全局状态）

### 项目目标

构建数据监控系统的前端界面，实现数据展示、监控与管理功能。

### 阶段状态

- ✅ 项目脚手架搭建完成
- 🏗 正式开发阶段（进行中）

## 项目结构

```
data-monitor/
├── src/
│   ├── App.vue                     # 根组件
│   ├── main.ts                     # 应用入口
│   │
│   ├── assets/                     # 静态资源（图片、字体等）
│   │
│   ├── components/                 # 通用组件
│   │
│   ├── layouts/                    # 布局组件
│   │
│   ├── router/                     # Vue Router 路由配置
│   │
│   ├── stores/                     # Pinia 状态管理
│   │
│   ├── api/                        # HTTP API 层
│   │
│   ├── composables/                # 组合式函数
│   │
│   ├── utils/                      # 工具函数
│   │
│   ├── styles/                     # 全局样式
│   │
│   ├── types/                      # 全局类型定义
│   │
│   └── views/                      # 页面组件
│       └── HomeView.vue            # 首页示例
│
├── public/                         # 静态文件（不经过构建）
│
├── docs/                           # 项目文档
│   ├── README.md                   # 文档索引（导航总入口）
│   └── check-index.ts              # 文档完整性检查脚本
│
├── AGENTS.md                       # 本文件（AI 开发指南）
├── CLAUDE.md                       # AI 快速上手指南
├── README.md                       # 项目介绍
├── vite.config.ts                  # Vite 构建配置
└── package.json                    # 项目依赖与脚本
```

## 架构设计

### 分层架构

```
┌─────────────────────────────────────────────┐
│               App.vue (根组件)                │
└──────────────────────┬──────────────────────┘
                       │
         ┌─────────────┼──────────────┐
         ▼             ▼              ▼
┌────────────────┐ ┌──────────┐ ┌──────────────┐
│   Layout       │ │  Router  │ │  Styles      │
│   布局组件      │ │  页面路由 │ │  全局样式     │
└───────┬────────┘ └────┬─────┘ └──────────────┘
        │               │
        ▼               ▼
┌─────────────────────────────────────────────┐
│               views/ 页面组件                 │
│  组件 + composables + Pinia stores           │
├─────────────────────────────────────────────┤
│      stores/ · api/ · composables/           │
│        跨页面共享层（状态、请求、逻辑）         │
└─────────────────────────────────────────────┘
```

## 开发指南

### 添加新页面

1. 在 `src/views/` 下创建 `XxxView.vue`（View 结尾命名）
2. 在 `src/router/index.ts` 添加路由配置
3. 如需布局 → 在相应的 Layout 中嵌入 `<RouterView>`
4. 需 HTTP 数据 → `src/api/` 下新建 API 文件
5. 需全局状态 → `src/stores/` 下新建 Pinia store

### 添加 Pinia Store

```ts
// src/stores/useXxxStore.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useXxxStore = defineStore('xxx', () => {
  const data = ref<Item[]>([])
  const isEmpty = computed(() => data.value.length === 0)

  async function fetchData() {
    // ...
  }

  return { data, isEmpty, fetchData }
})
```

### 添加组合式函数

```ts
// src/composables/useXxx.ts
import { ref, proxyRefs } from 'vue'

export function useXxx() {
  const _state = ref<string>('')
  // ...
  return proxyRefs({ _state })
}
```

## 代码规范

### 命名规范

| 类别         | 规范                   | 示例                     |
| ------------ | ---------------------- | ------------------------ |
| 文件名       | kebab-case             | `home-view.vue`          |
| 页面视图组件 | PascalCase + View 结尾 | `HomeView.vue`           |
| 类型/接口    | PascalCase             | `UserInfo`, `ApiResponse` |
| 函数/变量    | camelCase              | `fetchData`, `isLoading` |
| 常量         | UPPER_SNAKE_CASE       | `API_BASE_URL`           |

### 组件开发

- `<script setup lang="ts">` + Composition API 标准写法
- 每个 `.vue` 文件使用 `<style scoped>` 避免样式泄漏
- 接口定义放组件顶部或单独 `types.ts`
- 优先使用 VueUse 工具库

### 样式规范

- CSS 变量管理主题色，不写死颜色值，尽量使用 CSS Variables
- 可以引入 Tailwind CSS 或 UnoCSS 辅助开发

## 脚本与配置

| 命令              | 用途                      |
| ----------------- | ------------------------- |
| `pnpm dev`        | 启动开发服务器            |
| `pnpm build`      | 构建 + 类型检查 (vue-tsc) |
| `pnpm preview`    | 预览生产构建              |
| `pnpm check:docs` | 检查文档索引完整性        |

### 路径别名

`@/` → `src/`（按项目 Vite 配置确认）

## 关键技术决策

| 决策       | 选择           | 理由                                  |
| ---------- | -------------- | ------------------------------------- |
| 构建工具   | Vite 6         | 启动快，ESM 原生                      |
| 状态管理   | Pinia 3        | Vue 3 官方推荐，类型友好              |
| 路由       | Vue Router 5   | 官方路由，支持懒加载                  |
| 类型检查   | vue-tsc        | 与 Vue SFC 无缝集成                   |
| 包管理器   | pnpm           | 快速、节省磁盘                        |

## 参考文档

- [文档索引](docs/README.md) — 文档导航总入口
- [CLAUDE.md](./CLAUDE.md) — AI 快速上手指南

---

**最后更新**: 2026/07/25
**版本**: 1.0.0
