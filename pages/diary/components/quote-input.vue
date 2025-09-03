<template>
  <view class="quote-input">
    <view class="input-card">
      <textarea 
        v-model="content"
        class="quote-textarea"
        placeholder="记录宝贝说的有趣话语..."
        placeholder-style="color: #999"
        maxlength="200"
        :show-confirm-bar="false"
        @blur="onBlur"
      />
      
      <view class="input-actions">
        <view class="image-section">
          <view v-if="imageUrl" class="selected-image">
            <image :src="imageUrl" class="preview-image" mode="aspectFill" />
            <view class="remove-image" @click="removeImage">
              <uni-icons type="clear" size="16" color="#fff" />
            </view>
          </view>
          <button v-else class="image-btn" @click="selectImage">
            <uni-icons type="image" size="20" color="#3cc51f" />
            <text>添加图片</text>
          </button>
        </view>
        
        <button 
          class="save-btn"
          :disabled="!content.trim()"
          @click="saveQuote"
        >
          保存
        </button>
      </view>
      
      <view class="char-count">{{ content.length }}/200</view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'QuoteInput',
  data() {
    return {
      content: '',
      imageUrl: ''
    }
  },
  methods: {
    onBlur() {
      // 处理输入框失去焦点
    },
    
    selectImage() {
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          this.imageUrl = res.tempFilePaths[0]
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
    
    removeImage() {
      this.imageUrl = ''
    },
    
    saveQuote() {
      if (!this.content.trim()) {
        uni.showToast({
          title: '请输入语录内容',
          icon: 'none'
        })
        return
      }
      
      const quote = {
        content: this.content.trim(),
        image_url: this.imageUrl
      }
      
      this.$emit('add', quote)
      
      // 清空输入
      this.content = ''
      this.imageUrl = ''
    }
  }
}
</script>

<style scoped>
.quote-input {
  margin-bottom: 30rpx;
}

.input-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24rpx;
  padding: 40rpx;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  position: relative;
  overflow: hidden;
}

.input-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4rpx;
  background: linear-gradient(135deg, #4ECDC4, #44A08D);
}

.quote-textarea {
  width: 100%;
  min-height: 120rpx;
  font-size: 32rpx;
  color: #333;
  line-height: 1.6;
  border: none;
  outline: none;
  resize: none;
  background: transparent;
}

.input-actions {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-top: 20rpx;
  gap: 20rpx;
}

.image-section {
  flex: 1;
}

.selected-image {
  position: relative;
  width: 120rpx;
  height: 120rpx;
}

.preview-image {
  width: 100%;
  height: 100%;
  border-radius: 8rpx;
}

.remove-image {
  position: absolute;
  top: -10rpx;
  right: -10rpx;
  width: 40rpx;
  height: 40rpx;
  background-color: #dd524d;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-btn {
  display: flex;
  align-items: center;
  gap: 10rpx;
  background: transparent;
  border: 2rpx dashed #3cc51f;
  border-radius: 8rpx;
  padding: 20rpx;
  font-size: 28rpx;
  color: #3cc51f;
}

.save-btn {
  background: linear-gradient(135deg, #4ECDC4, #44A08D);
  color: #fff;
  border: none;
  border-radius: 16rpx;
  padding: 24rpx 40rpx;
  font-size: 28rpx;
  font-weight: bold;
  box-shadow: 0 6rpx 20rpx rgba(78, 205, 196, 0.3);
  transition: all 0.3s ease;
}

.save-btn:active {
  transform: translateY(2rpx);
  box-shadow: 0 4rpx 16rpx rgba(78, 205, 196, 0.3);
}

.save-btn[disabled] {
  background: #ccc;
  color: #999;
  box-shadow: none;
}

.char-count {
  text-align: right;
  font-size: 24rpx;
  color: #999;
  margin-top: 10rpx;
}
</style>