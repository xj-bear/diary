<template>
  <view class="homepage">
    <!-- 顶部装饰区域 -->
    <view class="header-decoration">
      <view class="decoration-circle circle-1"></view>
      <view class="decoration-circle circle-2"></view>
      <view class="decoration-circle circle-3"></view>
    </view>

    <!-- 欢迎区域 -->
    <view class="welcome-section">
      <view class="welcome-avatar">
        <view class="avatar-placeholder" v-if="!babyInfo.avatar">
          <image 
            :src="getDefaultAvatar()"
            class="avatar-emoji"
            mode="aspectFill"
          />
        </view>
        <image 
          v-else
          :src="babyInfo.avatar"
          class="avatar-image"
          mode="aspectFill"
          lazy-load
        />
        <view class="avatar-border"></view>
      </view>
      
      <view class="welcome-text">
        <text class="greeting">{{ getGreeting() }}</text>
        <text class="baby-name">{{ babyInfo.nickname || '小宝贝' }}</text>
        <text class="baby-age">{{ formatAge(babyInfo.dob) }}</text>
      </view>
    </view>

    <!-- 快捷功能卡片 -->
    <view class="quick-actions">
      <view class="section-title">
        <uni-icons type="star-filled" size="20" color="#FFB800" />
        <text>今天想做什么</text>
      </view>
      
      <view class="action-grid">
        <view 
          v-for="action in quickActions"
          :key="action.id"
          class="action-card"
          :class="`action-${action.id}`"
          @click="navigateToAction(action)"
        >
          <view class="action-icon">
            <uni-icons :type="action.icon" size="32" color="#fff" />
          </view>
          <text class="action-title">{{ action.title }}</text>
          <text class="action-subtitle">{{ action.subtitle }}</text>
          <view class="action-decoration">
            <view class="decoration-dot"></view>
            <view class="decoration-dot"></view>
            <view class="decoration-dot"></view>
          </view>
        </view>
      </view>
    </view>

    <!-- 今日统计 -->
    <view class="today-stats">
      <view class="section-title">
        <uni-icons type="calendar" size="20" color="#FF6B6B" />
        <text>今日记录</text>
      </view>
      
      <view class="stats-cards">
        <view class="stat-card" @click="navigateToStat('diaries')">
          <view class="stat-number">{{ todayStats.diaries }}</view>
          <text class="stat-label">篇日记</text>
          <view class="stat-icon">📝</view>
        </view>
        
        <view class="stat-card" @click="navigateToStat('quotes')">
          <view class="stat-number">{{ todayStats.quotes }}</view>
          <text class="stat-label">条语录</text>
          <view class="stat-icon">💬</view>
        </view>
        
        <view class="stat-card" @click="navigateToStat('growth')">
          <view class="stat-number">{{ todayStats.growth }}</view>
          <text class="stat-label">次记录</text>
          <view class="stat-icon">📊</view>
        </view>
      </view>
    </view>

    <!-- 最近动态 -->
    <view class="recent-activities">
      <view class="section-title">
        <uni-icons type="clock" size="20" color="#4ECDC4" />
        <text>最近动态</text>
      </view>
      
      <view class="activity-list">
        <view 
          v-for="activity in recentActivities"
          :key="activity.id"
          class="activity-item"
          @click="viewActivity(activity)"
        >
          <view class="activity-avatar">
            <text class="activity-emoji">{{ activity.emoji }}</text>
          </view>
          <view class="activity-content">
            <text class="activity-title">{{ activity.title }}</text>
            <text class="activity-time">{{ formatTime(activity.time) }}</text>
          </view>
          <view class="activity-arrow">
            <uni-icons type="arrowright" size="16" color="#ccc" />
          </view>
        </view>
      </view>
    </view>

    <!-- 进入主应用按钮 -->
    <view class="enter-app">
      <button class="enter-button" @click="enterMainApp">
        <text class="enter-text">开始记录成长点滴</text>
        <uni-icons type="arrowright" size="20" color="#fff" />
      </button>
    </view>

    <!-- 底部装饰 -->
    <view class="footer-decoration">
      <view class="decoration-wave"></view>
    </view>
  </view>
</template>

<script>
import { mockBabyInfo, mockDiaries, mockQuotes } from '@/mock/mock-data.js'

export default {
  name: 'Homepage',
  data() {
    return {
      babyInfo: {},
      quickActions: [
        {
          id: 'diary',
          title: '写日记',
          subtitle: '记录美好时光',
          icon: 'compose',
          path: '/pages/diary/create-diary'
        },
        {
          id: 'quote',
          title: '记语录',
          subtitle: '童言稚语',
          icon: 'chat',
          path: '/pages/diary/diary?tab=quote'
        },
        {
          id: 'growth',
          title: '成长记录',
          subtitle: '身高体重',
          icon: 'trending-up',
          path: '/pages/growth/growth'
        },
        {
          id: 'report',
          title: 'AI报告',
          subtitle: '智能分析',
          icon: 'staff',
          path: '/pages/ai-report/ai-report'
        }
      ],
      todayStats: {
        diaries: 2,
        quotes: 1,
        growth: 0
      },
      recentActivities: [
        {
          id: 1,
          title: '今天学会了新儿歌《小星星》',
          time: '2024-01-15T10:30:00.000Z',
          emoji: '🎵',
          type: 'diary'
        },
        {
          id: 2,
          title: '"妈妈，我长大了要当太阳"',
          time: '2024-01-15T18:30:00.000Z',
          emoji: '☀️',
          type: 'quote'
        },
        {
          id: 3,
          title: '身高测量：95.5cm',
          time: '2024-01-15T09:00:00.000Z',
          emoji: '📏',
          type: 'growth'
        }
      ]
    }
  },
  onLoad() {
    // 监听全局错误
    const originalConsoleError = console.error;
    console.error = function(...args) {
      if (args[0] && args[0].toString().includes('switchTab')) {
        console.log('=== switchTab Error Caught ===');
        console.log('Error details:', args);
        console.trace('Error stack trace:');
      }
      originalConsoleError.apply(console, args);
    };
    
    this.loadData();
  },
  methods: {
    loadData() {
      this.babyInfo = { ...mockBabyInfo }
      this.calculateTodayStats()
    },
    
    calculateTodayStats() {
      const today = new Date().toDateString()
      // 这里可以根据实际数据计算今日统计
      // 暂时使用模拟数据
    },
    
    getGreeting() {
      const hour = new Date().getHours()
      if (hour < 6) return '夜深了'
      if (hour < 9) return '早上好'
      if (hour < 12) return '上午好'
      if (hour < 14) return '中午好'
      if (hour < 18) return '下午好'
      if (hour < 22) return '晚上好'
      return '夜深了'
    },
    
    formatAge(dob) {
      if (!dob) return '请设置出生日期'
      
      const birthDate = new Date(dob)
      const now = new Date()
      
      let years = now.getFullYear() - birthDate.getFullYear()
      let months = now.getMonth() - birthDate.getMonth()
      
      if (months < 0) {
        years -= 1
        months += 12
      }
      
      if (years > 0) {
        return `${years}岁${months > 0 ? months + '个月' : ''}`
      } else {
        return `${months}个月`
      }
    },
    
    formatTime(timeStr) {
      const time = new Date(timeStr)
      const now = new Date()
      const diff = now - time
      
      if (diff < 60000) return '刚刚'
      if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
      if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
      return `${Math.floor(diff / 86400000)}天前`
    },
    
    getDefaultAvatar() {
      return this.babyInfo.gender === 'male' ? '/static/images/boy.svg' : '/static/images/girl.svg'
    },
    
    navigateToAction(action) {
      if (!action || !action.path) {
        console.error('Invalid action:', action);
        return;
      }
      
      // 直接根据路径决定使用哪种跳转方式
      const path = action.path;
      
      // Tab Bar页面列表（根据pages.json中的配置）
      const tabBarPaths = [
        '/pages/diary/diary',
        '/pages/growth/growth', 
        '/pages/ai-report/ai-report',
        '/pages/profile/profile'
      ];
      
      // 去除查询参数
      const basePath = path.split('?')[0];
      
      if (tabBarPaths.includes(basePath)) {
        // 如果有查询参数，先跳转到tab页面，然后通过事件传递参数
        if (path.includes('?')) {
          const params = new URLSearchParams(path.split('?')[1]);
          const tab = params.get('tab');
          if (tab) {
            // 先设置tab参数
            uni.setStorageSync('diary_active_tab', tab);
            // 然后跳转到tab页面
            uni.switchTab({
              url: basePath
            });
          } else {
            // 没有tab参数，直接跳转
            uni.switchTab({
              url: basePath
            });
          }
        } else {
          // Tab Bar页面使用 switchTab
          uni.switchTab({
            url: path
          });
        }
      } else {
        // 普通页面使用 navigateTo
        uni.navigateTo({
          url: path
        });
      }
    },
    
    viewActivity(activity) {
      // 根据活动类型跳转到对应页面
      switch (activity.type) {
        case 'diary':
          uni.switchTab({ url: '/pages/diary/diary' })
          break
        case 'quote':
          uni.switchTab({ url: '/pages/diary/diary' })
          break
        case 'growth':
          uni.switchTab({ url: '/pages/growth/growth' })
          break
      }
    },
    
    navigateToStat(type) {
      if (type === 'diaries' || type === 'quotes') {
        uni.switchTab({
          url: '/pages/diary/diary'
        })
      } else if (type === 'growth') {
        uni.switchTab({
          url: '/pages/growth/growth'
        })
      }
    },
    
    enterMainApp() {
      uni.switchTab({
        url: '/pages/diary/diary'
      })
    }
  }
}
</script>

<style scoped>
.homepage {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
}

/* 顶部装饰 */
.header-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 200rpx;
  overflow: hidden;
}

.decoration-circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
}

.circle-1 {
  width: 300rpx;
  height: 300rpx;
  top: -150rpx;
  right: -100rpx;
  animation: float 12s ease-in-out infinite;
}

.circle-2 {
  width: 200rpx;
  height: 200rpx;
  top: -50rpx;
  left: -50rpx;
  animation: float 16s ease-in-out infinite reverse;
}

.circle-3 {
  width: 150rpx;
  height: 150rpx;
  top: 50rpx;
  right: 100rpx;
  animation: float 14s ease-in-out infinite;
}

/* 欢迎区域 */
.welcome-section {
  padding: 100rpx 40rpx 60rpx;
  text-align: center;
  position: relative;
  z-index: 1;
}

.welcome-avatar {
  position: relative;
  display: inline-block;
  margin-bottom: 30rpx;
}

.avatar-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: 80rpx;
}

.avatar-placeholder {
  width: 160rpx;
  height: 160rpx;
  border-radius: 80rpx;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-emoji {
  font-size: 80rpx;
  line-height: 1;
}

.avatar-border {
  position: absolute;
  top: -6rpx;
  left: -6rpx;
  right: -6rpx;
  bottom: -6rpx;
  border-radius: 50%;
  background: linear-gradient(45deg, #FFB800, #FF6B6B, #4ECDC4);
  z-index: -1;
  animation: rotate 3s linear infinite;
}

.welcome-text {
  color: #fff;
}

.greeting {
  display: block;
  font-size: 32rpx;
  margin-bottom: 10rpx;
  opacity: 0.9;
}

.baby-name {
  display: block;
  font-size: 48rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
}

.baby-age {
  display: block;
  font-size: 28rpx;
  opacity: 0.8;
}

/* 快捷功能卡片 */
.quick-actions {
  padding: 0 30rpx 40rpx;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 10rpx;
  margin-bottom: 30rpx;
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
}

.action-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20rpx;
}

.action-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24rpx;
  padding: 40rpx 30rpx;
  position: relative;
  overflow: hidden;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.action-card:active {
  transform: scale(0.98);
}

.action-diary {
  background: linear-gradient(135deg, #FF6B6B, #FF8E53);
}

.action-quote {
  background: linear-gradient(135deg, #4ECDC4, #44A08D);
}

.action-growth {
  background: linear-gradient(135deg, #FFB800, #FFD93D);
}

.action-report {
  background: linear-gradient(135deg, #6C5CE7, #A29BFE);
}

.action-icon {
  width: 64rpx;
  height: 64rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20rpx;
}

.action-title {
  display: block;
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 8rpx;
}

.action-subtitle {
  display: block;
  color: rgba(255, 255, 255, 0.8);
  font-size: 24rpx;
}

.action-decoration {
  position: absolute;
  top: 20rpx;
  right: 20rpx;
  display: flex;
  gap: 8rpx;
}

.decoration-dot {
  width: 8rpx;
  height: 8rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
}

/* 今日统计 */
.today-stats {
  padding: 0 30rpx 40rpx;
}

.stats-cards {
  display: flex;
  gap: 20rpx;
}

.stat-card {
  flex: 1;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20rpx;
  padding: 30rpx 20rpx;
  text-align: center;
  position: relative;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
}

.stat-number {
  font-size: 48rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 8rpx;
}

.stat-label {
  font-size: 24rpx;
  color: #666;
}

.stat-icon {
  position: absolute;
  top: 20rpx;
  right: 20rpx;
  font-size: 32rpx;
  opacity: 0.6;
}

/* 最近动态 */
.recent-activities {
  padding: 0 30rpx 40rpx;
}

.activity-list {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
}

.activity-item {
  display: flex;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1px solid #f0f0f0;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-avatar {
  width: 80rpx;
  height: 80rpx;
  background: linear-gradient(135deg, #FFB800, #FF6B6B);
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
}

.activity-emoji {
  font-size: 32rpx;
}

.activity-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.activity-title {
  font-size: 28rpx;
  color: #333;
  line-height: 1.4;
}

.activity-time {
  font-size: 24rpx;
  color: #999;
}

/* 进入主应用按钮 */
.enter-app {
  padding: 0 30rpx 60rpx;
}

.enter-button {
  width: 100%;
  height: 96rpx;
  background: linear-gradient(135deg, #FF6B6B, #4ECDC4);
  border: none;
  border-radius: 48rpx;
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15rpx;
  box-shadow: 0 12rpx 40rpx rgba(255, 107, 107, 0.3);
  transition: all 0.3s ease;
}

.enter-button:active {
  transform: translateY(2rpx);
  box-shadow: 0 8rpx 32rpx rgba(255, 107, 107, 0.3);
}

/* 底部装饰 */
.footer-decoration {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 100rpx;
}

.decoration-wave {
  width: 100%;
  height: 100%;
  background: linear-gradient(45deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05));
  border-radius: 50% 50% 0 0 / 100% 100% 0 0;
}

/* 动画效果 */
@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 响应式设计 */
@media screen and (max-width: 750rpx) {
  .action-grid {
    grid-template-columns: 1fr;
  }
  
  .stats-cards {
    flex-direction: column;
  }
}
</style>