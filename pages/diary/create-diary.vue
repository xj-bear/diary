<template>
  <view class="create-diary-page">
    <!-- 顶部渐变背景 -->
    <view class="header-background"></view>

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

    </view>

    <!-- 底部操作栏 -->
    <view class="bottom-bar">
      <button class="cancel-btn" @click="cancel">取消</button>
      <button 
        class="save-btn"
        :disabled="!canSave || saving"
        @click="saveDiary"
      >
        {{ saving ? '保存中...' : '保存' }}
      </button>
    </view>
  </view>
</template>

<script>
import { diaryAPI } from '@/apis/diary.js'
import { getCurrentBabyId } from '@/common/utils.js'
import authMixin from '@/common/mixins/uni-auth-mixin.js'

export default {
  name: 'CreateDiary',
  mixins: [authMixin],
  data() {
    return {
      content: '',
      images: [],
      saving: false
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
    
    async saveDiary() {
      if (!this.canSave) {
        uni.showToast({
          title: '请输入日记内容或添加图片',
          icon: 'none'
        })
        return
      }
      
      if (this.saving) return
      this.saving = true
      
      // 显示加载中
      uni.showLoading({ title: '保存中...' })
      
      try {
        // 使用统一认证系统检查登录状态
        const isAuthenticated = await this.ensureLoggedIn('请先登录后再创建日记')
        if (!isAuthenticated) {
          uni.hideLoading()
          return
        }
        
        // 获取当前宝贝ID
        const babyId = await getCurrentBabyId()
        
        // 调用API创建日记
        const params = {
          baby_id: babyId,
          content: this.content.trim(),
          image_urls: this.images
        }
        
        const result = await diaryAPI.createDiary(params)
        
        uni.hideLoading()
        
        if (result.success) {
          uni.showToast({
            title: '保存成功',
            icon: 'success'
          })
          setTimeout(() => {
            uni.navigateBack()
          }, 1500)
        }
      } catch (error) {
        uni.hideLoading()
        console.error('保存日记失败:', error)
        uni.showToast({
          title: error.message || '保存失败，请重试',
          icon: 'none'
        })
      } finally {
        this.saving = false
      }
    }
  }
}
</script>

<style scoped>
.create-diary-page {
  min-height: 100vh;
  background: #F8F8F8;
  position: relative;
  overflow-x: hidden;
  padding-bottom: 120rpx;
  box-sizing: border-box;
}

.header-background {
  background: linear-gradient(180deg, #8A75F3 0%, #A592F5 100%);
  height: 260rpx;
  border-radius: 0 0 60rpx 60rpx;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 0;
}

.diary-form {
  padding: 0 30rpx;
  position: relative;
  z-index: 1;
  margin-top: 220rpx; /* header-background height - overlap */
  box-sizing: border-box;
}

.content-section {
  background: #fff;
  border-radius: 24rpx;
  padding: 40rpx;
  margin-bottom: 30rpx;
  border: 1px solid #F0F0F0;
  box-shadow: 0 8rpx 30rpx rgba(180, 180, 180, 0.1);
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
  background: linear-gradient(135deg, #FF6B6B, #4ECDC4);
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
  background: #fff;
  border-radius: 24rpx;
  padding: 40rpx;
  margin-bottom: 30rpx;
  border: 1px solid #F0F0F0;
  box-shadow: 0 8rpx 30rpx rgba(180, 180, 180, 0.1);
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
  background: linear-gradient(135deg, #FFB800, #FFD93D);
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


.image-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
}

.image-item {
  position: relative;
  width: 100%;
  /* keep square by ratio */
  aspect-ratio: 1 / 1;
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
  padding: 20rpx 30rpx;
  background-color: #F8F8F8; /* Match page background */
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
  z-index: 999;
}

.cancel-btn,
.save-btn {
  flex: 1;
  height: 88rpx;
  border: none;
  border-radius: 44rpx;
  font-size: 32rpx;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.cancel-btn {
  background: #F0F0F0;
  color: #666;
}

.save-btn {
  flex: 2; /* Emphasize save button */
  background: linear-gradient(90deg, #FFB85A 0%, #FF826C 100%);
  color: #fff;
  box-shadow: 0 10rpx 30rpx rgba(255, 158, 106, 0.3);
}

.save-btn[disabled] {
  background: #ccc;
  color: #999;
  box-shadow: none;
}
</style>