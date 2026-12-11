# vue-tsc / TypeScript 栈溢出排障方法论

## 目标

把 `RangeError: Maximum call stack size exceeded` 从“没有源码位置的编译器崩溃”转成“可定位、可解释、可验证的结构性问题”。

## 先判断是不是“假恢复”

- `incremental` 开启后恢复正常，不代表根因消失。
- `node --stack-size=8192 ... vue-tsc` 能过，不代表类型图已经健康。
- 真正有价值的结论来自：
  - 默认栈
  - 冷启动
  - 全量程序图

如果高栈能过、默认栈会炸，说明项目里仍有深层类型展开问题。

## 推荐定位流程

### 1. 先验证三组对照

- 普通 `vue-tsc`
- 高栈 `node --stack-size=8192 ... vue-tsc`
- 关闭增量或删除 `.tsbuildinfo` 后的冷启动检查

目标是判断：

- 是不是只有默认栈会炸
- 是不是只有冷启动会炸
- 增量缓存是不是只是在掩盖问题

### 2. 不看 thrown stack，直接做二分

编译器 thrown stack 往往只会落在 `tsc.js` 内部递归函数，无法直接告诉你业务文件位置。

更稳的做法：

- 按目录二分 root files
- 或程序化构造 `Program`
- 缩小到最小可复现入口

优先按这些大类拆：

- `src/components`
- `src/views`
- `src/utils`
- `src/hooks`
- `src/api`

### 3. 再按 sourceFile 逐个请求语义诊断

构造完整 `Program` 后，逐个调用：

- `program.getSemanticDiagnostics(sourceFile)`

记录第一个抛出 `RangeError` 的源码文件。

注意：

- 这个文件是“第一触发点”
- 不一定是唯一根因
- 它前面通常还有把图放大的依赖链

## 识别“图谱放大器”

这类问题经常不是单个复杂类型独立造成，而是项目结构把大量不相关模块一次性拉进程序图。

重点排查：

- `api` 层直接依赖 `router`
- 公共 HTTP 层依赖页面或路由
- 总入口 barrel import
  - `@/api`
  - `@/api/types`
  - `@/api/controllers`
- 为了拿一个类型而导入 controller 实现文件
- 为了拿一个接口而导入整个 API namespace

修法：

- 运行时依赖与类型依赖分离
- 直接导入具体模块
- 公共层不依赖页面层

## 识别“本地重类型热点”

当第一触发点落到某个组件或工具文件时，继续检查这些模式：

- 大型第三方 UI 类型
- 表格列泛型
- 事件泛型
- `reactive` 包装的复杂泛型对象
- 自定义类型再包装第三方大型泛型

典型危险组合：

- `VxeGridProps`
- `VxeGridEvents.CellClick<Row>`
- `VxeColumns<Row>`
- `reactive({ props: ...heavy generic... })`

修法：

- 静态配置改为普通对象
- 大型第三方泛型换成本地轻量类型
- 去掉无必要的 `reactive` 包装
- 避免在简单页面组件中保留完整重泛型约束

## 这次修复里的关键链路

### 发现

- 初始可复现入口包括：
  - `src/components/select/orderSelect/util.ts`
  - `src/components/bindRelation/type.ts`
- 它们看起来不复杂，但都会把大量额外模块带进程序图。

### 真正的图放大路径

- `components` 入口
- `api` 总入口 / controller 实现
- `webApi`
- `router`
- `views`
- `src/views/home/PointTable.vue`

### 第一触发点

- `src/views/home/PointTable.vue`

### 本地热点特征

- VXE 表格类型
- 事件泛型
- 列定义泛型
- `reactive` 中承载表格 props

### 有效修复

1. 切断 `webApi -> router`
2. 把类型导入从 barrel / controller 实现改成具体 type 模块
3. 把单接口调用从 `@/api` 总入口改成具体 controller 文件
4. 简化 `PointTable.vue` 的重型 VXE 类型写法

## 验证标准

结构性修复成功后，结果应当从：

- 直接 `RangeError`

变成：

- 正常 TS 报错
- 或正常通过

如果只是高栈脚本通过，而默认 `vue-tsc` 仍然崩溃，说明根因还在。

## 经验结论

- `incremental` 容易掩盖冷启动问题。
- 高栈脚本只能兜底，不能替代解释。
- 第一触发文件通常不是最初怀疑的入口文件。
- 先减程序图，再改局部类型，效率最高。
