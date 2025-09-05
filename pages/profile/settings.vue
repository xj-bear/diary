<template>
  <view class="settings-page">
    <view class="setting-group">
      <view class="setting-item" @click="navigateTo('/uni_modules/uni-id-pages/pages/userinfo/userinfo')">
        <text class="item-label">个人资料</text>
        <uni-icons type="arrowright" size="16" color="#ccc" />
      </view>
      <view class="setting-item" @click="navigateTo('/uni_modules/uni-id-pages/pages/userinfo/change_pwd/change_pwd')">
        <text class="item-label">修改密码</text>
        <uni-icons type="arrowright" size="16" color="#ccc" />
      </view>
    </view>
    
    <view class="setting-group">
      <view class="setting-item" @click="showToast('当前已是最新版本')">
        <text class="item-label">检查更新</text>
        <text class="item-value">v1.0.0</text>
      </view>
      <view class="setting-item" @click="navigateTo('/pages/common/about')">
        <text class="item-label">关于我们</text>
        <uni-icons type="arrowright" size="16" color="#ccc" />
      </view>
    </view>

    <view class="setting-group">
      <view class="setting-item red-text" @click="logout">
        <text class="item-label">退出登录</text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  methods: {
    navigateTo(url) {
      uni.navigateTo({ url });
    },
    showToast(title) {
      uni.showToast({
        title,
        icon: 'none'
      });
    },
    logout() {
      uni.showModal({
        title: '确认退出',
        content: '您确定要退出登录吗？',
        success: (res) => {
          if (res.confirm) {
            // 在实际应用中，这里会调用 uni-id 的退出登录接口
            console.log('用户确认退出');
            uni.showToast({
              title: '已退出登录',
              icon: 'success'
            });
            // 跳转到登录页或首页
            setTimeout(() => {
              uni.reLaunch({
                url: '/pages/home/home'
              });
            }, 1500);
          }
        }
      });
    }
  }
};
</script>

<style scoped>
.settings-page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-top: 20rpx;
}

.setting-group {
  background-color: #fff;
  border-radius: 16rpx;
  margin: 0 20rpx 20rpx;
  overflow: hidden;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30rpx;
  border-bottom: 1rpx solid #f5f5f5;
  font-size: 30rpx;
  color: #333;
}

.setting-item:last-child {
  border-bottom: none;
}

.item-value {
  color: #999;
}

.red-text {
  color: #fa3534;
  justify-content: center;
}
</style>
