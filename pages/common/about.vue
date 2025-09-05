<template>
  <view class="about-page">
    <view class="logo-section">
      <image src="/static/logo.png" class="logo-image" />
      <text class="app-name">芝麻日记</text>
      <text class="app-version">Version 1.0.0</text>
    </view>
    
    <view class="info-section">
      <view class="info-item">
        <text class="item-label">官方网站</text>
        <text class="item-value">sesame-diary.com</text>
      </view>
      <view class="info-item">
        <text class="item-label">服务邮箱</text>
        <text class="item-value">service@sesame-diary.com</text>
      </view>
    </view>
    
    <view class="footer">
      <text class="copyright">Copyright © 2024 Sesame Inc. All Rights Reserved.</text>
    </view>
  </view>
</template>

<script>
export default {};
</script>

<style scoped>
.about-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 100rpx;
  background-color: #f7f8fa;
  min-height: 100vh;
}

.logo-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 80rpx;
}

.logo-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: 32rpx;
  margin-bottom: 20rpx;
}

.app-name {
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
}

.app-version {
  font-size: 28rpx;
  color: #999;
  margin-top: 10rpx;
}

.info-section {
  width: 100%;
  padding: 0 40rpx;
  box-sizing: border-box;
  background-color: #fff;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}

.info-item:last-child {
  border-bottom: none;
}

.item-label {
  font-size: 30rpx;
  color: #333;
}

.item-value {
  font-size: 30rpx;
  color: #999;
}

.footer {
  position: absolute;
  bottom: 40rpx;
  text-align: center;
}

.copyright {
  font-size: 24rpx;
  color: #ccc;
}
</style>
