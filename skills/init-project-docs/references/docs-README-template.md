# 文档中心

> <!-- 项目名称 + 一句话说明 -->

AGENTS 是 AI Agent 的文档，用于指导 AI Agent 如何使用和开发。

文档索引是项目的文档导航，用于查阅项目的各个文档。

记录最佳实践与经验、文档笔记、问题排查、解决方案等。

及时维护更新 AGENTS 和 docs/README.md 以及其他相关文档，以保证文档的准确性和完整性。

## 文档导航

### 快速开始

- [README](../README.md) — 项目介绍和快速开始
- [CLAUDE.md](../CLAUDE.md) — Claude 兼容入口，指向 AGENTS
- [AGENTS.md](../AGENTS.md) — AI Agent 开发指南

### 架构设计

<!--
- [architecture/xxx.md](architecture/xxx.md) — 架构设计思路
-->

### 开发指南

<!-- 开发相关文档 -->

### 技术文档

<!-- 具体技术文档 -->

### 开发工具

- [文档索引检查脚本](check-index.ts) — 检查文档索引完整性

## 文档结构

```
docs/
├── README.md       # 本文件 - 文档索引
├── check-index.ts  # 文档索引检查脚本
└── ...             # 按分类的子目录
```

## 文档说明

### 适用人群

| 文档 | 适用人群 | 主要内容 |
|------|---------|---------|
| README.md | 所有人 | 项目介绍、快速开始 |
| CLAUDE.md | AI Agent / 开发者 | Claude 兼容入口 |
| AGENTS.md | AI Agent / 开发者 | 项目结构、开发指南、代码规范 |

### 文档优先级

**必读文档** (⭐⭐⭐):
- README.md
- AGENTS.md (AI 开发者)

**推荐阅读** (⭐⭐):
- CLAUDE.md

**参考文档** (⭐):
<!-- 参考文档 -->

## 使用建议

### AI Agent 使用路径

1. **必读**: [AGENTS.md](../AGENTS.md)
2. **参考**: 架构设计文档
3. **查询**: 相关技术文档
4. **实践**: 根据开发指南添加功能

### 新手入门路径

1. 阅读 [README.md](../README.md) 了解项目
2. 查看项目 README 了解开发环境与运行命令
3. 阅读 [AGENTS.md](../AGENTS.md) 了解代码结构
4. 参考相关模块文档开始开发

---

**最后更新**: <!-- YYYY/MM/DD -->
**文档版本**: 1.0.0

