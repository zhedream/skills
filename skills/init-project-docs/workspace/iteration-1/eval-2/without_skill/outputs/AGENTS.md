# AGENTS.md — AI 开发指南

## 架构总览

```
入口: src/app.js → Express app → JSON API
```

项目是一个单入口 Express 服务，`src/app.js` 创建 Express 实例、注册中间件和路由、启动 HTTP 监听。

## 目录结构详解

| 路径 | 用途 |
|------|------|
| `src/app.js` | 应用入口，Express 实例创建、中间件注册、路由定义、服务启动 |
| `package.json` | 项目元信息和依赖声明 |

## 核心约定

### 模块系统

项目使用 ES Module (`"type": "module"`)，所有文件使用 `import`/`export` 语法。

### 路由组织

- 路由前缀统一使用 `/api/` 前缀
- 路由处理函数内联在 `app.js` 中，随着路由增多应抽取到 `src/routes/` 目录

### 中间件

- `express.json()` 用于解析 JSON 请求体
- 新增中间件通过 `app.use()` 注册

### 错误处理

- 目前无统一错误处理中间件，建议后续添加
- 生产环境避免暴露内部错误信息

### 端口配置

- 默认 3000，后续改为 `process.env.PORT || 3000`

## 开发流程

1. 修改 `src/app.js` 添加路由或中间件
2. 使用 `npm run dev` 启动开发服务验证
3. 提交代码遵循 Conventional Commits

## 待办事项

- [ ] 端口从硬编码改为环境变量
- [ ] 添加错误处理中间件
- [ ] 添加日志中间件（morgan）
- [ ] 抽取路由到 `src/routes/`
- [ ] 添加请求校验（如 express-validator）
