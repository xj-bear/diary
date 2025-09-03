<template>
  <view class="fab-button" :class="{ 'fab-button--visible': visible }" @click="handleClick">
    <view class="fab-icon">
      <uni-icons :type="icon" :size="iconSize" :color="iconColor" />
    </view>
  </view>
</template>

<script>
export default {
  name: 'FabButton',
  props: {
    icon: {
      type: String,
      default: 'plus'
    },
    iconSize: {
      type: [String, Number],
      default: 24
    },
    iconColor: {
      type: String,
      default: '#fff'
    },
    visible: {
      type: Boolean,
      default: true
    },
    backgroundColor: {
      type: String,
      default: '#3cc51f'
    }
  },
  methods: {
    handleClick() {
      this.$emit('click')
    }
  }
}
</script>

<style scoped>
.fab-button {
  position: fixed;
  right: 30rpx;
  bottom: 120rpx;
  width: 120rpx;
  height: 120rpx;
  border-radius: 60rpx;
  background: linear-gradient(135deg, #FF6B6B, #4ECDC4);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 12rpx 40rpx rgba(255, 107, 107, 0.4);
  z-index: 999;
  transition: all 0.3s ease;
  transform: scale(0);
  opacity: 0;
}

.fab-button--visible {
  transform: scale(1);
  opacity: 1;
  animation: bounce 0.6s ease;
}

.fab-button:active {
  transform: scale(0.9);
  box-shadow: 0 8rpx 32rpx rgba(255, 107, 107, 0.4);
}

@keyframes bounce {
  0% { transform: scale(0) rotate(0deg); }
  50% { transform: scale(1.1) rotate(180deg); }
  100% { transform: scale(1) rotate(360deg); }
}

.fab-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>