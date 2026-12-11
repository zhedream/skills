# AGENTS.md — AI 开发指南

[CLAUDE.md](./CLAUDE.md) @CLAUDE.md
[文档索引](docs/README.md) @docs/README.md

本文档为 AI Agent 提供项目架构、代码组织和开发指南。

及时维护更新 AGENTS 和 docs/README.md 以及其他相关文档，以保证文档的准确性和完整性。

> 本文档为 AI Agent 提供项目架构、代码组织和开发指南

## 项目概览

**项目名称**: old-api（Express 后端 API 服务）
**技术栈**: Node.js 24 + Express 4.18 + JavaScript (ESM)
**架构模式**: 单入口 Express 应用，路由内联
**包管理器**: npm

### 项目目标

提供 RESTful API 服务，当前运行在 3000 端口，已生产运行一年以上。

### 阶段状态

- ✅ 生产运行中
- 🏗 文档体系初始化（进行中）

## 项目结构

```
old-api/
├── src/
│   └── app.js              # 应用入口（Express 实例、路由、中间件）
├── docs/                   # 文档仓库
│   ├── README.md           # 文档索引（导航总入口）
│   └── check-index.ts      # 文档索引完整性检查脚本
├── node_modules/           # 依赖包
├── package.json            # 项目配置与依赖
├── package-lock.json       # 依赖锁定
├── AGENTS.md               # 本文件（AI 开发指南）
├── CLAUDE.md               # AI 快速上手指南
└── README.md               # 项目说明
```

## 架构设计

### 分层架构

```
┌──────────────────────────────────┐
│           app.js (入口)           │
│  Express 实例 · 中间件 · 路由     │
└──────────────┬───────────────────┘
               │
┌──────────────┴───────────────────┐
│          Express 框架             │
│  路由匹配 · 请求解析 · 响应发送   │
└──────────────────────────────────┘
```

当前项目架构简单，所有逻辑集中在 `src/app.js`。后续扩展时可拆分为路由、控制器、中间件等模块。

### 核心模块职责

#### app.js — 应用入口

- 创建 Express 实例
- 注册全局中间件（`express.json()` 解析 JSON 请求体）
- 定义路由（当前仅 `GET /api/health`）
- 监听 3000 端口

## 开发指南

### 添加新路由

在 `src/app.js` 中添加：

```js
app.get('/api/xxx', (req, res) => {
  res.json({ data: '...' })
})
```

### 添加新模块

当项目规模增长时，建议按以下结构拆分：

```
src/
├── app.js              # Express 实例 + 端口监听
├── routes/             # 路由定义
│   └── health.js
├── middleware/          # 自定义中间件
│   └── auth.js
└── controllers/        # 控制器逻辑
    └── health.js
```

### 环境变量

当前无环境变量配置。后续可通过 `process.env` 读取，建议使用 `dotenv`。

## 代码规范

### 命名规范

| 类别       | 规范          | 示例              |
| ---------- | ------------- | ----------------- |
| 文件名     | kebab-case    | `health-route.js` |
| 函数       | camelCase     | `getHealth`       |
| 常量       | UPPER_SNAKE   | `PORT`, `API_KEY` |
| 类/构造函数 | PascalCase   | `AppServer`       |

### JavaScript 规范

- 使用 ESM 模块（`import` / `export`）
- 使用 `const` / `let`，禁止 `var`
- 异步操作使用 `async` / `await`
- 错误处理：路由中使用 try/catch，全局错误中间件

### 项目约定

- 入口文件统一放在 `src/` 目录
- 端口默认 3000
- JSON API 响应格式：`{ status: '...', data: ... }`

## 脚本与配置

| 命令               | 用途                           |
| ------------------ | ------------------------------ |
| `npm start`        | 启动生产服务（`node src/app.js`） |
| `npm run dev`      | 启动开发服务（`--watch` 热重载） |
| `npm run check:docs` | 检查文档索引完整性            |

## 关键技术决策

| 决策     | 选择         | 理由                     |
| -------- | ------------ | ------------------------ |
| 运行时   | Node.js 24   | 当前运行环境             |
| 框架     | Express 4.18 | 轻量、成熟、生态丰富     |
| 模块系统 | ESM          | 现代化、Tree Shaking 友好 |
| 包管理器 | npm          | Node.js 内置，项目历史选择 |

## 参考文档

- [文档索引](docs/README.md) — 文档导航总入口
- [CLAUDE.md](./CLAUDE.md) — AI 快速上手指南
- [Express 官方文档](https://expressjs.com/) — Express API 参考

---

**最后更新**: 2026/07/25
**版本**: 1.0.0
