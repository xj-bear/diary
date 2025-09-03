<template>
  <view class="create-diary-page">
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
          <uni-icons type="chat" size="20" color="#3cc51f" />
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
  background-color: #f5f5f5;
  padding-bottom: 120rpx; /* 为底部操作栏留出空间 */
}

.diary-form {
  padding: 20rpx;
}

.content-section {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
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
}

.char-count {
  text-align: right;
  font-size: 24rpx;
  color: #999;
  margin-top: 15rpx;
}

.image-section {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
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
  border-radius: 12rpx;
}

.remove-btn {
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

.add-image-btn {
  width: 200rpx;
  height: 200rpx;
  border: 2rpx dashed #ddd;
  border-radius: 12rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 15rpx;
}

.add-text {
  font-size: 24rpx;
  color: #999;
}

.action-section {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
}

.import-btn {
  width: 100%;
  height: 88rpx;
  background: transparent;
  border: 2rpx solid #3cc51f;
  border-radius: 12rpx;
  color: #3cc51f;
  font-size: 32rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15rpx;
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 20rpx;
  padding: 30rpx;
  background-color: #fff;
  border-top: 1px solid #eee;
  z-index: 999;
}

.cancel-btn,
.save-btn {
  flex: 1;
  height: 88rpx;
  border: none;
  border-radius: 12rpx;
  font-size: 32rpx;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cancel-btn {
  background-color: #f0f0f0;
  color: #666;
}

.save-btn {
  background-color: #3cc51f;
  color: #fff;
}

.save-btn[disabled] {
  background-color: #ccc;
  color: #999;
}
</style>