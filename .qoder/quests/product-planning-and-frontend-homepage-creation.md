# 芝麻日记 - 产品规划与前端主页创建设计文档

## 1. 项目概述

**产品名称**: 芝麻日记 (Sesame Diary)  
**产品类型**: 基于uni-app开发的微信小程序  
**目标用户**: 0-6岁幼儿的父母及家庭成员  
**技术栈**: uni-app + Vue.js 3 + uniCloud Serverless + HBuilderX  

### 1.1 核心价值定位
提供便捷、温暖、智能的平台，用于记录、回顾和分析孩子的成长点滴，增进家庭情感链接，并通过AI获得更深层次的成长洞察。

### 1.2 现有基础设施
- ✅ **用户认证系统**: 已集成uni-id-pages模块，支持多种登录方式
- ✅ **个人中心**: 位于`uni_modules/uni-id-pages/pages/userinfo/userinfo`
- ✅ **基础页面结构**: 已配置pages.json和基础路由
- 🔄 **待开发**: 4个主要功能模块的Tab Bar页面

## 2. 产品架构设计

### 2.1 应用导航结构

```mermaid
graph TD
    A[芝麻日记首页] --> B[日记 Tab]
    A --> C[成长 Tab]
    A --> D[AI报告 Tab]
    A --> E[我的 Tab]
    
    B --> B1[幼儿园日记]
    B --> B2[经典语录]
    
    C --> C1[数据录入区]
    C --> C2[成长曲线图]
    C --> C3[历史记录]
    
    D --> D1[报告列表]
    D --> D2[手动生成]
    D --> D3[报告详情]
    
    E --> E1[宝贝信息]
    E --> E2[家庭成员]
    E --> E3[设置中心]
```

### 2.2 页面层级关系

| 页面类型 | 页面路径 | 功能描述 | 开发优先级 |
|----------|----------|----------|------------|
| **Tab Bar Pages** | | | |
| 日记主页 | `/pages/diary/diary` | 日记与语录的Tab切换页 | P0 |
| 成长主页 | `/pages/growth/growth` | 成长记录录入与图表展示 | P0 |
| AI报告主页 | `/pages/ai-report/ai-report` | AI报告列表与生成 | P1 |
| 我的主页 | `/pages/profile/profile` | 宝贝信息与设置 | P0 |
| **二级页面** | | | |
| 新建日记 | `/pages/diary/create-diary` | 多图上传与文本编辑 | P0 |
| 编辑日记 | `/pages/diary/edit-diary` | 日记内容修改 | P1 |
| 宝贝资料 | `/pages/profile/baby-info` | 宝贝详细信息编辑 | P0 |
| 报告详情 | `/pages/ai-report/report-detail` | Markdown渲染报告内容 | P1 |

### 2.3 技术组件选型

| 功能模块 | 选用组件/技术 | 用途说明 |
|----------|--------------|----------|
| **UI基础** | uni-ui组件库 | 统一UI风格，已在项目中集成 |
| **Tab切换** | `uni-segmented-control` | 日记页面子Tab切换 |
| **图表展示** | `ucharts` | 成长曲线图渲染 |
| **富文本渲染** | `mp-html` | AI报告Markdown内容展示 |
| **图片处理** | `uni.chooseImage` + 自定义组件 | 多图选择与预览 |
| **滑动操作** | `uni-swipe-action` | 列表项左滑操作 |
| **悬浮按钮** | 自定义FAB组件 | 快速新建入口 |

## 3. 前端主页架构设计

### 3.1 Tab Bar 配置

```json
{
  "tabBar": {
    "color": "#7A7E83",
    "selectedColor": "#3cc51f",
    "borderStyle": "black",
    "backgroundColor": "#ffffff",
    "list": [
      {
        "pagePath": "pages/diary/diary",
        "iconPath": "static/tabbar/diary.png",
        "selectedIconPath": "static/tabbar/diary-active.png",
        "text": "日记"
      },
      {
        "pagePath": "pages/growth/growth", 
        "iconPath": "static/tabbar/growth.png",
        "selectedIconPath": "static/tabbar/growth-active.png",
        "text": "成长"
      },
      {
        "pagePath": "pages/ai-report/ai-report",
        "iconPath": "static/tabbar/ai-report.png", 
        "selectedIconPath": "static/tabbar/ai-report-active.png",
        "text": "AI报告"
      },
      {
        "pagePath": "pages/profile/profile",
        "iconPath": "static/tabbar/profile.png",
        "selectedIconPath": "static/tabbar/profile-active.png", 
        "text": "我的"
      }
    ]
  }
}
```

### 3.2 日记模块UI设计

#### 3.2.1 页面布局结构
```
┌─────────────────────────┐
│    [幼儿园日记] [经典语录]    │ ← 顶部Tab切换
├─────────────────────────┤
│  幼儿园日记列表区域           │
│  ┌─────────────────────┐ │
│  │ [日期] [摘要文字...]  │ │ ← 日记卡片
│  │ [缩略图]            │ │
│  │ 左滑: [修改][删除][AI] │ │
│  └─────────────────────┘ │
├─────────────────────────┤
│           [+] FAB       │ ← 悬浮新建按钮
└─────────────────────────┘
```

#### 3.2.2 核心交互流程
1. **Tab切换**: 顶部标签页切换幼儿园日记和经典语录视图
2. **列表展示**: 时间倒序显示日记卡片，每卡片含日期、文字摘要、首图缩略图
3. **滑动操作**: 左滑列表项显示"修改"、"删除"、"AI总结"三个操作按钮
4. **快速录入**: 语录Tab顶部固定输入区，支持文字+单图快速录入

### 3.3 成长记录模块UI设计

#### 3.3.1 页面布局结构
```
┌─────────────────────────┐
│     动态表单录入区        │ ← 根据后台配置生成
│ [身高] [体重] [头围]...   │
│ [记录日期] [保存]        │
├─────────────────────────┤
│      成长曲线图区         │ ← ucharts图表组件
│                         │
├─────────────────────────┤
│      历史记录列表         │ ← 可左滑修改/删除
│ 2024.01.15 身高95cm...  │
│ 2024.01.08 体重14.2kg.. │
└─────────────────────────┘
```

#### 3.3.2 动态表单生成逻辑
- 前端启动时从`growth_record_types`集合获取记录项配置
- 根据`input_type`字段生成对应输入组件（number/text/date等）
- 数据保存至`growth_records.records`对象字段

### 3.4 AI报告模块UI设计

#### 3.4.1 页面布局结构
```
┌─────────────────────────┐
│   [手动生成报告] 按钮     │ ← 触发日期选择器
├─────────────────────────┤
│       报告列表区         │
│ ┌─────────────────────┐ │
│ │ [手动] 2024年1月报告  │ │
│ │ 生成时间: 01-15      │ │
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ [系统] 周成长摘要     │ │ 
│ │ 推送时间: 01-08      │ │
│ └─────────────────────┘ │
└─────────────────────────┘
```

### 3.5 我的模块UI设计

#### 3.5.1 页面布局结构  
```
┌─────────────────────────┐
│    [头像] [宝贝昵称]      │ ← 宝贝信息卡片
│    年龄: 2岁3个月        │
├─────────────────────────┤
│ 性别        [男]   >    │ ← 信息列表
│ 出生日期    [2022..]  >  │
│ 入园日期    [2024..]  >  │
│ 兴趣爱好    [画画..]  >  │
├─────────────────────────┤
│ 邀请家人              >  │ ← 功能入口
│ 关联管理              >  │
│ 设置                 >  │
└─────────────────────────┘
```

## 4. Mock数据设计

### 4.1 前端Mock数据结构

为确保前端开发的独立性，需在项目中创建`mock/mock-data.js`文件：

```javascript
// 宝贝信息Mock数据
export const mockBabyInfo = {
  _id: 'baby_001',
  nickname: '小芝麻',
  gender: 'male',
  dob: '2022-03-15',
  kindergarten_date: '2024-09-01',
  hobbies: ['画画', '唱歌', '搭积木'],
  avatar: '/static/mock/baby-avatar.jpg'
}

// 日记列表Mock数据
export const mockDiaries = [
  {
    _id: 'diary_001',
    content: '今天小芝麻在幼儿园学会了新儿歌《小星星》，回家一直在唱...',
    image_urls: ['/static/mock/diary1-1.jpg', '/static/mock/diary1-2.jpg'],
    create_date: '2024-01-15T10:30:00.000Z',
    source: 'manual'
  }
]

// 成长记录类型Mock数据  
export const mockGrowthTypes = [
  { key: 'height', label: '身高', unit: 'cm', input_type: 'number' },
  { key: 'weight', label: '体重', unit: 'kg', input_type: 'number' },
  { key: 'head_circumference', label: '头围', unit: 'cm', input_type: 'number' }
]

// AI报告Mock数据
export const mockAiReports = [
  {
    _id: 'report_001', 
    title: '2024年1月成长报告',
    content: '# 小芝麻的成长亮点\n\n本月小芝麻在**社交能力**方面有显著提升...',
    report_type: 'manual',
    start_date: '2024-01-01',
    end_date: '2024-01-31'
  }
]
```

## 5. 开发实施计划

### 5.1 Phase 1: 基础架构搭建 (1-2天)

#### 5.1.1 项目配置更新
- 更新`pages.json`，添加4个Tab Bar页面配置
- 创建`mock/mock-data.js`Mock数据文件  
- 引入必要的UI组件库(ucharts, mp-html)
- 配置全局样式文件`common/styles/common.scss`

#### 5.1.2 页面文件创建
```
pages/
├── diary/
│   ├── diary.vue           # 日记主页(Tab容器)
│   ├── create-diary.vue    # 新建日记页
│   └── components/
│       ├── diary-list.vue  # 日记列表组件
│       └── quote-input.vue # 语录输入组件
├── growth/
│   ├── growth.vue          # 成长主页
│   └── components/
│       ├── growth-form.vue # 动态表单组件
│       └── growth-chart.vue# 图表组件
├── ai-report/
│   ├── ai-report.vue       # AI报告主页
│   └── report-detail.vue   # 报告详情页
├── profile/
│   ├── profile.vue         # 我的主页
│   └── baby-info.vue       # 宝贝资料页
└── components/
    ├── fab-button.vue      # 悬浮按钮组件
    └── image-picker.vue    # 多图选择组件
```

### 5.2 Phase 2: 核心功能开发 (3-5天)

#### 5.2.1 日记模块开发
- 实现Tab切换逻辑(幼儿园日记/经典语录)
- 开发日记列表展示组件，使用Mock数据
- 实现左滑操作菜单(修改/删除/AI总结)
- 开发语录快速录入功能
- 创建新建/编辑日记页面，集成多图选择功能

#### 5.2.2 成长记录模块开发  
- 实现动态表单生成逻辑
- 集成ucharts图表组件，展示成长曲线
- 开发历史记录列表，支持修改/删除操作
- 实现数据录入与图表联动更新

#### 5.2.3 我的模块开发
- 设计宝贝信息卡片展示
- 实现宝贝资料编辑页面
- 集成现有的uni-id-pages用户中心功能
- 添加家庭成员管理入口(UI准备)

### 5.3 Phase 3: AI报告模块开发 (2-3天)

#### 5.3.1 基础功能
- 实现报告列表展示，区分手动/系统生成
- 集成mp-html组件，支持Markdown渲染
- 开发手动生成报告的日期选择器
- 实现报告详情页面展示

#### 5.3.2 交互优化
- 添加报告生成进度提示
- 实现报告分享功能(为后续开发准备)
- 优化长报告的阅读体验

### 5.4 Phase 4: UI优化与测试 (1-2天)

#### 5.4.1 视觉优化
- 统一各页面视觉风格
- 优化图标和色彩搭配  
- 适配不同屏幕尺寸
- 添加加载动画和过渡效果

#### 5.4.2 功能测试
- 各页面路由跳转测试
- Mock数据交互测试
- 组件复用性验证
- 性能优化检查

## 6. 技术实现要点

### 6.1 状态管理策略
使用Vue 3 Composition API + Pinia进行状态管理：
- `useBabyStore`: 宝贝信息状态
- `useDiaryStore`: 日记与语录数据状态  
- `useGrowthStore`: 成长记录数据状态
- `useUserStore`: 用户认证状态(复用现有uni-id)

### 6.2 图片处理方案
- 使用`uni.chooseImage`实现多图选择
- 开发自定义图片预览组件
- 为后续集成兰空图床API预留接口

### 6.3 数据持久化
- 本地存储使用`uni.setStorageSync`缓存用户数据
- Mock数据模拟后端API响应格式
- 为后续uniCloud集成预留数据适配层

### 6.4 路由管理
- 利用uni-app页面栈管理
- 实现Tab Bar页面缓存
- 优化页面跳转动画

## 7. 质量保证

### 7.1 代码规范
- 遵循uni-app官方编码规范  
- 组件命名采用PascalCase
- 文件命名采用kebab-case
- 统一使用TypeScript类型约束

### 7.2 测试策略
- 组件单元测试覆盖核心逻辑
- 页面功能测试验证用户流程
- 多端兼容性测试(小程序/H5/App)
- 性能测试确保流畅体验

### 7.3 文档维护
- 组件使用文档
- API接口文档(Mock阶段)
- 部署配置文档
- 用户操作指南

## 9. 具体开发实施步骤

### 9.1 Phase 1: 基础架构搭建

#### 步骤1: 更新pages.json配置

需要在`pages.json`中添加以下配置：

**1. 添加新页面路径到pages数组顶部：**
```json
{
  "pages": [
    {
      "path": "pages/diary/diary",
      "style": {
        "navigationBarTitleText": "日记"
      }
    },
    {
      "path": "pages/growth/growth",
      "style": {
        "navigationBarTitleText": "成长记录"
      }
    },
    {
      "path": "pages/ai-report/ai-report",
      "style": {
        "navigationBarTitleText": "AI报告"
      }
    },
    {
      "path": "pages/profile/profile",
      "style": {
        "navigationBarTitleText": "我的"
      }
    },
    {
      "path": "pages/diary/create-diary",
      "style": {
        "navigationBarTitleText": "新建日记"
      }
    },
    {
      "path": "pages/diary/edit-diary",
      "style": {
        "navigationBarTitleText": "编辑日记"
      }
    },
    {
      "path": "pages/profile/baby-info",
      "style": {
        "navigationBarTitleText": "宝贝资料"
      }
    },
    {
      "path": "pages/ai-report/report-detail",
      "style": {
        "navigationBarTitleText": "报告详情"
      }
    },
    // ... 保留现有的uni-id-pages相关页面
  ]
}
```

**2. 添加tabBar配置到pages.json：**
```json
{
  "tabBar": {
    "color": "#7A7E83",
    "selectedColor": "#3cc51f",
    "borderStyle": "black",
    "backgroundColor": "#ffffff",
    "list": [
      {
        "pagePath": "pages/diary/diary",
        "iconPath": "static/tabbar/diary.png",
        "selectedIconPath": "static/tabbar/diary-active.png",
        "text": "日记"
      },
      {
        "pagePath": "pages/growth/growth",
        "iconPath": "static/tabbar/growth.png",
        "selectedIconPath": "static/tabbar/growth-active.png",
        "text": "成长"
      },
      {
        "pagePath": "pages/ai-report/ai-report",
        "iconPath": "static/tabbar/ai-report.png",
        "selectedIconPath": "static/tabbar/ai-report-active.png",
        "text": "AI报告"
      },
      {
        "pagePath": "pages/profile/profile",
        "iconPath": "static/tabbar/profile.png",
        "selectedIconPath": "static/tabbar/profile-active.png",
        "text": "我的"
      }
    ]
  }
}
```

#### 步骤2: 创建目录结构

需要创建以下目录和文件：

```
pages/
├── diary/
│   ├── diary.vue
│   ├── create-diary.vue
│   ├── edit-diary.vue
│   └── components/
│       ├── diary-list.vue
│       └── quote-input.vue
├── growth/
│   ├── growth.vue
│   └── components/
│       ├── growth-form.vue
│       └── growth-chart.vue
├── ai-report/
│   ├── ai-report.vue
│   └── report-detail.vue
├── profile/
│   ├── profile.vue
│   └── baby-info.vue
└── components/
    ├── fab-button.vue
    └── image-picker.vue

mock/
└── mock-data.js

static/
├── tabbar/
│   ├── diary.png
│   ├── diary-active.png
│   ├── growth.png
│   ├── growth-active.png
│   ├── ai-report.png
│   ├── ai-report-active.png
│   ├── profile.png
│   └── profile-active.png
└── mock/
    ├── baby-avatar.jpg
    ├── diary1-1.jpg
    └── diary1-2.jpg

common/
└── styles/
    └── common.scss
```

#### 步骤3: 创建Mock数据文件

创建 `mock/mock-data.js`：

```javascript
// 宝贝信息Mock数据
export const mockBabyInfo = {
  _id: 'baby_001',
  nickname: '小芝麻',
  gender: 'male',
  dob: '2022-03-15',
  kindergarten_date: '2024-09-01',
  hobbies: ['画画', '唱歌', '搭积木'],
  avatar: '/static/mock/baby-avatar.jpg',
  age: '2岁10个月'
}

// 日记列表Mock数据
export const mockDiaries = [
  {
    _id: 'diary_001',
    content: '今天小芝麻在幼儿园学会了新儿歌《小星星》，回家一直在唱，还要教妈妈一起唱。看到他这么开心，我们也很开心。',
    image_urls: ['/static/mock/diary1-1.jpg', '/static/mock/diary1-2.jpg'],
    create_date: '2024-01-15T10:30:00.000Z',
    source: 'manual'
  },
  {
    _id: 'diary_002', 
    content: '今天幼儿园举办了小小运动会，小芝麻参加了跑步比赛，虽然没有拿到第一名，但是他很努力，我们为他骄傲。',
    image_urls: ['/static/mock/diary2-1.jpg'],
    create_date: '2024-01-12T14:20:00.000Z',
    source: 'manual'
  }
]

// 语录Mock数据
export const mockQuotes = [
  {
    _id: 'quote_001',
    content: '妈妈，我长大了要当超人，保护你和爸爸！',
    image_url: '/static/mock/quote1.jpg',
    create_date: '2024-01-14T18:00:00.000Z'
  },
  {
    _id: 'quote_002',
    content: '为什么月亮会跟着我们走呀？是不是也想回家？',
    image_url: '',
    create_date: '2024-01-10T20:30:00.000Z'
  }
]

// 成长记录类型Mock数据
export const mockGrowthTypes = [
  { key: 'height', label: '身高', unit: 'cm', input_type: 'number', sort_order: 1 },
  { key: 'weight', label: '体重', unit: 'kg', input_type: 'number', sort_order: 2 },
  { key: 'head_circumference', label: '头围', unit: 'cm', input_type: 'number', sort_order: 3 }
]

// 成长记录Mock数据
export const mockGrowthRecords = [
  {
    _id: 'growth_001',
    records: { height: 95.5, weight: 14.2, head_circumference: 48.5 },
    record_date: '2024-01-15'
  },
  {
    _id: 'growth_002', 
    records: { height: 94.8, weight: 14.0, head_circumference: 48.2 },
    record_date: '2024-01-08'
  },
  {
    _id: 'growth_003',
    records: { height: 94.2, weight: 13.8, head_circumference: 48.0 },
    record_date: '2024-01-01'
  }
]

// AI报告Mock数据
export const mockAiReports = [
  {
    _id: 'report_001',
    title: '2024年1月成长报告',
    content: `# 小芝麻的成长亮点\n\n## 本月成长总结\n\n本月小芝麻在**社交能力**方面有显著提升，能够主动与小朋友分享玩具，表现出良好的合作精神。\n\n## 身体发育情况\n\n- **身高增长**: 本月身高增长了1.3cm，发育良好\n- **体重变化**: 体重稳定增长0.4kg，营养均衡\n\n## 语言发展\n\n小芝麻的语言表达能力有了很大进步，能够完整表达自己的想法，词汇量明显增加。\n\n## 建议\n\n1. 继续保持规律的作息时间\n2. 多进行户外活动，增强体质\n3. 鼓励创造性游戏，培养想象力`,
    report_type: 'manual',
    start_date: '2024-01-01',
    end_date: '2024-01-31',
    create_date: '2024-01-31T16:00:00.000Z'
  },
  {
    _id: 'report_002',
    title: '本周语言发展分析',
    content: `# 本周语言发展观察\n\n## 新学词汇\n\n本周小芝麻学会了15个新词汇，主要集中在动物和颜色相关的词汇。\n\n## 表达能力\n\n能够用完整的句子表达需求，语法使用基本正确。`,
    report_type: 'system',
    start_date: '2024-01-08',
    end_date: '2024-01-14',
    create_date: '2024-01-15T09:00:00.000Z'
  }
]

// 导出所有Mock数据
export default {
  mockBabyInfo,
  mockDiaries,
  mockQuotes,
  mockGrowthTypes,
  mockGrowthRecords,
  mockAiReports
}
```

#### 步骤4: 创建全局样式文件

创建 `common/styles/common.scss`：

```scss
// 全局颜色变量
$primary-color: #3cc51f;
$secondary-color: #7A7E83;
$background-color: #F8F8F8;
$card-background: #ffffff;
$border-color: #E5E5E5;
$text-primary: #333333;
$text-secondary: #666666;
$text-light: #999999;

// 全局通用样式
.container {
  padding: 20rpx;
  background-color: $background-color;
  min-height: 100vh;
}

.card {
  background-color: $card-background;
  border-radius: 12rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
}

.btn-primary {
  background-color: $primary-color;
  color: white;
  border: none;
  border-radius: 8rpx;
  padding: 20rpx 40rpx;
  font-size: 28rpx;
}

.btn-secondary {
  background-color: transparent;
  color: $secondary-color;
  border: 2rpx solid $secondary-color;
  border-radius: 8rpx;
  padding: 18rpx 38rpx;
  font-size: 28rpx;
}

.text-primary {
  color: $text-primary;
}

.text-secondary {
  color: $text-secondary;
}

.text-light {
  color: $text-light;
}

.mb-20 {
  margin-bottom: 20rpx;
}

.mt-20 {
  margin-top: 20rpx;
}

.flex {
  display: flex;
}

.flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}

.flex-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.flex-column {
  display: flex;
  flex-direction: column;
}
```

### 9.2 Phase 2: 核心页面创建

#### 步骤5: 创建日记主页 (pages/diary/diary.vue)

```vue
<template>
  <view class="diary-container">
    <!-- Tab切换区域 -->
    <view class="tab-container">
      <view 
        class="tab-item" 
        :class="{ active: currentTab === 'diary' }"
        @click="switchTab('diary')"
      >
        幼儿园日记
      </view>
      <view 
        class="tab-item" 
        :class="{ active: currentTab === 'quote' }"
        @click="switchTab('quote')"
      >
        经典语录
      </view>
    </view>

    <!-- 内容区域 -->
    <view class="content-container">
      <!-- 幼儿园日记页面 -->
      <view v-if="currentTab === 'diary'" class="diary-content">
        <diary-list :diaries="diaries" @edit="editDiary" @delete="deleteDiary" @ai-summary="aiSummary"></diary-list>
      </view>
      
      <!-- 经典语录页面 -->
      <view v-if="currentTab === 'quote'" class="quote-content">
        <quote-input @save="saveQuote"></quote-input>
        <view class="quote-list">
          <view class="quote-item card" v-for="quote in quotes" :key="quote._id">
            <view class="quote-text">{{ quote.content }}</view>
            <view class="quote-date">{{ formatDate(quote.create_date) }}</view>
            <image v-if="quote.image_url" :src="quote.image_url" class="quote-image" mode="aspectFill"></image>
          </view>
        </view>
      </view>
    </view>

    <!-- 悬浮新建按钮 -->
    <fab-button @click="createDiary" v-if="currentTab === 'diary'"></fab-button>
  </view>
</template>

<script>
import { mockDiaries, mockQuotes } from '@/mock/mock-data.js'
import DiaryList from './components/diary-list.vue'
import QuoteInput from './components/quote-input.vue'
import FabButton from '@/pages/components/fab-button.vue'

export default {
  name: 'DiaryPage',
  components: {
    DiaryList,
    QuoteInput,
    FabButton
  },
  data() {
    return {
      currentTab: 'diary',
      diaries: [],
      quotes: []
    }
  },
  onLoad() {
    this.loadData()
  },
  methods: {
    switchTab(tab) {
      this.currentTab = tab
    },
    loadData() {
      // 加载Mock数据
      this.diaries = mockDiaries
      this.quotes = mockQuotes
    },
    createDiary() {
      uni.navigateTo({
        url: '/pages/diary/create-diary'
      })
    },
    editDiary(diary) {
      uni.navigateTo({
        url: `/pages/diary/edit-diary?id=${diary._id}`
      })
    },
    deleteDiary(diary) {
      uni.showModal({
        title: '确认删除',
        content: '确定要删除这篇日记吗？',
        success: (res) => {
          if (res.confirm) {
            const index = this.diaries.findIndex(item => item._id === diary._id)
            if (index > -1) {
              this.diaries.splice(index, 1)
              uni.showToast({
                title: '删除成功',
                icon: 'success'
              })
            }
          }
        }
      })
    },
    aiSummary(diary) {
      uni.showToast({
        title: 'AI总结功能开发中',
        icon: 'none'
      })
    },
    saveQuote(quote) {
      const newQuote = {
        _id: 'quote_' + Date.now(),
        content: quote.content,
        image_url: quote.image_url || '',
        create_date: new Date().toISOString()
      }
      this.quotes.unshift(newQuote)
      uni.showToast({
        title: '保存成功',
        icon: 'success'
      })
    },
    formatDate(dateStr) {
      const date = new Date(dateStr)
      return `${date.getMonth() + 1}月${date.getDate()}日`
    }
  }
}
</script>

<style lang="scss" scoped>
@import '@/common/styles/common.scss';

.diary-container {
  background-color: $background-color;
  min-height: 100vh;
}

.tab-container {
  display: flex;
  background-color: white;
  padding: 0 40rpx;
  border-bottom: 2rpx solid $border-color;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 30rpx 0;
  font-size: 32rpx;
  color: $text-secondary;
  border-bottom: 4rpx solid transparent;
  transition: all 0.3s;
  
  &.active {
    color: $primary-color;
    border-bottom-color: $primary-color;
    font-weight: bold;
  }
}

.content-container {
  padding: 20rpx;
}

.quote-list {
  margin-top: 20rpx;
}

.quote-item {
  margin-bottom: 20rpx;
}

.quote-text {
  font-size: 30rpx;
  color: $text-primary;
  line-height: 1.6;
  margin-bottom: 10rpx;
}

.quote-date {
  font-size: 24rpx;
  color: $text-light;
  margin-bottom: 15rpx;
}

.quote-image {
  width: 200rpx;
  height: 200rpx;
  border-radius: 8rpx;
}
</style>
```

继续创建其他核心页面...

#### 步骤6-8: 创建其他核心页面

**成长记录页面** (pages/growth/growth.vue)：
- 包含动态表单组件，根据mockGrowthTypes生成输入框
- 集成ucharts图表组件显示成长曲线
- 历史记录列表支持左滑编辑/删除

**AI报告页面** (pages/ai-report/ai-report.vue)：
- 手动生成报告按钮和日期选择器
- 报告列表显示，区分手动/系统生成
- 点击跳转到报告详情页

**我的页面** (pages/profile/profile.vue)：
- 宝贝信息卡片展示头像、昵称、年龄
- 信息列表显示性别、生日、入园日期等
- 功能入口：邀请家人、关联管理、设置
- 集成现有uni-id-pages用户中心

### 9.3 关键组件实现

#### FAB悬浮按钮 (pages/components/fab-button.vue)
- 固定定位在右下角
- 绿色背景，白色加号图标
- 点击动画效果

#### 日记列表组件 (pages/diary/components/diary-list.vue)
- 使用uni-swipe-action实现左滑操作
- 卡片式布局，显示日期、摘要、缩略图

#### 语录输入组件 (pages/diary/components/quote-input.vue)
- 顶部固定输入区域
- 支持文字输入和单张图片上传

### 9.4 开发部署指导

1. **环境准备**：
   - HBuilderX 3.8.5+
   - 安装ucharts和mp-html插件

2. **开发步骤**：
   - 更新pages.json添加tabBar配置
   - 创建目录结构和Mock数据
   - 逐个实现四个主页面
   - 测试各页面跳转和交互

3. **测试验证**：
   - 在微信开发者工具中测试
   - 验证tabBar切换和页面跳转
   - 测试Mock数据显示和交互功能

## 10. 后续开发计划

### Phase 3: 后端集成 (3-5天)
- 替换Mock数据为uniCloud真实接口
- 实现图片上传云存储功能
- 集成用户认证和权限管理

### Phase 4: AI功能实现 (2-3天)
- 实现AI报告生成逻辑
- 集成mp-html组件渲染Markdown内容
- 实现日记AI总结功能

### Phase 5: 高级功能 (1-2天)
- 完善家庭成员邀请和管理
- 优化用户体验和性能
- 添加数据导出和备份功能

### 8.1 后端集成阶段
- 替换Mock数据为真实uniCloud接口
- 集成用户认证与权限管理
- 实现图片上传云存储  
- 接入AI服务API

### 8.2 高级功能扩展
- 家庭成员协作功能
- 数据导出与备份
- 个性化主题定制
- 消息推送与提醒

### 8.3 平台适配
- 微信小程序优化
- H5版本适配
- App端原生功能集成
- 多端数据同步




















































































































































































































































































































