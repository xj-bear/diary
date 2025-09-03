# 静态资源目录说明

## 目录结构

```
static/
├── tabbar/                 # Tab Bar 图标
│   ├── diary.png          # 日记图标（未选中）
│   ├── diary-active.png   # 日记图标（选中）
│   ├── growth.png         # 成长图标（未选中）
│   ├── growth-active.png  # 成长图标（选中）
│   ├── ai-report.png      # AI报告图标（未选中）
│   ├── ai-report-active.png # AI报告图标（选中）
│   ├── profile.png        # 我的图标（未选中）
│   └── profile-active.png # 我的图标（选中）
├── images/                 # 通用图片
│   ├── default-avatar.png # 默认头像
│   ├── baby-avatar.jpg    # 宝贝头像示例
│   ├── user-avatar.jpg    # 用户头像示例
│   ├── empty-diary.png    # 空状态-日记
│   ├── empty-quote.png    # 空状态-语录
│   ├── empty-chart.png    # 空状态-图表
│   ├── empty-report.png   # 空状态-报告
│   ├── error-report.png   # 错误状态-报告
│   └── share-report.png   # 分享报告图片
└── mock/                   # Mock数据图片
    ├── diary1-1.jpg       # 日记图片示例
    ├── diary1-2.jpg
    ├── diary2-1.jpg
    ├── diary3-1.jpg
    ├── diary3-2.jpg
    ├── diary3-3.jpg
    ├── quote1.jpg         # 语录图片示例
    └── quote3.jpg
```

## 图标规格

### Tab Bar 图标
- 尺寸：81px x 81px (推荐)
- 格式：PNG
- 背景：透明
- 颜色：未选中状态使用灰色，选中状态使用主题色 #3cc51f

### 通用图片
- 空状态图片：200px x 200px
- 头像图片：正方形，建议 200px x 200px 或更高
- 示例图片：根据实际需要调整

## 使用说明

1. 请将对应的图标文件放置到指定目录
2. 如果暂时没有图标，可以使用 uni-icons 组件替代
3. Mock 图片用于开发阶段展示，后续将替换为真实上传的图片