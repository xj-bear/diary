---
trigger: always_on
alwaysApply: true
---
# 芝麻日记 - 开发规范与代码风格

## 1. 通用原则

- **一致性**: 代码风格保持一致是最高优先级。新代码应遵循现有代码的风格。
- **可读性**: 代码是写给人看的，顺便给机器执行。使用清晰、有意义的变量名和函数名。
- **KISS (Keep It Simple, Stupid)**: 优先选择简单、直接的解决方案。
- **DRY (Don't Repeat Yourself)**: 重复的业务逻辑应抽象成可复用的函数或组件。
- **文档变更do**: 每次完成一个更新，都需要更新 doc 文件下的 task.md 文档。
---

## 2. 版本控制 (Git)

- **分支模型**:
  - `main`: 生产分支，用于发布。只接受来自 `develop` 的合并。
  - `develop`: 主开发分支，集成了所有已完成的功能。
  - `feat/xxx`: 新功能开发分支 (如: `feat/diary-ai-summary`)。
  - `fix/xxx`: Bug修复分支 (如: `fix/chart-rendering-issue`)。
- **提交信息 (Commit Message)**: 严格遵循 **Conventional Commits** 规范。
  - `feat`: 新功能
  - `fix`: Bug修复
  - `docs`: 文档变更
  - `style`: 代码格式化（不影响代码逻辑）
  - `refactor`: 代码重构
  - `test`: 增加或修改测试
  - **示例**: `feat(diary): add ai summary feature for single diary`

---

## 3. 前端规范 (uni-app / Vue.js)

- **项目结构**:
  - `pages`: 主包页面。
  - `subPackages`: 分包页面。
  - `components`: 全局可复用组件。
  - `uni_modules`: uni-app插件模块。
  - `common`: 通用资源，如 `css`, `js` 工具库。
  - `apis`: 统一存放API请求函数。
- **命名**:
  - **目录和文件**: 使用 `kebab-case` (短横线连接)，如 `diary-list`。
  - **Vue组件**: 组件文件名使用 `PascalCase` (大驼峰)，如 `DiaryCard.vue`。
  - **JS变量/函数**: 使用 `camelCase` (小驼峰)。
- **Vue.js 风格**:
  - 使用 `<script setup>` 语法糖。
  - 组件Props定义应清晰，包含类型、默认值和注释。
  - 优先使用组合式API (Composition API)。
- **API 请求**:
  - 所有对云函数的调用必须封装在 `apis` 目录下对应的文件中。
  - 页面中不应直接出现 `uniCloud.callFunction` 的硬编码。
  - **示例**: 在 `apis/diary.js` 中封装 `getDiaryList()` 函数。
- **样式 (CSS/SCSS)**:
  - 推荐使用 `SCSS` 作为CSS预处理器。
  - 组件样式应使用 `<style scoped>` 来避免全局污染。
  - 全局颜色、字体、间距等变量应定义在 `common/css/variable.scss` 中。

---

## 4. 后端规范 (uniCloud / Node.js)

- **函数职责**:
  - 每个云函数应保持单一职责，功能内聚。例如，`diary-manager` 只处理日记相关的逻辑。
  - 复杂的云函数内部，应将不同操作（如`add`, `get`, `update`）封装成独立的内部函数。
- **数据库查询 (JQL)**:
  - 避免使用 `*` 查询所有字段，应明确指定需要返回的字段 `field()`。
  - 复杂的联表查询应添加注释，解释查询逻辑。
- **安全**:
  - **参数校验**: 必须对客户端（前端）传递的所有参数进行合法性校验。
  - **权限校验**: 在执行敏感操作（修改、删除）前，必须校验当前登录用户的`uid`是否有权限操作目标数据。例如，在删除日记时，要确认该日记的`user_id`是否与当前用户匹配。
- **配置管理**:
  - **严禁**在云函数代码中硬编码任何API Key、密码等敏感信息。
  - 所有配置项应使用 `uni-config-center` 进行统一管理。
- **错误处理**:
  - 云函数应返回统一格式的JSON对象，如 `{ success: boolean, code: number, message: string, data: any }`。
  - 对 `try...catch` 块进行合理使用，捕获并记录异常。
