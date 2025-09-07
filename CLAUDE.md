# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 常用命令与开发流程（以 HBuilderX 与 uni-app 为主）

- 本项目主要通过 HBuilderX 运行与构建，根 package.json 未定义通用 npm 脚本（仅占位 test），请优先使用 HBuilderX 菜单或快捷键。
- 运行/预览
  - 小程序（微信开发者工具）：HBuilderX 菜单 “运行 -> 运行到小程序模拟器 -> 微信开发者工具”
  - H5 预览：HBuilderX 菜单 “运行 -> 运行到浏览器 -> Chrome（或其他）”
  - App 运行：HBuilderX 菜单 “运行 -> 运行到手机或模拟器 -> Android/iOS”
- 构建/发行
  - 微信小程序：HBuilderX 菜单 “发行 -> 小程序-微信”
  - H5：HBuilderX 菜单 “发行 -> 网站-H5”
  - App：HBuilderX 菜单 “发行 -> 原生App-云打包”
- uniCloud 本地调试
  - 在 HBuilderX 中关联服务空间后，可使用“运行”联动本地调试；.hbuilderx/launch.json 已将 mp-weixin 配置为 remote 模式。
- 单测/代码检查
  - 根目录未配置 Jest/Vitest/ESLint 等统一脚本。若需引入测试或 Lint，请遵循 doc/代码规范.md 约定在项目内新增并统一脚本后再补充本文件。

提示：如需命令行方式，请先在项目内补充脚本，再更新本文件的命令区。

可选补充（需团队约定后执行）
- package.json scripts 建议：
  - dev:h5 / build:h5：如采用 @dcloudio/uni-app CLI 或 vite 驱动 H5 调试/构建
  - lint：ESLint 代码检查
  - test：单元测试（Jest/Vitest）
- AI 报告渲染：
  - 在 pages/ai-report/report-detail.vue 使用 mp-html 渲染 HTML；若后端返回 Markdown，建议在后端转换为 HTML，再交给 mp-html 显示
- 分享/保存长图策略：
  - 配置中心：使用 uni-config-center 命名空间 app-config 统一下发品牌与生图参数（imageApiUrl、imageCardDefaults、shareImageCleanupDelayMs、enableImageApi、brand）
  - 启动加载：App.vue 首次启动拉取 get-app-config 并覆盖本地 common/config.js 的 CONFIG
  - API 优先：当 enableImageApi=true 时，优先调用 apis/image.js 请求外部生图 API 返回 base64，再转临时文件分享/保存
  - 兜底：当 enableImageApi=false 或请求失败时，自动降级为本地 canvas 生成长图
  - 清理：分享后按 shareImageCleanupDelayMs 延时清理临时文件；保存后立即清理


## 项目整体架构与关键约定

本项目为基于 uni-app（Vue3 优先，兼容 Vue2 启动逻辑）的微信小程序/多端应用，结合 uni-id-pages 做账号体系接入，并预留 uniCloud Serverless 后端能力。

- 运行入口
  - main.js 同时兼容 Vue2 与 Vue3 启动；manifest.json 指明 vueVersion = 3；App.vue onLaunch 调用 uni-id-pages 初始化。
- 路由与页面
  - pages.json 定义路由、全局样式与 tabBar（“日记/成长/AI 报告/我的”）。
  - 需要登录的页面通过 uniIdRouter.needLogin 声明；登录页为 uni_modules/uni-id-pages/pages/login/login-withoutpwd。
- 账号与权限
  - 通过 uni_modules/uni-id-pages 模块完成：登录、注册、资料管理、绑定手机等标准流程。
  - App.vue 首次启动会 await uniIdPageInit()，确保鉴权态准备就绪。
- UI 与样式
  - 全局样式变量在 uni.scss；公共样式入口 @/common/styles/common.scss（App.vue 引入）。
  - 组件与页面按 uni-app 规范组织，优先使用 <script setup> 与组合式 API（参见 doc/代码规范.md）。
- Mock 数据
  - 前端阶段性采用 mock/mock-data.js 提供页面演示数据；图片位于 static/mock/*，默认头像等位于 static/images/*。
  - 联调后逐步替换为 apis/* 封装的真实云函数调用（参见 doc/代码规范.md 对 API 层的要求）。
- 构建产物
  - HBuilderX 在 unpackage/dist/dev/mp-weixin 下生成小程序调试产物，请勿手改产物目录。

## 后端与数据约定（uniCloud 规划）

- 云函数规划
  - user-center, baby-manager, diary-manager, quote-manager, growth-manager, image-uploader, ai-handler
- 数据库集合规划
  - users, babies, diaries, quotes, growth_records, growth_record_types, ai_reports, llm_models, prompts, ai_tasks, system_settings
- AI 任务流
  - 前端以 task_key 请求 ai-handler；ai-handler 依据 ai_tasks -> llm_models/prompts 或外部 N8N/Dify 配置下发；结果写入 ai_reports。
- 配置管理
  - 严禁将密钥硬编码在代码中，使用 uni-config-center 与 system_settings 集合统一管理；本仓库不应提交任何真实密钥。

以上细节均以 doc/开发文档.md 与 doc/代码规范.md 为准，落地实现请先对齐这两份文档。

## 数据库落地现状（2025-09-05）

- 已落地 schema：babies/diaries/quotes/growth_records/growth_record_types/ai_reports/llm_models/prompts/ai_tasks/system_settings/users（见 uniCloud-aliyun/database）
- 本地初始化：db_init.json 预置 growth_record_types 高/重与 system_settings 占位键
- 统一约定：image_urls 数组；create_date 与 record_date 使用 timestamp
- 清理：已删除误建 growth_records_types.schema.json，避免命名混淆
- HBuilderX 操作：右键 db_init.json 创建表与数据；右键 database 目录上传 Schema；控制台核验集合与索引

## 平台与工具版本要点

- HBuilderX >= 3.8.5（见 package.json engines）
- mp-weixin 配置见 manifest.json 与 .hbuilderx/launch.json

## 开发注意事项（仓库特定）

- 请勿直接修改 unpackage/* 调试产物。
- 若需新增 npm/构建脚本，统一在根 package.json scripts 中补充，并同步更新本文件“常用命令”。
- 前端页面不直接出现 uniCloud.callFunction，统一封装至 apis/*（参见 doc/代码规范.md）。
- 配置读取顺序：先云端（get-app-config）后本地兜底；统一从 '@/common/config.js' 导出 CONFIG，并在启动时用远端覆盖。
- tabBar 图标资源位于 static/tabbar/*，pages.json 中已配置选中与未选中图标路径。
- 针对需求修改局部代码，避免大规模的增删改操作。

## 前端规范与约定更新（2025-09-05）

- **导航与路由**
  - tabBar 增加“首页”，Tab 页跳转统一使用 uni.switchTab；普通页使用 uni.navigateTo
  - 非首页页面主体不再自定义顶部导航（标题/返回/Home），依赖系统导航栏；如需页面内导航，仅在特殊页面采用轻量实现（如 AI 报告详情）
- **功能与交互**
  - 首页“今日记录”统计卡支持点击跳转
  - 成长模块仅保留“身高/体重”记录类型；新增记录与历史渲染均按此过滤
  - 成长列表左滑操作使用 uni-swipe-action 包裹确保可用
  - 移除“从聊天记录导入”入口与占位逻辑
  - **语录功能**：支持编辑，而不仅是删除。
- **性能优化**
  - 全局移除 backdrop-filter: blur；降低卡片阴影强度
  - 背景装饰动画周期加长（12/14/16s），位移幅度减小
  - 图片启用 lazy-load（列表缩略图、头像等）
- **视觉一致性**
  - **通用页面规范**：非 Tab 页（如 `create-diary`）应包含一个紫色渐变页头 (`.header-background`)，样式与首页保持一致。
  - **卡片样式**：内容区域应统一使用白底、`24rpx` 圆角、`0 8rpx 30rpx rgba(180, 180, 180, 0.1)` 阴影的卡片设计。
  - **主操作按钮**：页面级的主要提交按钮（如“保存日记”）应使用 `90deg, #FFB85A, #FF826C` 的线性渐变，并设置 `44rpx` 的圆角。
  - AI 报告详情页视觉风格与其他页面统一为卡片化

---

## API统一化开发规范（2025-09-07）

### API调用统一化原则

#### **统一认证机制**
- **唯一认证来源**: 基于 `uniCloud.getCurrentUserInfo()` 作为唯一可信的Token获取方式
- **状态管理**: 完全依赖 `uni-id-pages` 的 store 机制，移除所有自定义认证系统
- **Token同步**: 使用 `uni-id-pages` 的事件系统，确保 Token 状态的一致性
- **失效处理**: 标准化的认证失效处理，包括自动跳转登录页面、清除本地状态等

#### **API调用方式统一**
- **云对象调用**: 用于 CRUD 操作（日记、语录、宝贝信息），使用 `uniCloud.importObject()`
- **云函数调用**: 用于复杂业务逻辑（AI报告、图片上传），使用 `uniCloud.callFunction()`
- **统一接口**: 提供标准化的调用接口，隐藏底层实现细节
- **错误处理**: 统一的错误处理机制，包括认证失败、网络错误、业务错误等
- **数据格式**: 统一的请求和响应格式，确保前后端数据一致性

### 核心组件架构

#### **统一认证管理器** (`common/auth-unified.js`)
```javascript
export class UnifiedAuthManager {
  static getCurrentUser() { /* 基于 uni-id-pages */ }
  static isLoggedIn() { /* 完整的认证状态检查 */ }
  static isTokenValid() { /* Token 有效性验证 */ }
  static ensureLoggedIn() { /* 统一的登录确保机制 */ }
  static handleAuthFailure() { /* 标准化的认证失效处理 */ }
}
```

#### **统一API管理器** (`apis/api-unified.js`)
```javascript
export class UnifiedApiManager {
  static async callFunction(functionName, data, options) { /* 统一云函数调用 */ }
  static async callObject(objectName, method, params, options) { /* 统一云对象调用 */ }
  static handleResponse(result, apiName) { /* 统一响应处理 */ }
  static handleError(error, apiName) { /* 统一错误处理 */ }
}
```

#### **统一认证混入** (`common/mixins/uni-auth-mixin.js`)
```javascript
export default {
  computed: {
    isLoggedIn() { /* 基于 uni-id-pages 的登录状态 */ }
    currentUser() { /* 当前用户信息 */ }
  },
  methods: {
    isUserFullyAuthenticated() { /* 完整的认证状态检查 */ }
    checkAuthentication() { /* 页面加载时的认证检查 */ }
    ensureLoggedIn() { /* 统一的登录确保机制 */ }
    onAuthSuccess() { /* 页面级认证成功回调 */ }
  }
}
```

### 实施规范

#### **后端实现标准**
1. **云对象实现**: 用于 CRUD 操作，统一使用 `_before` 钩子进行认证
2. **云函数实现**: 用于复杂业务逻辑，统一的事件处理和错误响应格式
3. **数据库访问**: 统一的数据库访问层，提供标准的 CRUD 操作接口
4. **权限验证**: 完善的权限验证机制，确保用户只能访问自己的数据

#### **前端调用规范**
1. **API引用**: 所有页面统一使用 `apis/api-unified.js` 的接口
2. **认证检查**: 使用统一的认证混入，避免重复的认证逻辑
3. **错误处理**: 依赖统一的错误处理机制，避免页面级的错误处理代码
4. **数据格式**: 统一的请求和响应格式，确保前后端数据一致性

#### **代码质量标准**
1. **架构原则**: 严格遵循 SOLID 原则，确保代码的可维护性和扩展性
2. **代码风格**: 统一的代码风格和命名规范
3. **错误处理**: 完善的异常处理和日志记录
4. **测试覆盖**: 单元测试和集成测试，确保代码质量

### 迁移指南

#### **现有代码迁移**
1. **认证相关**: 替换所有自定义认证逻辑为基于 `uni-id-pages` 的统一认证
2. **API调用**: 替换所有直接调用为统一 API 管理器的调用
3. **错误处理**: 移除页面级的错误处理，依赖统一的错误处理机制
4. **状态管理**: 统一使用 `uni-id-pages` 的状态管理机制

#### **新功能开发**
1. **认证集成**: 新页面必须使用统一的认证混入
2. **API调用**: 新功能必须使用统一的 API 管理器
3. **错误处理**: 依赖统一的错误处理机制，不重复实现
4. **数据验证**: 前后端统一的数据验证和格式检查

### 性能优化建议

#### **认证性能优化**
- 减少 Token 获取开销：从多种方式简化为单一可信来源
- 优化认证状态检查：避免重复的 Token 验证
- 智能缓存机制：合理使用本地存储，避免频繁的网络请求

#### **API调用优化**
- 统一的错误处理：减少重复的错误处理代码
- 批量操作支持：优化多数据量的操作性能
- 网络请求优化：合理的请求合并和缓存策略

#### **代码优化**
- 减少代码重复：统一的组件和工具函数
- 优化包体积：移除冗余的依赖和代码
- 提升可读性：清晰的代码结构和注释
