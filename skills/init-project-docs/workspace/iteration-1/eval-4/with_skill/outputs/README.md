`# 文档中心
`
`> 数据中心项目 — 前端监控面板文档
`
`AGENTS 是 AI Agent 的文档，用于指导 AI Agent 如何使用和开发。
`
`文档索引是项目的文档导航，用于查阅项目的各个文档。
`
`记录最佳实践与经验、文档笔记、问题排查、解决方案等。
`
`## 文档导航
`
`### 快速开始
`
`- [CLAUDE.md](../CLAUDE.md) — AI 快速上手指南
`- [AGENTS.md](../AGENTS.md) — AI Agent 开发指南
`
`### 架构设计
`
`- [架构设计](architecture/架构设计.md) — 系统架构
`- [数据库设计](architecture/数据库设计.md) — 表结构
`
`### API 文档
`
`- [API 文档](api/API文档.md) — 接口说明
`
`### 部署运维
`
`- [部署说明](deployment/部署说明.md) — 部署步骤
`
`### 性能与优化
`
`- [缓存方案](optimization/缓存方案.md) — 缓存策略
`- [性能优化](optimization/性能优化.md) — 性能优化记录
`
`### 技术调研
`
`- [调研笔记-Vue3](research/调研笔记-Vue3.md) — Vue3 技术调研
`- [调研笔记-Pinia](research/调研笔记-Pinia.md) — Pinia 状态管理调研
`
`### 开发工具
`
`- [文档索引检查脚本](check-index.mjs) — 检查文档索引完整性
`
`## 文档结构
`
`\`\`\`
`docs/
`├── README.md           # 本文件 - 文档索引
`├── check-index.mjs      # 文档索引检查脚本
`├── architecture/       # 架构设计
`│   ├── 架构设计.md
`│   ├── 数据库设计.md
`│   └── API文档.md
`├── deployment/         # 部署运维
`│   └── 部署说明.md
`├── optimization/       # 性能与优化
`│   ├── 缓存方案.md
`│   └── 性能优化.md
`└── research/           # 技术调研
`    ├── 调研笔记-Vue3.md
`    └── 调研笔记-Pinia.md
`\`\`\`
`
`## 适用人群
`
`| 文档 | 适用人群 | 主要内容 |
`|------|---------|---------|
`| CLAUDE.md | AI Agent / 开发者 | 快速上手指南 |
`| AGENTS.md | AI Agent / 开发者 | 项目结构、开发指南 |
`| architecture/ | 开发者 | 架构设计、数据库、API |
`| deployment/ | 运维 | 部署说明 |
`| optimization/ | 开发者 | 缓存策略、性能优化 |
`| research/ | 开发者 | 技术调研笔记 |
`
`## 使用建议
`
`### AI Agent 使用路径
`
`1. **必读**: [AGENTS.md](../AGENTS.md)
`2. **参考**: 架构设计文档
`3. **查询**: 相关技术调研文档
`4. **实践**: 根据部署说明和优化方案实施
`
`### 新人入门路径
`
`1. 阅读 [AGENTS.md](../AGENTS.md) 了解项目结构
`2. 查看 [架构设计](architecture/架构设计.md) 了解系统架构
`3. 阅读 [API 文档](api/API文档.md) 了解接口
`
`---
`
`**最后更新**: 2026/07/25
`**文档版本**: 1.0.0
