<template>
  <view class="profile-page">
    <!-- 背景装饰 -->
    <view class="bg-decoration">
      <view class="decoration-circle circle-1"></view>
      <view class="decoration-circle circle-2"></view>
      <view class="decoration-circle circle-3"></view>
    </view>

    <!-- 顶部导航 -->
    <view class="page-header">
      <view class="home-btn" @click="goHome">
        <uni-icons type="home" size="24" color="#fff" />
      </view>
      <text class="page-title">我的</text>
      <view class="placeholder"></view>
    </view>

    <!-- 宝贝信息卡片 -->
    <view class="baby-card">
      <view class="baby-avatar">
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
        />
      </view>
      <view class="baby-basic">
        <view class="baby-name">{{ babyInfo.nickname || '请设置宝贝昵称' }}</view>
        <view class="baby-age">{{ formatAge(babyInfo.dob) }}</view>
      </view>
      <view class="edit-btn" @click="editBabyInfo">
        <uni-icons type="compose" size="20" color="#fff" />
      </view>
    </view>

    <!-- 信息列表 -->
    <view class="info-section">
      <view class="section-title">基本信息</view>
      <view class="info-list">
        <view class="info-item" @click="editField('gender')">
          <text class="info-label">性别</text>
          <view class="info-value">
            <text class="value-text">{{ babyInfo.gender === 'male' ? '男' : babyInfo.gender === 'female' ? '女' : '未设置' }}</text>
            <uni-icons type="arrowright" size="16" color="#ccc" />
          </view>
        </view>
        
        <view class="info-item" @click="editField('dob')">
          <text class="info-label">出生日期</text>
          <view class="info-value">
            <text class="value-text">{{ formatBirthDate(babyInfo.dob) }}</text>
            <uni-icons type="arrowright" size="16" color="#ccc" />
          </view>
        </view>
        
        <view class="info-item" @click="editField('kindergarten_date')">
          <text class="info-label">入园日期</text>
          <view class="info-value">
            <text class="value-text">{{ formatKindergartenDate(babyInfo.kindergarten_date) }}</text>
            <uni-icons type="arrowright" size="16" color="#ccc" />
          </view>
        </view>
        
        <view class="info-item" @click="editField('hobbies')">
          <text class="info-label">兴趣爱好</text>
          <view class="info-value">
            <text class="value-text">{{ formatHobbies(babyInfo.hobbies) }}</text>
            <uni-icons type="arrowright" size="16" color="#ccc" />
          </view>
        </view>
      </view>
    </view>

    <!-- 功能入口 -->
    <view class="function-section">
      <view class="section-title">家庭管理</view>
      <view class="function-list">
        <view class="function-item" @click="inviteFamily">
          <view class="function-icon">
            <uni-icons type="person-add" size="24" color="#3cc51f" />
          </view>
          <text class="function-label">邀请家人</text>
          <uni-icons type="arrowright" size="16" color="#ccc" />
        </view>
        
        <view class="function-item" @click="manageFamily">
          <view class="function-icon">
            <uni-icons type="contact" size="24" color="#3cc51f" />
          </view>
          <text class="function-label">关联管理</text>
          <uni-icons type="arrowright" size="16" color="#ccc" />
        </view>
      </view>
    </view>

    <!-- 设置入口 -->
    <view class="function-section">
      <view class="section-title">设置</view>
      <view class="function-list">
        <view class="function-item" @click="goToUserInfo">
          <view class="function-icon">
            <uni-icons type="person" size="24" color="#3cc51f" />
          </view>
          <text class="function-label">个人中心</text>
          <uni-icons type="arrowright" size="16" color="#ccc" />
        </view>
        
        <view class="function-item" @click="openSettings">
          <view class="function-icon">
            <uni-icons type="gear" size="24" color="#3cc51f" />
          </view>
          <text class="function-label">设置</text>
          <uni-icons type="arrowright" size="16" color="#ccc" />
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { mockBabyInfo } from '@/mock/mock-data.js'

export default {
  name: 'ProfilePage',
  data() {
    return {
      babyInfo: {}
    }
  },
  onLoad() {
    this.loadMockData()
  },
  onShow() {
    // 从编辑页面返回时重新加载数据
    this.loadMockData()
  },
  methods: {
    goHome() {
      uni.navigateTo({
        url: '/pages/home/home'
      })
    },
    
    loadMockData() {
      this.babyInfo = { ...mockBabyInfo }
    },
    
    editBabyInfo() {
      uni.navigateTo({
        url: '/pages/profile/baby-info'
      })
    },
    
    editField(field) {
      uni.navigateTo({
        url: `/pages/profile/baby-info?field=${field}`
      })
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
    
    formatBirthDate(dob) {
      if (!dob) return '未设置'
      const date = new Date(dob)
      return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
    },
    
    formatKindergartenDate(date) {
      if (!date) return '未设置'
      const d = new Date(date)
      return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
    },
    
    formatHobbies(hobbies) {
      if (!hobbies || hobbies.length === 0) return '未设置'
      return hobbies.join('、')
    },
    
    getDefaultAvatar() {
      return this.babyInfo.gender === 'male' ? '/static/images/boy.svg' : '/static/images/girl.svg'
    },
    
    inviteFamily() {
      uni.showToast({
        title: '邀请家人功能开发中',
        icon: 'none'
      })
    },
    
    manageFamily() {
      uni.showToast({
        title: '关联管理功能开发中',
        icon: 'none'
      })
    },
    
    goToUserInfo() {
      uni.navigateTo({
        url: '/uni_modules/uni-id-pages/pages/userinfo/userinfo'
      })
    },
    
    openSettings() {
      uni.showToast({
        title: '设置功能开发中',
        icon: 'none'
      })
    }
  }
}
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
  padding: 20rpx;
}

/* 背景装饰 */
.bg-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
  z-index: 0;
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
  animation: float 6s ease-in-out infinite;
}

.circle-2 {
  width: 200rpx;
  height: 200rpx;
  top: 40%;
  left: -50rpx;
  animation: float 4s ease-in-out infinite reverse;
}

.circle-3 {
  width: 150rpx;
  height: 150rpx;
  bottom: 20%;
  right: 100rpx;
  animation: float 5s ease-in-out infinite;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0px) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(180deg);
  }
}

/* 页面头部 */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 10rpx;
  position: relative;
  z-index: 1;
  margin-bottom: 20rpx;
}

.home-btn {
  width: 80rpx;
  height: 80rpx;
  border-radius: 40rpx;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.home-btn:active {
  transform: scale(0.95);
  background: rgba(255, 255, 255, 0.3);
}

.page-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #fff;
  text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.2);
}

.placeholder {
  width: 80rpx;
}

.baby-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24rpx;
  padding: 50rpx;
  margin-bottom: 30rpx;
  display: flex;
  align-items: center;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);
  position: relative;
  overflow: hidden;
  z-index: 1;
}

.baby-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6rpx;
  background: linear-gradient(135deg, #FF6B6B, #4ECDC4, #FFB800);
}

.baby-avatar {
  margin-right: 30rpx;
  position: relative;
}

.avatar-image {
  width: 120rpx;
  height: 120rpx;
  border-radius: 60rpx;
  border: 4rpx solid #fff;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.15);
  position: relative;
  z-index: 1;
}

.avatar-placeholder {
  width: 120rpx;
  height: 120rpx;
  border-radius: 60rpx;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 4rpx solid #fff;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.15);
  position: relative;
  z-index: 1;
}

.avatar-emoji {
  font-size: 60rpx;
  line-height: 1;
}

.baby-avatar::after {
  content: '';
  position: absolute;
  top: -6rpx;
  left: -6rpx;
  right: -6rpx;
  bottom: -6rpx;
  border-radius: 50%;
  background: linear-gradient(45deg, #FF6B6B, #4ECDC4, #FFB800);
  z-index: 0;
  animation: rotate 3s linear infinite;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.baby-basic {
  flex: 1;
}

.baby-name {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
}

.baby-age {
  font-size: 28rpx;
  color: #666;
}

.edit-btn {
  padding: 10rpx;
  background: linear-gradient(135deg, #FF6B6B, #4ECDC4);
  border-radius: 50%;
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 16rpx rgba(255, 107, 107, 0.3);
  transition: all 0.3s ease;
}

.edit-btn:active {
  transform: scale(0.95);
}

.info-section,
.function-section {
  margin-bottom: 30rpx;
  position: relative;
  z-index: 1;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #fff;
  margin-bottom: 20rpx;
  padding-left: 10rpx;
  text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.2);
}

.info-list,
.function-list {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24rpx;
  overflow: hidden;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);
}

.info-item,
.function-item {
  display: flex;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1px solid #eee;
}

.info-item:last-child,
.function-item:last-child {
  border-bottom: none;
}

.info-label,
.function-label {
  font-size: 32rpx;
  color: #333;
  flex: 1;
}

.info-value {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.value-text {
  font-size: 32rpx;
  color: #666;
}

.function-icon {
  margin-right: 20rpx;
  width: 40rpx;
  height: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>