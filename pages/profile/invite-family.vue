<template>
  <view class="invite-family-page">
    <view class="card">
      <view class="illustration">
        <uni-icons type="staff-filled" size="80" color="#6f42c1"></uni-icons>
      </view>
      <view class="title">邀请家人</view>
      <view class="description">
        共同记录和分享宝贝的成长点滴，
        <br />
        让爱没有距离。
      </view>
      <button class="invite-btn" open-type="share">立即邀请</button>
    </view>
  </view>
</template>

<script>
// import { mockBabyInfo } from '@/mock/mock-data.js'

export default {
  data() {
    return {
      babyInfo: {}
    }
  },
  onLoad() {
    // this.babyInfo = { ...mockBabyInfo }
  },
  onShareAppMessage() {
    const shareTitle = `${this.babyInfo.nickname}的家人邀请您一同记录宝贝的成长`;
    const sharePath = `/pages/home/home?invite_baby_id=${this.babyInfo.id || 'mock_baby_id'}`;
    const shareImageUrl = this.babyInfo.avatar || '/static/images/default-avatar.png';

    return {
      title: shareTitle,
      path: sharePath,
      imageUrl: shareImageUrl
    };
  }
}
</script>

<style scoped>
.invite-family-page {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f7f8fa;
  padding: 40rpx;
  box-sizing: border-box;
}

.card {
  width: 100%;
  background-color: #fff;
  border-radius: 24rpx;
  padding: 60rpx 40rpx;
  box-shadow: 0 8rpx 20rpx rgba(0, 0, 0, 0.05);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.illustration {
  margin-bottom: 30rpx;
}

.title {
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.description {
  font-size: 28rpx;
  color: #999;
  line-height: 1.6;
  margin-bottom: 60rpx;
}

.invite-btn {
  width: 100%;
  height: 90rpx;
  line-height: 90rpx;
  border-radius: 45rpx;
  background: #6f42c1;
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s;
}

.invite-btn:active {
  background-color: #59369a;
}
</style>
