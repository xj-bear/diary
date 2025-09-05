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
- [x] 首页"今日记录"统计卡可跳转到对应页面（diary/growth）
- [x] TabBar 增加"首页"，统一 switchTab 返回首页
- [x] 非首页移除页面内自定义导航（标题/返回/Home）
- [x] 成长页面仅保留"身高/体重"，过滤历史无关字段
- [x] AI 报告详情页风格统一并补齐页面内导航（返回+标题）
- [x] 移除"从聊天记录导入"相关入口
- [x] 修复成长页面左滑删改，补充 uni-swipe-action 容器
- [x] 性能优化：去除 backdrop-filter、降低阴影、放缓动画、图片 lazy-load

### 最新UI优化与修复 (2025-09-05)

### UI重构与修复 (2025-09-05)

- [x] 分享/保存长图：增加“API 优先 + 本地兜底”策略与配置开关
  - [x] 启动拉取云配置（uni-config-center -> get-app-config）并覆盖本地 CONFIG（App.vue:4-16）
  - [x] 配置开关 enableImageApi（云端 config.json 与本地 common/config.js），当前分支默认关闭（走兜底）
  - [x] 分享后临时文件自动清理，延时 shareImageCleanupDelayMs（云端可控）
  - [x] 文档补充分享链路、云端配置、排查指南

- [ ] 后续：在 UI 优化分支完成后，再开启 enableImageApi 并联调合法域名与网络可达性

- [x] **重构日记相关页面 (`pages/diary/*`)**
  - 修复了日记/语录列表在部分设备上的横向溢出问题。
  - 为经典语录功能增加了**编辑**能力，不再仅支持删除。
  - 统一了新建日记页面 (`create-diary.vue`) 的UI风格，使其与首页 (`home.vue`) 保持一致，包括引入渐变页头、统一卡片和按钮样式等。

- [x] **重构首页 (`pages/home/home.vue`)**
  - 根据 `demo/home.png` 设计图，重构页面布局与样式。
  - 统一顶部渐变导航、内容区白色卡片、底部行动按钮的视觉风格。

- [x] **重构日记页面 (`pages/diary/**`)**
  - 遵循新规范，移除自定义导航栏，使用小程序原生导航。
  - 重构 `diary.vue` 页面框架及Tab栏样式。
  - 重构 `quote-input.vue`, `quote-list.vue`, `diary-list.vue` 组件，统一为圆角白底卡片样式，与 `demo/diary.png` 设计图保持一致。

- [x] **修复日记与语录页面的若干问题**
  - 修复了列表和输入框在部分设备上布局溢出的问题 (`box-sizing`)。
  - 将悬浮按钮(`fab-button`)的配色修改为与UI主题一致的紫色渐变。
  - 为语录列表添加了图标形式的删改功能，并验证了图片预览功能的正确性。

- [x] **修复home页面记语录链接问题**
  - 修复"记语录"点击后没有切换到经典语录tab的问题
  - 优化navigateToAction方法，先设置存储参数再跳转
  - 确保diary.vue的onShow方法正确读取并应用tab参数

- [x] **修复经典语录页面布局问题**
  - 将200字限制文本从底部移到添加图片上面
  - 重新设计保存按钮，采用现代化圆角设计
  - 使用紫色主题渐变背景，与整体UI保持一致
  - 调整按钮高度为80rpx，宽度占满100%
  - 添加按钮图标和交互效果

- [x] **重新设计成长页面布局**
  - 移除无意义的页面头部卡片
  - 改为垂直布局，适配小程序屏幕宽度
  - 统一卡片样式，使用紫色主题渐变
  - 优化历史记录项样式，采用卡片式设计
  - 更新指标图标和数值显示样式

- [x] **修复成长趋势图表**
  - 添加平滑线图功能，使用SVG路径绘制平滑曲线
  - 将图表点颜色改为紫色主题（#6C5CE7）
  - 优化图表标签宽度和对齐问题
  - 调整标签字体大小和内边距，使其与表格对齐
  - 移除右上角无用的切换按钮
  - 修复身高/体重切换按钮的对齐问题，确保完全填充容器宽度

- [x] **修复AI报告详情页按钮样式**
  - 重新设计操作按钮，采用现代化圆角设计
  - 使用紫色主题渐变背景
  - 将"保存到相册"按钮文字改为"保存相册"，避免分行
  - 统一左右按钮大小，确保视觉协调
  - 添加按钮图标和交互效果

- [x] **确认经典语录长按删改功能**
  - quote-list.vue组件已有完整的@longpress="showQuoteMenu"事件
  - 长按显示"查看详情"、"编辑"、"删除"选项
  - 支持多图片显示和预览功能

- [x] **修复布局对齐问题**
  - 确保所有卡片内容与保存按钮宽度一致
  - 统一使用32rpx边距，保持视觉一致性
  - 修复成长趋势页面卡片对齐问题
  - 优化图表标签容器，移除多余空白区域

  - [x] **重构成长页面 (`pages/growth/**`)**
    - 根据 `demo/growth.png` 设计图，重构页面整体UI，包括导航栏、卡片样式、背景色等。
    - 重构快速记录表单 (`growth-form.vue`)，采用双列布局并更新输入框和按钮样式。
    - 重构成长趋势图表 (`growth-chart.vue`)，美化选项卡、图表线条和统计信息展示。
    - 重构历史记录列表，采用左侧日期、右侧指标的布局，并使用彩色圆点区分不同指标。

  - [x] **修复成长页面UI反馈问题**
    - 移除了页面顶部的自定义导航栏，使用小程序原生导航。
    - 多次调整并最终修复了成长趋势图表中选项卡按钮的定位bug。
    - 调整了历史记录列表项的间距，优化视觉布局。

  - [x] **重构AI报告页面 (`pages/ai-report/**`)**
    - 根据 `demo/ai-report.png` 设计图，重构AI报告列表页，统一导航栏、背景色、并实现卡片化布局。
    - 重构AI报告详情页，统一UI风格，将内容整合到卡片中，并重新设计底部操作按钮。

  - [ ] **重构我的页面 (`pages/profile/**`)**
    - [ ] 根据 `profile.png` 设计图，重构页面整体UI，包括自定义导航栏、卡片样式、背景色等。
    - [ ] 更新宝贝信息卡片，将编辑入口改为头像上的徽章。
    - [ ] 为家庭管理、设置等功能列表项增加带背景色的图标。

  - [ ] **实现我的页面二级页面**
    - [x] 创建邀请家人页面
    - [x] 创建关联管理页面
    - [x] 创建设置页面
    - [x] 创建关于我们页面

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
- [x] **2.2. 在本地创建数据库 Schema 与初始化脚本**（2025-09-05 已完成）
  - [x] 新增 schema：`babies`、`diaries`、`quotes`、`growth_records`、`growth_record_types`、`ai_reports`、`llm_models`、`prompts`、`ai_tasks`、`system_settings`、`users`
  - [x] 更新 `db_init.json`：预置 `growth_record_types` 的 height/weight；`system_settings` 的占位键（不含密钥）
  - [x] 清理误建：删除 `growth_records_types.schema.json`
- [ ] **2.3. 在uniCloud Web控制台创建数据库集合 (Collections)**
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
- [ ] **2.4. 为核心集合添加初始数据（控制台导入或右键 db_init.json）**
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
  - [ ] `growth-manager`: 新增 `
---

## Part 4: 云数据库接入开发 (Cloud Database Integration) - 已完成

- [x] **4.1. 数据库Schema分析**
  - [x] 分析现有数据库Schema文件，理解数据结构和关系
  - [x] 确认核心表结构：babies, diaries, quotes, growth_records, ai_reports等

- [x] **4.2. dairy云对象开发**
  - [x] 实现日记CRUD功能（getDiaries, createDiary, updateDiary, deleteDiary）
  - [x] 实现经典语录功能（getQuotes, createQuote, updateQuote, deleteQuote）
  - [x] 添加用户权限验证和数据安全控制
  - [x] 实现软删除和数据完整性保护

- [x] **4.3. baby-manager云函数开发**
  - [x] 实现宝贝信息管理（getBabies, createBaby, updateBaby）
  - [x] 实现家庭成员管理（inviteFamily, joinFamily, getFamilyMembers）
  - [x] 实现邀请码生成与验证机制
  - [x] 添加权限验证和数据安全控制

- [x] **4.4. growth-manager云函数开发**
  - [x] 实现成长记录类型管理（getRecordTypes）
  - [x] 实现成长记录CRUD（getGrowthRecords, createGrowthRecord, deleteGrowthRecord）
  - [x] 实现成长趋势数据分析（getGrowthTrends）
  - [x] 支持动态记录类型和数据合并

- [x] **4.5. ai-handler云函数开发**
  - [x] 基础架构搭建，支持多种AI服务集成
  - [x] 预留AI报告生成接口框架
  - [x] 支持配置化AI任务管理

- [x] **4.6. 前端API调用层开发**
  - [x] 创建通用API调用封装（common.js）
  - [x] 实现日记和语录API封装（diary.js）
  - [x] 实现宝贝信息API封装（baby.js）
  - [x] 实现成长记录API封装（growth.js）
  - [x] 统一错误处理和用户反馈机制

### 4.7. 开发成果总结

**已完成的云函数：**
1. `dairy` (云对象) - 日记和经典语录管理
2. `baby-manager` - 宝贝信息和家庭管理
3. `growth-manager` - 成长记录管理
4. `ai-handler` - AI报告生成 (基础架构)

**已完成的前端API封装：**
1. `apis/common.js` - 通用调用封装
2. `apis/diary.js` - 日记和语录API
3. `apis/baby.js` - 宝贝管理API
4. `apis/growth.js` - 成长记录API

**核心特性：**
- 完整的权限验证体系
- 统一的错误处理机制
- 数据安全和完整性保护
- 支持家庭成员共享数据
- 动态成长记录类型管理
- 趋势数据分析功能

**下一步工作：**
- 云函数部署到uniCloud
- 前端页面集成新API
- 集成测试和性能优化
- 图片上传功能完善

---

**开发进度更新时间：** 2025-09-05

### 4.8. image-uploader云函数开发 - 已完成

- [x] **兰空图床集成**
  - [x] 实现批量图片上传功能（uploadImages）
  - [x] 支持base64图片数据处理和格式转换
  - [x] 实现图片删除功能（deleteImage）
  - [x] 实现图片信息获取功能（getImageInfo）
  - [x] 添加完整的错误处理和超时控制

- [x] **前端图片API封装**
  - [x] 扩展image.js，添加云函数图片上传API
  - [x] 实现选择并上传图片的便捷方法（chooseAndUploadImages）
  - [x] 添加上传进度显示和用户反馈
  - [x] 支持多种相册分类（diary、growth、avatar等）

- [x] **AI报告功能完善**
  - [x] 完善ai-handler云函数实现
  - [x] 支持多种AI服务集成（DIRECT_LLM、N8N、DIFY）
  - [x] 实现智能提示词构建和数据整合
  - [x] 添加ai.js API封装

**完整的云函数列表：**
1. `dairy` (云对象) - 日记和经典语录管理 ✅
2. `baby-manager` - 宝贝信息和家庭管理 ✅
3. `growth-manager` - 成长记录管理 ✅
4. `ai-handler` - AI报告生成 ✅
5. `image-uploader` - 兰空图床集成 ✅

**完整的前端API封装：**
1. `apis/common.js` - 通用调用封装 ✅
2. `apis/diary.js` - 日记和语录API ✅
3. `apis/baby.js` - 宝贝管理API ✅
4. `apis/growth.js` - 成长记录API ✅
5. `apis/image.js` - 图片上传API（含原有功能） ✅
6. `apis/ai.js` - AI报告API ✅

## 芝麻日记云数据库接入开发 - 全部完成 ✅

云数据库接入开发任务已全部完成，包括：
- 5个核心云函数的完整实现
- 6个前端API模块的统一封装
- 完整的权限验证和安全控制
- 统一的错误处理和用户反馈
- 支持家庭共享的数据管理体系
- AI智能报告生成功能
- 兰空图床集成的图片上传功能

项目现已具备完整的后端服务能力，可进行云函数部署和前端集成测试。

---

**最终更新时间：** 2025-09-05 (任务完成)
