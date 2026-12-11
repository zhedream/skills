---
name: vue-script-sections
description: Vue 单文件组件分区注释。文件块顺序必须是 template → script setup → style，乱了就排回来。script 内部顺序必须是 类型 → 常量 → 弹窗/图表 → 表单 → 表格 → 初始化 → 对外暴露，同一 UI 区域的状态和方法内聚，有几个写几个。触发词：分区注释、分隔注释、script 分区、代码分块、整理 vue、script setup 整理、重构 script、表单状态、表格状态、内聚、区块顺序。
description2: Vue 单文件组件 template、script setup、style 分区注释规范。给 .vue 三个块加定位注释，并按 UI 区域内聚整理 script。触发词：分区注释、分隔注释、script 分区、代码分块、整理 vue、script setup 整理、重构 script、表单状态、表格状态、内聚、区块顺序。
argument-hint: 需要整理的 Vue 组件路径
user-invocable: true
---

# Vue SFC 三分区注释

只处理 `.vue` 的三个块。文件顺序固定为：

1. `template`
2. `script setup`
3. `style`

乱了就排回来。加定位注释，必要时整理 script 内部顺序。不改业务逻辑、DOM、样式含义或对外接口。。

## 注释格式

```vue
<template>
  <!-- =====区块名称 -->
</template>

<script setup lang="ts">
// =========== 区块名称 ===========
</script>

<style scoped lang="scss">
// =====区块名称
</style>
```

- template：`<!-- =====区块名称 -->`
- script：左右各 11 个 `=`，名称两端各一个空格；区块前空一行（imports 后第一块除外）
- style：`// =====区块名称`
- 名称用短中文，对应可见 UI 区域
- 注释贴着真正要定位的那一块

## 1. template

主要可见区域前加注释，不要给每个小元素都加：

- 搜索表单 / 工具栏
- 表格 / 列表 / 卡片
- 弹窗 / 抽屉
- 统计 / 摘要
- 明细头 / 体 / 详情
- 底部操作区

## 2. script

imports 留在最顶，不加分区注释。其余按这个顺序，有几个写几个：

```ts
// =========== 类型 ===========
// =========== 常量 ===========
// =========== [弹窗/图表名称] ===========
// =========== 表单 ===========
// =========== 表格 ===========
// =========== 初始化 ===========
// =========== 对外暴露 ===========
```

| 区块      | 放什么                                                                                    |
| --------- | ----------------------------------------------------------------------------------------- |
| 类型      | `type` / `interface`                                                                      |
| 常量      | 字面量、只读映射、固定色值；不含响应式                                                    |
| 弹窗/图表 | 该弹窗的 `ref` 开关、`computed` option、开关与提交函数                                    |
| 表单      | `reactive` 表单、相关 `computed`、`resetXxx`、`validateXxx`、`handleSubmit`               |
| 表格      | 查询/`loading`/`records`/`selected`、formatter、列配置、`gridProps`、行交互、加载与启停用 |
| 初始化    | `watch`、`onMounted`、立刻执行的 `void loadXxx()`                                         |
| 对外暴露  | `defineExpose`                                                                            |

- 同一 UI 区域的 `ref` / `reactive` / `computed` 和操作它们的函数放在同一区块
- 同区块：状态在前，方法在后
- 多区块共用：状态放常量后，方法放初始化前
- `function` 有 hoisting，可以放在同区块的 `const` 列配置之前

```ts
// =========== 常量 ===========

const operatorName = "管理员";

// =========== 趋势图 ===========

const trendOpen = ref(false);
const trendChartOption = computed(() => {
  /* ... */
});

// =========== 表单 ===========

const form = reactive({ name: "", date: undefined as Dayjs | undefined });

function resetForm() {
  /* ... */
}
async function handleSubmit() {
  /* ... */
}

// =========== 表格 ===========

const query = ref<QueryValue>("all");
const loading = ref(false);
const records = ref<Record[]>([]);

function formatStatus(value?: string): string {
  /* ... */
}

const columns: VxeColumns<Record> = [
  /* ... */
];
const gridProps = getDefaultProps<Record>({ height: "100%" });

async function loadRecords() {
  /* ... */
}

// =========== 初始化 ===========

watch(query, () => {
  void loadRecords();
});
void loadRecords();
```

## 3. style

和 template 区域对齐，在主要选择器组前加注释：

- 页面 / 布局
- 搜索表单 / 工具栏
- 表格 / 列表 / 卡片
- 弹窗 / 抽屉
- 统计 / 状态
- 详情
- 响应式或主题覆盖

`@use` / `@import` 留在最顶。不要为了凑注释去挪选择器。

## 步骤

1. 读完整份 `.vue`。
2. 三个块顺序必须是 template → script → style。
3. 已有注释风格统一就沿用。
4. 三个块都补定位注释。
5. 按上面顺序整理 script，有几个区块写几个；逻辑不变。
6. 保留 props、emits、expose、slots、模板 ref。
7. 检查 TypeScript 诊断。
