# 芝麻日记 - 开发任务清单 (Task List)

本文档根据最终版产品与技术设计文档制定，用于追踪开发进度。
**开发顺序：前端优先 -> 数据库 -> 后端接口**

---

## Part 1: 前端功能 (Frontend Features - uni-app)

- [x] **1.1. 项目与UI基础搭建**
  - [x] 在HBuilderX中初始化uni-app项目。
  - [x] 定义前端Mock数据：在项目中创建 `mock/mock-data.js`，用于前端独立开发与演示。
  - [x] 配置 `pages.json`，完成4个主Tab Bar（“日记/成长/AI报告/我的”）。
  - [ ] 从插件市场导入 `mp-html` 组件并完成全局注册（用于Markdown/HTML渲染）。
- [x] 首页“今日记录”统计卡可跳转到对应页面（diary/growth）
- [x] TabBar 增加“首页”，统一 switchTab 返回首页
- [x] 非首页移除页面内自定义导航（标题/返回/Home）
- [x] 成长页面仅保留“身高/体重”，过滤历史无关字段
- [x] AI 报告详情页风格统一并补齐页面内导航（返回+标题）
- [x] 移除“从聊天记录导入”相关入口
- [x] 修复成长页面左滑删改，补充 uni-swipe-action 容器
- [x] 性能优化：去除 backdrop-filter、降低阴影、放缓动画、图片 lazy-load

  - [x] 在 `App.vue` 中定义全局样式入口并引入 `@/common/styles/common.scss`（确保样式文件落盘）。
- [x] **1.2. “我的”模块与用户登录**
  - [x] 开发“我的”页面UI，使用Mock数据显示初始信息（pages/profile/profile.vue）。
  - [x] 实现宝贝信息展示与“编辑资料”页面的UI和交互（pages/profile/baby-info.vue）。
  - [ ] 登录联调与权限校验覆盖：基于 `uni-id-pages` 完成典型流程与守卫验证。
- [x] **1.3. “成长记录”模块**
  - [x] 开发“成长”页面UI（pages/growth/growth.vue）。
  - [x] 根据Mock数据动态生成录入表单（pages/growth/components/growth-form.vue）。
  - [ ] 集成 `ucharts` 图表组件，并根据真实/Mock数据进行渲染（当前为简化模拟图表）。
- [x] **1.4. “日记”与“语录”模块**
  - [x] 开发“日记”Tab页，包含“幼儿园日记”和“经典语录”UI与交互（pages/diary/*）。
  - [x] 实现新建/编辑日记页面，多图选择等UI交互（pages/diary/create-diary.vue、edit-diary.vue）。
- [ ] **1.5. “AI报告”模块**
  - [x] 开发“AI报告”列表页面与详情页UI（pages/ai-report/*）。
  - [ ] 使用 `mp-html` 组件渲染Markdown内容并优化样式（当前为简化文本渲染）。

附加待办（细化）：
- [ ] 统一与核对静态资源：将默认头像/图标路径与现有 `static/images/*`、`static/tabbar/*` 素材对齐，移除无效引用。

---

## Part 2: 数据库构建 (Database Construction)

- [ ] **2.1. 初始化uniCloud服务空间**
- [ ] **2.2. 在uniCloud Web控制台创建数据库集合 (Collections)**
  - [ ] `users` (用户信息)
  - [ ] `babies` (宝贝信息)
  - [ ] `diaries` (日记)
  - [ ] `quotes` (经典语录)
  - [ ] `growth_records` (成长记录)
  - [ ] `growth_record_types` (成长记录类型定义)
  - [ ] `ai_reports` (AI报告)
  - [ ] `llm_models` (AI配置-大模型)
  - [ ] `prompts` (AI配置-提示词)
  - [ ] `ai_tasks` (AI配置-任务流)
  - [ ] `system_settings` (系统配置)
- [ ] **2.3. 为核心集合添加初始数据**
  - [ ] 在 `growth_record_types` 中添加“身高(height)”和“体重(weight)”的默认记录项。
  - [ ] 在 `system_settings` 中添加 `lsky_pro_endpoint` 和 `lsky_pro_token` 的配置项（值可先为空）。

---

## Part 3: 后端搭建与前后端联调

- [ ] **3.1. 创建所有云函数的基础结构**
  - [ ] `user-center`, `baby-manager`, `diary-manager`, `quote-manager`, `growth-manager`, `image-uploader`, `ai-handler`
- [ ] **3.2. 实现用户认证与宝贝管理接口**
  - [ ] `user-center`: 实现微信静默登录，用户信息入库。
  - [ ] `baby-manager`: 实现宝贝信息的增删改查及与用户的关联。
  - [ ] 联调：对接前端“我的”模块，替换Mock数据。
- [ ] **3.3. 实现核心业务模块的CRUD接口**
  - [ ] `diary-manager`, `quote-manager`, `growth-manager`
  - [ ] 联调：对接前端“日记”、“语录”、“成长”模块，替换Mock数据。
- [ ] **3.4. 实现文件上传与配置读取接口**
  - [ ] `image-uploader`: 实现接收多张图片，并调用兰空图床API进行上传的逻辑。
  - [ ] `growth-manager`: 新增 `get-types` 方法，用于前端获取所有可用的成长记录类型。
  - [ ] 联调：对接前端图片上传功能和动态成长记录表单。
- [ ] **3.5. 实现AI核心调度器接口**
  - [ ] `ai-handler`: 根据传入的 `task_key`，查询配置并分发到不同AI服务；结果写入 `ai_reports`。
  - [ ] 联调：对接前端“AI报告”模块，实现真实数据生成和展示。
