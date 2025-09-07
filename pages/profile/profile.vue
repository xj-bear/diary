<template>
  <view class="profile-page">
    <!-- 页面头部 -->
    <view class="header-container">
      <view class="status_bar"></view>
      <view class="nav-bar">
        <text class="nav-title">我的</text>
        <view class="nav-actions">
          <uni-icons type="more-filled" size="24" color="#fff"></uni-icons>
        </view>
      </view>
    </view>

    <view class="content-area">
      <!-- 宝贝信息卡片 -->
      <view class="baby-card" @click="editBabyInfo">
        <view class="baby-avatar">
          <image 
            :src="babyInfo.avatar || getDefaultAvatar()"
            class="avatar-image"
            mode="aspectFill"
            lazy-load
          />
          <view class="avatar-edit-badge">
            <uni-icons type="compose" size="12" color="#fff" />
          </view>
        </view>
        <view class="baby-basic">
          <view class="baby-name">{{ babyInfo.nickname || '请设置宝贝昵称' }}</view>
          <view class="baby-age">{{ formatAge(babyInfo.dob) }}</view>
        </view>
      </view>

      <!-- 信息列表 -->
      <view class="info-section">
        <view class="section-title">基本信息</view>
        <view class="info-list">
            <view class="info-item" @click="editField('gender')">
              <text class="info-label">性别</text>
              <view class="info-value">
                <text class="value-text">{{ babyInfo.gender === 1 ? '男' : babyInfo.gender === 2 ? '女' : '未设置' }}</text>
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
            <view class="function-icon-wrapper bg-green">
              <uni-icons type="staff" size="22" color="#18b566" />
            </view>
            <text class="function-label">邀请家人</text>
            <uni-icons type="arrowright" size="16" color="#ccc" />
          </view>
          
          <view class="function-item" @click="manageFamily">
            <view class="function-icon-wrapper bg-blue">
              <uni-icons type="shield" size="22" color="#2979ff" />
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
            <view class="function-icon-wrapper bg-purple">
              <uni-icons type="person" size="22" color="#9a5ee2" />
            </view>
            <text class="function-label">个人中心</text>
            <uni-icons type="arrowright" size="16" color="#ccc" />
          </view>
          
          <view class="function-item" @click="openSettings">
            <view class="function-icon-wrapper bg-grey">
              <uni-icons type="gear" size="22" color="#8799a3" />
            </view>
            <text class="function-label">设置</text>
            <uni-icons type="arrowright" size="16" color="#ccc" />
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { babyAPI } from '@/apis/baby.js'
import authMixin from '@/common/mixins/uni-auth-mixin.js'

export default {
  name: 'ProfilePage',
  mixins: [authMixin],
  data() {
    return {
      babyInfo: {}
    }
  },
  onLoad() {
    // 加载数据将在认证成功后执行
  },
  onShow() {
    // 页面显示时刷新数据（在认证成功后）
    if (this.isUserAuthenticated()) {
      this.loadBabyData()
    }
  },
  methods: {
    // 认证成功回调
    async onAuthSuccess() {
      console.log('✅ 个人资料页面认证成功，加载数据')
      await this.loadBabyData()
    },
    // 加载宝贝信息
    async loadBabyData() {
      try {
        // 使用统一认证系统，不需要手动检查登录状态
        if (!this.isUserAuthenticated()) {
          console.log('⚠️ 用户未认证，跳过加载数据')
          return
        }
        
        // 获取宝贝列表
        const result = await babyAPI.getBabies()
        if (result.success && result.data.list && result.data.list.length > 0) {
          this.babyInfo = result.data.list[0]
          // 缓存宝贝ID
          uni.setStorageSync('current_baby_id', this.babyInfo._id)
        } else {
          // 没有宝贝信息，初始化为空
          this.babyInfo = {}
        }
      } catch (error) {
        console.error('加载宝贝信息失败:', error)
        // 认证错误已由API层处理，这里只处理其他错误
        if (!error.message || !error.message.includes('用户未登录')) {
          uni.showToast({
            title: '加载宝贝信息失败',
            icon: 'none'
          })
        }
      }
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
      uni.navigateTo({
        url: '/pages/profile/invite-family'
      })
    },
    
    manageFamily() {
      uni.navigateTo({
        url: '/pages/profile/family-management'
      })
    },
    
    goToUserInfo() {
      uni.navigateTo({
        url: '/uni_modules/uni-id-pages/pages/userinfo/userinfo'
      })
    },
    
    openSettings() {
      uni.navigateTo({
        url: '/pages/profile/settings'
      })
    }
  }
}
</script>

<style scoped>
.profile-page {
  background-color: #f7f8fa;
  min-height: 100vh;
}

.header-container {
  background: #6f42c1;
  padding-bottom: 100rpx;
  color: #fff;
}

.status_bar {
  height: var(--status-bar-height);
  width: 100%;
}

.nav-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 30rpx;
  height: 90rpx;
}

.nav-title {
  font-size: 36rpx;
  font-weight: bold;
}

.nav-actions {
  width: 60rpx;
  display: flex;
  justify-content: flex-end;
}

.content-area {
  padding: 0 30rpx;
}

.baby-card {
  background-color: #fff;
  border-radius: 24rpx;
  padding: 40rpx;
  display: flex;
  align-items: center;
  margin-top: -80rpx;
  box-shadow: 0 8rpx 20rpx rgba(0, 0, 0, 0.05);
  position: relative;
  z-index: 1;
}

.baby-avatar {
  position: relative;
  margin-right: 30rpx;
}

.avatar-image {
  width: 120rpx;
  height: 120rpx;
  border-radius: 60rpx;
  border: 4rpx solid #fff;
}

.avatar-edit-badge {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 40rpx;
  height: 40rpx;
  background-color: #6f42c1;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2rpx solid #fff;
}

.baby-basic {
  flex: 1;
}

.baby-name {
  font-size: 38rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
}

.baby-age {
  font-size: 28rpx;
  color: #999;
}

.info-section,
.function-section {
  margin-top: 40rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
  padding-left: 10rpx;
}

.info-list,
.function-list {
  background-color: #fff;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.03);
}

.info-item,
.function-item {
  display: flex;
  align-items: center;
  padding: 32rpx 30rpx;
  border-bottom: 1rpx solid #f5f5f5;
}

.info-item:last-child,
.function-item:last-child {
  border-bottom: none;
}

.info-label,
.function-label {
  font-size: 30rpx;
  color: #333;
  flex: 1;
}

.info-value {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.value-text {
  font-size: 30rpx;
  color: #999;
}

.function-icon-wrapper {
  margin-right: 24rpx;
  width: 64rpx;
  height: 64rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bg-green {
  background-color: #e8f7f2;
}
.bg-blue {
  background-color: #eef5ff;
}
.bg-purple {
  background-color: #f7f1ff;
}
.bg-grey {
  background-color: #f3f5f7;
}
</style>