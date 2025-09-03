<template>
  <view class="edit-diary-page">
    <view v-if="loading" class="loading-container">
      <uni-load-more status="loading" />
    </view>
    
    <view v-else class="diary-form">
      <!-- 内容显示/编辑区 -->
      <view class="content-section">
        <textarea 
          v-if="!readonly"
          v-model="content"
          class="content-textarea"
          placeholder="记录宝贝的美好时光..."
          placeholder-style="color: #999"
          maxlength="1000"
          :show-confirm-bar="false"
          auto-height
        />
        <view v-else class="content-display">{{ content }}</view>
        
        <view v-if="!readonly" class="char-count">{{ content.length }}/1000</view>
      </view>

      <!-- 图片显示/编辑区 -->
      <view v-if="images.length > 0 || !readonly" class="image-section">
        <view class="section-title">图片</view>
        <view class="image-grid">
          <view 
            v-for="(image, index) in images"
            :key="index"
            class="image-item"
            @click="previewImage(image, index)"
          >
            <image :src="image" class="preview-image" mode="aspectFill" />
            <view v-if="!readonly" class="remove-btn" @click.stop="removeImage(index)">
              <uni-icons type="clear" size="16" color="#fff" />
            </view>
          </view>
          
          <view 
            v-if="!readonly && images.length < 9"
            class="add-image-btn"
            @click="selectImages"
          >
            <uni-icons type="camera" size="32" color="#999" />
            <text class="add-text">添加图片</text>
          </view>
        </view>
      </view>

      <!-- 日记信息 -->
      <view class="info-section">
        <view class="info-item">
          <text class="info-label">创建时间</text>
          <text class="info-value">{{ formatDateTime(createDate) }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">记录方式</text>
          <text class="info-value">{{ source === 'manual' ? '手动记录' : '自动导入' }}</text>
        </view>
      </view>
    </view>

    <!-- 底部操作栏 -->
    <view v-if="!readonly" class="bottom-bar">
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
import { mockDiaries } from '@/mock/mock-data.js'

export default {
  name: 'EditDiary',
  data() {
    return {
      loading: true,
      readonly: false,
      diaryId: '',
      content: '',
      images: [],
      createDate: '',
      source: 'manual',
      originalContent: '',
      originalImages: []
    }
  },
  computed: {
    canSave() {
      return this.content.trim().length > 0 || this.images.length > 0
    }
  },
  onLoad(options) {
    this.diaryId = options.id
    this.readonly = options.readonly === 'true'
    this.loadDiary()
  },
  methods: {
    loadDiary() {
      // 从Mock数据中查找日记
      const diary = mockDiaries.find(d => d._id === this.diaryId)
      
      if (diary) {
        this.content = diary.content
        this.images = [...diary.image_urls]
        this.createDate = diary.create_date
        this.source = diary.source
        
        // 保存原始数据用于比较
        this.originalContent = diary.content
        this.originalImages = [...diary.image_urls]
      } else {
        uni.showToast({
          title: '日记不存在',
          icon: 'error',
          success: () => {
            uni.navigateBack()
          }
        })
      }
      
      this.loading = false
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
    
    previewImage(current, index) {
      uni.previewImage({
        current,
        urls: this.images
      })
    },
    
    cancel() {
      const hasChanges = this.content !== this.originalContent || 
                        JSON.stringify(this.images) !== JSON.stringify(this.originalImages)
      
      if (hasChanges) {
        uni.showModal({
          title: '确认取消',
          content: '是否放弃当前修改的内容？',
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
      
      const updatedDiary = {
        _id: this.diaryId,
        content: this.content.trim(),
        image_urls: [...this.images],
        update_date: new Date().toISOString()
      }
      
      console.log('更新日记:', updatedDiary)
      
      uni.showToast({
        title: '保存成功',
        icon: 'success',
        success: () => {
          setTimeout(() => {
            uni.navigateBack()
          }, 1500)
        }
      })
    },
    
    formatDateTime(dateStr) {
      const date = new Date(dateStr)
      return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    }
  }
}
</script>

<style scoped>
.edit-diary-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 120rpx; /* 为底部操作栏留出空间 */
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 50vh;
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

.content-display {
  font-size: 32rpx;
  color: #333;
  line-height: 1.6;
  min-height: 100rpx;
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

.info-section {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1px solid #eee;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 32rpx;
  color: #333;
}

.info-value {
  font-size: 32rpx;
  color: #666;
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