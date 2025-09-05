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
