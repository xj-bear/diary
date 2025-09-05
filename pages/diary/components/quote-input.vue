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
      
      <view class="char-count top">{{ content.length }}/200</view>

      <view class="input-actions">
        <view class="image-section">
          <view class="image-grid">
            <view 
              v-for="(image, index) in images"
              :key="index"
              class="image-item"
            >
              <image :src="image" class="preview-image" mode="aspectFill" />
              <view class="remove-image" @click="removeImage(index)">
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

          <button 
            class="save-btn block"
            :disabled="!content.trim() && images.length === 0"
            @click="saveQuote"
          >
            保存
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'QuoteInput',
  data() {
    return {
      content: '',
      images: []
    }
  },
  methods: {
    onBlur() {
      // 处理输入框失去焦点
    },
    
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
        image_urls: [...this.images]
      }
      
      this.$emit('add', quote)
      
      this.content = ''
      this.images = []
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

.remove-image {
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

.save-btn {
  background: linear-gradient(135deg, #4ECDC4, #44A08D);
  color: #fff;
  border: none;
  border-radius: 16rpx;
  height: 72rpx;
  font-size: 28rpx;
  font-weight: bold;
  box-shadow: 0 6rpx 20rpx rgba(78, 205, 196, 0.3);
  transition: all 0.3s ease;
}

.save-btn.block {
  width: 100%;
  margin: 16rpx 0 0;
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

.char-count.top {
  margin: 10rpx 0 16rpx;
}
</style>