# 从完整模板开发界面

## 组件与模板是两套复用层

| 复用层 | 适合封装什么 | 使用与扩展方式 | 存放与验收 |
| --- | --- | --- | --- |
| 组件 | 稳定的值/事件、选择、分页、校验、异步生命周期，或滚动/调整尺寸等稳定结构能力 | 绑定公开属性、事件和有限插槽；跨应用保持同一合同 | `/ui/components/`，YAML 合同、协议测试和视觉审核 |
| 页面模板 | 详情页、工作台、仪表盘、设置中心等整体信息结构和常用交互组合 | 复制 HTML 后自由改动区块、字段、操作、布局和数据绑定；不要求遵循一套页面 schema | `/ui/templates/`，目录清单、可运行 HTML、应用级浏览器和视觉审核 |
| 区块模板/组合范例 | 联系信息、时间线展示、指标区域、步骤页骨架等可选片段 | 从完整模板或 Patterns 示例取用并修改；需要状态机时另用组件 | Templates.md / Patterns；不注册组件名，不维护伪组件 API |

本模板库独立于组件目录，入口是 `/ui/templates/index.html`，机器可读清单是 `/ui/templates/manifest.json`。按任务和页面类型寻找相似模板，查看源码，再复制修改。模板自身不是运行时加载器或新框架，也不通过组件插槽限制可修改的位置。

新增模板记录用途、页面类型、数据/持久化边界和可修改点；纳入目录与浏览器回归。只有稳定能力确实需要复用时才抽组件，不能因为多个页面都出现“标签 + 值”就引入新抽象。AutoForm 等组件已有独立校验、绑定等行为价值，不因页面自由排版而废弃。

## 选择与取用

打开[场景索引](templates/index.html)。先按列表、详情、弹窗、表单、状态反馈等任务查找范例。完整组合用于验证后台系统、移动电商和组件场景。顶栏「查看源码」默认打开当前预览的模块文件。具体入口见 [llms.txt](llms.txt)。

同一场景保留一份首选示范。索引可以链接到完整组合内的页面和模块。新范例必须覆盖现有示例未体现的公开组件能力，注明绑定、响应式行为、加载与失败状态。[机器可读清单](templates/manifest.json)记录三项活动入口及其场景。[验收清单](templates/review/README.md)记录组件覆盖。

布局使用 Bootstrap 原生 DOM、Nav、View 与 LeftPanel。共用表格、表单和反馈使用组件公开绑定。登录、账户设置、结果与异常页按场景复用。

## 多列表单的最小表达

```html
<AutoForm columns="2" $.state.data="page_state.draft" $.state.schema="formSchema"></AutoForm>
```

```javascript
const formSchema = [
  {name:'name',label:'姓名',type:'text'},
  {name:'email',label:'邮箱',type:'email'},
  {type:'group',label:'地址',columns:2,items:[
    {name:'city',label:'城市',type:'text'},
    {name:'postal',label:'邮编',type:'text'},
    {name:'address',label:'详细地址',type:'textarea',colspan:'full'}
  ]}
]
```

`columns` 是期望列数，支持 1–4；实际列数根据表单所在区域宽度自动降低。`$.state.columns` 可以响应状态变化。group 只组织布局，不创建嵌套数据或额外提交入口。`colspan` 按局部列数计算。详情见 AutoForm.yaml。

## 改造成业务应用

1. 复制最接近任务的模板，按业务自由增删、移动区域，替换数据、字段和动作。可以在联系信息旁加入附件、在金额后加入订单列表，无须给共享组件申请新的 slot。模板内若使用 AutoForm 等现有组件，仍遵循其合同，不修改其内部 DOM。
2. Hash 只存可恢复的页面、资源、筛选和视图身份；不要把 editable draft 放进 Hash。宽度、收藏等持久偏好有独立 LocalStorage 字段。
3. 优先使用框架 State。一个独立保存边界对应一份草稿和一个稳定 dirty source。切换同一保存边界内的页面可以保留所有编辑；切换不同资源则使用 List/Nav 的 changebind 或文档化确认协议。
4. 模板的设置和笔记保存到浏览器。业务数据接入领域 API 时，替换保存适配器，等待服务器确认后清除 dirty；补 loading、error/retry、并发版本冲突与权限失败。不要把 LocalStorage 当作业务数据库。
5. 条件隐藏的字段不会经过原生 DOM 校验。业务跨页约束仍须由保存适配器和服务器验证；
6. 验证宽窄屏、深浅主题、长内容、键盘、刷新、前进后退、保存失败与恢复。模板必须通过自己的应用级浏览器测试；不能仅凭截图判定可用。

## 验收与发布

模板只示范可真实运行的界面与交互。一次验收记录源文件、实际操作、宽度、密度、主题及未覆盖项。按 [UI 设计 SOP](Interface-Design.md) 检查最终画面。发布示例之前确认相关组件和依赖都已随同版本提供。
