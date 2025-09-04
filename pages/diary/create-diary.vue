<template>
  <view class="create-diary-page">
    <!-- 背景装饰 -->
    <view class="bg-decoration">
      <view class="decoration-circle circle-1"></view>
      <view class="decoration-circle circle-2"></view>
      <view class="decoration-circle circle-3"></view>
    </view>

    <!-- 顶部导航 -->
    <view class="page-header">
      <view class="back-btn" @click="cancel">
        <uni-icons type="arrowleft" size="24" color="#fff" />
      </view>
      <text class="page-title">写日记</text>
      <view class="placeholder"></view>
    </view>

    <view class="diary-form">
      <!-- 内容输入区 -->
      <view class="content-section">
        <textarea 
          v-model="content"
          class="content-textarea"
          placeholder="记录宝贝的美好时光..."
          placeholder-style="color: #999"
          maxlength="1000"
          :show-confirm-bar="false"
          auto-height
        />
        <view class="char-count">{{ content.length }}/1000</view>
      </view>

      <!-- 图片上传区 -->
      <view class="image-section">
        <view class="section-title">添加图片</view>
        <view class="image-grid">
          <view 
            v-for="(image, index) in images"
            :key="index"
            class="image-item"
          >
            <image :src="image" class="preview-image" mode="aspectFill" />
            <view class="remove-btn" @click="removeImage(index)">
              <uni-icons type="clear" size="16" color="#fff" />
            </view>
          </view>
          
          <view 
            v-if="images.length < 9"
            class="add-image-btn"
            @click="selectImages"
          >
            <uni-icons type="camera" size="32" color="#999" />
            <text class="add-text">添加图片</text>
          </view>
        </view>
      </view>

      <!-- 功能按钮区 -->
      <view class="action-section">
        <button class="import-btn" @click="importFromChat">
          <uni-icons type="chat" size="20" color="#4ECDC4" />
          从聊天记录导入
        </button>
      </view>
    </view>

    <!-- 底部操作栏 -->
    <view class="bottom-bar">
      <button class="cancel-btn" @click="cancel">取消</button>
      <button 
        class="save-btn"
        :disabled="!canSave"
        @click="saveDiary"
      >
        保存
      </button>
    </view>
  </view>
</template>

<script>
export default {
  name: 'CreateDiary',
  data() {
    return {
      content: '',
      images: []
    }
  },
  computed: {
    canSave() {
      return this.content.trim().length > 0 || this.images.length > 0
    }
  },
  methods: {
    selectImages() {
      const remainCount = 9 - this.images.length
      uni.chooseImage({
        count: remainCount,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          this.images.push(...res.tempFilePaths)
        },
        fail: (err) => {
          console.error('选择图片失败:', err)
          uni.showToast({
            title: '选择图片失败',
            icon: 'none'
          })
        }
      })
    },
    
    removeImage(index) {
      this.images.splice(index, 1)
    },
    
    importFromChat() {
      uni.showToast({
        title: '聊天记录导入功能开发中',
        icon: 'none'
      })
    },
    
    cancel() {
      if (this.content.trim() || this.images.length > 0) {
        uni.showModal({
          title: '确认取消',
          content: '是否放弃当前编辑的内容？',
          success: (res) => {
            if (res.confirm) {
              uni.navigateBack()
            }
          }
        })
      } else {
        uni.navigateBack()
      }
    },
    
    saveDiary() {
      if (!this.canSave) {
        uni.showToast({
          title: '请输入日记内容或添加图片',
          icon: 'none'
        })
        return
      }
      
      const diary = {
        content: this.content.trim(),
        image_urls: [...this.images],
        source: 'manual',
        create_date: new Date().toISOString()
      }
      
      console.log('保存日记:', diary)
      
      uni.showToast({
        title: '保存成功',
        icon: 'success',
        success: () => {
          setTimeout(() => {
            uni.navigateBack()
          }, 1500)
        }
      })
    }
  }
}
</script>

<style scoped>
.create-diary-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
  padding-bottom: 120rpx; /* 为底部操作栏留出空间 */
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
  animation: float 6s ease-in-out infinite;
}

.circle-1 {
  width: 200rpx;
  height: 200rpx;
  top: 10%;
  left: -50rpx;
  animation-delay: 0s;
}

.circle-2 {
  width: 150rpx;
  height: 150rpx;
  top: 60%;
  right: -30rpx;
  animation-delay: 2s;
}

.circle-3 {
  width: 100rpx;
  height: 100rpx;
  top: 30%;
  right: 20%;
  animation-delay: 4s;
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
  padding: 40rpx 20rpx 30rpx;
  position: relative;
  z-index: 1;
}

.back-btn {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  transition: all 0.3s ease;
}

.back-btn:active {
  transform: scale(0.95);
  background: rgba(255, 255, 255, 0.3);
}

.page-title {
  font-size: 44rpx;
  font-weight: bold;
  color: #fff;
  text-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.2);
}

.placeholder {
  width: 80rpx;
}

.diary-form {
  padding: 0 20rpx;
  position: relative;
  z-index: 1;
}

.content-section {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24rpx;
  padding: 40rpx;
  margin-bottom: 30rpx;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);
  position: relative;
  overflow: hidden;
}

.content-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6rpx;
  background: linear-gradient(135deg, #4ECDC4, #44A08D);
}

.content-textarea {
  width: 100%;
  min-height: 300rpx;
  font-size: 32rpx;
  color: #333;
  line-height: 1.6;
  border: none;
  outline: none;
  resize: none;
  background: transparent;
  padding: 20rpx;
  border-radius: 16rpx;
  border: 2rpx solid rgba(78, 205, 196, 0.2);
  transition: all 0.3s ease;
}

.content-textarea:focus {
  border-color: #4ECDC4;
  box-shadow: 0 0 0 4rpx rgba(78, 205, 196, 0.1);
}

.char-count {
  text-align: right;
  font-size: 24rpx;
  color: #999;
  margin-top: 15rpx;
}

.image-section {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24rpx;
  padding: 40rpx;
  margin-bottom: 30rpx;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);
  position: relative;
  overflow: hidden;
}

.image-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6rpx;
  background: linear-gradient(135deg, #FF6B6B, #FF8E53);
}

.section-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 30rpx;
  display: flex;
  align-items: center;
  gap: 15rpx;
}

.section-title::before {
  content: '📷';
  font-size: 28rpx;
}

.image-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
}

.image-item {
  position: relative;
  width: 200rpx;
  height: 200rpx;
}

.preview-image {
  width: 100%;
  height: 100%;
  border-radius: 16rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
}

.remove-btn {
  position: absolute;
  top: -10rpx;
  right: -10rpx;
  width: 40rpx;
  height: 40rpx;
  background: linear-gradient(135deg, #FF6B6B, #FF8E53);
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 12rpx rgba(255, 107, 107, 0.4);
}

.add-image-btn {
  width: 200rpx;
  height: 200rpx;
  border: 2rpx dashed rgba(78, 205, 196, 0.6);
  border-radius: 16rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 15rpx;
  background: linear-gradient(135deg, rgba(78, 205, 196, 0.1), rgba(68, 160, 141, 0.1));
  transition: all 0.3s ease;
}

.add-image-btn:active {
  transform: scale(0.98);
  background: linear-gradient(135deg, rgba(78, 205, 196, 0.2), rgba(68, 160, 141, 0.2));
}

.add-text {
  font-size: 24rpx;
  color: #4ECDC4;
  font-weight: 500;
}

.action-section {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24rpx;
  padding: 40rpx;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);
  position: relative;
  overflow: hidden;
}

.action-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6rpx;
  background: linear-gradient(135deg, #FFB800, #FFD93D);
}

.import-btn {
  width: 100%;
  height: 88rpx;
  background: linear-gradient(135deg, rgba(78, 205, 196, 0.1), rgba(68, 160, 141, 0.1));
  border: 2rpx solid #4ECDC4;
  border-radius: 20rpx;
  color: #4ECDC4;
  font-size: 32rpx;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15rpx;
  transition: all 0.3s ease;
  box-shadow: 0 4rpx 16rpx rgba(78, 205, 196, 0.2);
}

.import-btn:active {
  transform: translateY(2rpx);
  box-shadow: 0 2rpx 8rpx rgba(78, 205, 196, 0.2);
  background: linear-gradient(135deg, rgba(78, 205, 196, 0.2), rgba(68, 160, 141, 0.2));
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 20rpx;
  padding: 30rpx;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-top: 1px solid rgba(238, 238, 238, 0.8);
  z-index: 999;
  box-shadow: 0 -2rpx 16rpx rgba(0, 0, 0, 0.1);
}

.cancel-btn,
.save-btn {
  flex: 1;
  height: 88rpx;
  border: none;
  border-radius: 20rpx;
  font-size: 32rpx;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.cancel-btn {
  background: linear-gradient(135deg, #f0f0f0, #e0e0e0);
  color: #666;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
}

.cancel-btn:active {
  transform: translateY(2rpx);
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
}

.save-btn {
  background: linear-gradient(135deg, #FF6B6B, #4ECDC4);
  color: #fff;
  box-shadow: 0 8rpx 24rpx rgba(255, 107, 107, 0.3);
}

.save-btn:active {
  transform: translateY(2rpx);
  box-shadow: 0 4rpx 16rpx rgba(255, 107, 107, 0.3);
}

.save-btn[disabled] {
  background: #ccc;
  color: #999;
  box-shadow: none;
}
</style>