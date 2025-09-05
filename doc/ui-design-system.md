# UI设计系统规范

## 概述
本文档定义了芝麻日记应用的统一UI设计系统，确保所有页面和组件具有一致的视觉风格和用户体验。

## 色彩方案

### 主色调
- **背景渐变**: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`
- **卡片背景**: `rgba(255, 255, 255, 0.95)`
- **边框**: `rgba(255, 255, 255, 0.2)`

### 功能色彩
- **日记功能**: `linear-gradient(135deg, #FF6B6B, #4ECDC4)`
- **语录功能**: `linear-gradient(135deg, #4ECDC4, #44A08D)`
- **成长记录**: `linear-gradient(135deg, #FFB800, #FFD93D)`
- **AI报告**: `linear-gradient(135deg, #6C5CE7, #A29BFE)`

### 装饰色彩
- **顶部装饰条**: 根据功能模块使用对应的功能色彩
- **背景装饰圆圈**: `rgba(255, 255, 255, 0.1)`

## 视觉元素

### 圆角规范
- **大卡片**: `24rpx`
- **小元素**: `16rpx` - `20rpx`
- **按钮**: `20rpx` - `24rpx`

### 阴影规范
- **卡片阴影**: `0 12rpx 40rpx rgba(0, 0, 0, 0.08)`
- **按钮阴影**: `0 8rpx 24rpx rgba(color, 0.3)`
- **激活状态**: `0 6rpx 20rpx rgba(color, 0.3)`

### 间距规范
- **页面内边距**: `20rpx`
- **卡片内边距**: `32rpx` - `40rpx`
- **元素间距**: `16rpx` - `30rpx`

## 组件规范

### 卡片组件
```scss
.card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 12rpx 40rpx rgba(0, 0, 0, 0.08);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  position: relative;
  overflow: hidden;
}

.card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6rpx;
  background: [功能色彩渐变];
}
```

### 按钮组件
```scss
.btn {
  border-radius: 20rpx;
  font-size: 32rpx;
  font-weight: bold;
  transition: all 0.3s ease;
  box-shadow: 0 8rpx 24rpx rgba(color, 0.3);
}

.btn:active {
  transform: translateY(2rpx);
  box-shadow: 0 6rpx 20rpx rgba(color, 0.3);
}
```

### 列表项组件
```scss
.list-item {
  background: rgba(255, 255, 255, 0.5);
  border-radius: 16rpx;
  padding: 32rpx;
  margin-bottom: 16rpx;
  border: 1px solid rgba(108, 92, 231, 0.1);
  transition: all 0.3s ease;
}

.list-item:active {
  background: rgba(108, 92, 231, 0.05);
  transform: translateY(-2rpx);
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.1);
}
```

## 动画规范

### 背景装饰动画
```scss
@keyframes float {
  0%, 100% {
    transform: translateY(0px) rotate(0deg);
  }
  50% {
    transform: translateY(-8px) rotate(180deg);
  }
}

.decoration-circle {
  animation: float 12s-16s ease-in-out infinite;
}
```

### 交互动画
- **按钮点击**: `transform: translateY(2rpx)`
- **卡片悬停**: `transform: translateY(-2rpx)`
- **过渡时间**: `0.3s ease`

## 布局规范

### 页面结构
1. **背景装饰层**: 浮动圆圈动画
2. **内容层**: 半透明白色卡片
3. **交互层**: 按钮和可点击元素

### 响应式设计
- 使用 `rpx` 单位确保多端适配
- 卡片间距根据屏幕大小调整
- 按钮大小保持一致的触摸体验

## 字体规范

### 字体大小
- **标题**: `36rpx - 48rpx`
- **正文**: `32rpx`
- **辅助文字**: `28rpx`
- **小字**: `24rpx`

### 字体权重
- **标题**: `bold`
- **按钮**: `bold`
- **正文**: `normal` 或 `500`

## 图标规范

### 图标大小
- **大图标**: `32rpx`
- **中图标**: `24rpx`
- **小图标**: `16rpx - 20rpx`

### 图标颜色
- **主要图标**: 对应功能色彩
- **辅助图标**: `#666` 或 `#999`

## 状态规范

### 激活状态
- 颜色加深
- 阴影增强
- 轻微位移效果

### 禁用状态
- 颜色变灰 `#ccc`
- 移除阴影
- 移除交互效果

### 加载状态
- 使用 `uni-load-more` 组件
- 保持一致的加载动画

## 实施指南

### 开发原则
1. **一致性**: 所有页面使用相同的设计语言
2. **可访问性**: 确保足够的对比度和触摸目标大小
3. **性能**: 合理使用动画和阴影效果
4. **维护性**: 使用CSS变量和混入提高代码复用

### 代码组织
- 将通用样式提取到 `common/styles/` 目录
- 使用SCSS变量管理颜色和尺寸
- 组件样式使用 `scoped` 避免污染

### 测试要点
- 在不同设备上测试视觉效果
- 验证动画性能
- 检查触摸交互的响应性
- 确保文字的可读性

## 更新日志

### v1.0.0 (2024-01-15)
- 建立基础设计系统
- 统一所有页面的视觉风格
- 优化交互动画和阴影效果
- 完善响应式布局规范
