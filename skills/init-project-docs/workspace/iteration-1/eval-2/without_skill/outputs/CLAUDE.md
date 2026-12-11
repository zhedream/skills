# CLAUDE.md

[AGENTS.md](AGENTS.md) — 详细架构文档和 AI 开发指南
[文档索引](docs/README.md) — 项目所有文档的汇总导航

AGENTS 是 AI Agent 的文档，用于指导 AI Agent 如何使用和开发。

及时维护更新 AGENTS 和其他相关文档，以保证文档的准确性和完整性。

## 项目概述

old-api — 一个轻量级 Node.js Express 后端服务。

## 技术栈

- **运行时**: Node.js
- **框架**: Express 4
- **语言**: JavaScript (ESM)
- **包管理**: npm

## 目录结构

```
old-api/
├── src/
│   └── app.js          # 应用入口，Express 服务定义
├── package.json
├── CLAUDE.md           # 项目速览（本文件）
├── AGENTS.md           # AI 开发指南
└── docs/               # 项目文档
    └── README.md       # 文档索引
```

## 常用命令

```bash
npm start             # 启动生产服务 (node src/app.js)
npm run dev           # 启动开发服务（文件监听热重载）
```

## 注意事项

- 使用 ES Module (`"type": "module"`)，导入用 `import` 而非 `require`
- 新增依赖使用 `npm install`，不要用 yarn 或 pnpm
- 端口默认 3000，避免硬编码，考虑使用环境变量
