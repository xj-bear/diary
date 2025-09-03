<template>
  <view class="custom-tabbar">
    <!-- 渐变背景 -->
    <view class="tabbar-background"></view>
    
    <!-- Tab项目 -->
    <view class="tabbar-content">
      <view 
        v-for="(item, index) in tabList"
        :key="item.pagePath"
        class="tab-item"
        :class="{ active: currentIndex === index }"
        @click="switchTab(item, index)"
      >
        <!-- 图标区域 -->
        <view class="tab-icon">
          <uni-icons 
            :type="item.icon" 
            :size="getCurrentIconSize(index)"
            :color="getCurrentIconColor(index)"
          />
          <!-- 活跃状态的装饰圆圈 -->
          <view v-if="currentIndex === index" class="active-circle"></view>
        </view>
        
        <!-- 文字标签 -->
        <text class="tab-text" :class="{ active: currentIndex === index }">
          {{ item.text }}
        </text>
        
        <!-- 选中状态的背景装饰 -->
        <view v-if="currentIndex === index" class="active-bg"></view>
      </view>
    </view>
    
    <!-- 底部装饰线 -->
    <view class="bottom-decoration"></view>
  </view>
</template>

<script>
export default {
  name: 'CustomTabbar',
  props: {
    current: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      currentIndex: 0,
      tabList: [
        {
          pagePath: '/pages/diary/diary',
          text: '日记',
          icon: 'compose',
          color: '#FF6B6B'
        },
        {
          pagePath: '/pages/growth/growth',
          text: '成长',
          icon: 'trending-up',
          color: '#4ECDC4'
        },
        {
          pagePath: '/pages/ai-report/ai-report',
          text: 'AI报告',
          icon: 'staff',
          color: '#6C5CE7'
        },
        {
          pagePath: '/pages/profile/profile',
          text: '我的',
          icon: 'person',
          color: '#FFB800'
        }
      ]
    }
  },
  watch: {
    current: {
      handler(newVal) {
        this.currentIndex = newVal
      },
      immediate: true
    }
  },
  methods: {
    switchTab(item, index) {
      if (this.currentIndex === index) return
      
      this.currentIndex = index
      this.$emit('change', index)
      
      // 添加触感反馈
      uni.vibrateShort()
      
      // 切换页面
      uni.switchTab({
        url: item.pagePath
      })
    },
    
    getCurrentIconSize(index) {
      return this.currentIndex === index ? 28 : 24
    },
    
    getCurrentIconColor(index) {
      if (this.currentIndex === index) {
        return this.tabList[index].color
      }
      return '#8E8E93'
    }
  }
}
</script>

<style scoped>
.custom-tabbar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 100rpx;
  z-index: 1000;
  /* #ifdef MP-WEIXIN */
  padding-bottom: env(safe-area-inset-bottom);
  /* #endif */
}

.tabbar-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, 
    rgba(255, 255, 255, 0.95) 0%, 
    rgba(248, 250, 255, 0.95) 50%, 
    rgba(255, 255, 255, 0.95) 100%);
  backdrop-filter: blur(20px);
  border-top: 1px solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.1);
}

.tabbar-content {
  position: relative;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 0 20rpx;
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10rpx;
  position: relative;
  transition: all 0.3s ease;
}

.tab-item.active {
  transform: translateY(-4rpx);
}

.tab-icon {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
  margin-bottom: 8rpx;
  transition: all 0.3s ease;
}

.active-circle {
  position: absolute;
  top: -6rpx;
  left: -6rpx;
  right: -6rpx;
  bottom: -6rpx;
  border-radius: 50%;
  background: linear-gradient(45deg, 
    var(--tab-color, #FF6B6B) 0%, 
    rgba(255, 255, 255, 0.3) 50%, 
    var(--tab-color, #FF6B6B) 100%);
  opacity: 0.3;
  animation: pulse 2s ease-in-out infinite;
  z-index: -1;
}

.tab-text {
  font-size: 22rpx;
  color: #8E8E93;
  transition: all 0.3s ease;
  font-weight: 500;
}

.tab-text.active {
  color: var(--tab-color, #FF6B6B);
  font-weight: bold;
  transform: scale(1.05);
}

.active-bg {
  position: absolute;
  top: 8rpx;
  left: 8rpx;
  right: 8rpx;
  bottom: 8rpx;
  background: linear-gradient(135deg, 
    var(--tab-color, #FF6B6B), 
    rgba(255, 255, 255, 0.2));
  border-radius: 20rpx;
  opacity: 0.1;
  z-index: -2;
  animation: activeGlow 1.5s ease-in-out infinite alternate;
}

.bottom-decoration {
  position: absolute;
  bottom: 0;
  left: 20%;
  right: 20%;
  height: 6rpx;
  background: linear-gradient(90deg, 
    transparent 0%, 
    #FF6B6B 25%, 
    #4ECDC4 50%, 
    #6C5CE7 75%, 
    transparent 100%);
  border-radius: 3rpx;
  opacity: 0.6;
}

/* 设置每个Tab的主题色 */
.tab-item:nth-child(1) {
  --tab-color: #FF6B6B;
}

.tab-item:nth-child(2) {
  --tab-color: #4ECDC4;
}

.tab-item:nth-child(3) {
  --tab-color: #6C5CE7;
}

.tab-item:nth-child(4) {
  --tab-color: #FFB800;
}

/* 动画效果 */
@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 0.3;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.5;
  }
}

@keyframes activeGlow {
  0% {
    opacity: 0.1;
    transform: scale(1);
  }
  100% {
    opacity: 0.2;
    transform: scale(1.02);
  }
}

/* 触摸反馈 */
.tab-item:active {
  transform: translateY(-2rpx) scale(0.98);
}

/* 适配深色模式 */
@media (prefers-color-scheme: dark) {
  .tabbar-background {
    background: linear-gradient(135deg, 
      rgba(28, 28, 30, 0.95) 0%, 
      rgba(44, 44, 46, 0.95) 50%, 
      rgba(28, 28, 30, 0.95) 100%);
    border-top: 1px solid rgba(84, 84, 88, 0.6);
  }
}
</style>