<template>
	<view class="quote-input-card">
		<textarea 
			v-model="content"
			class="quote-textarea"
			placeholder="记录宝贝说的有趣话语..."
			placeholder-style="color: #B2B2B2;"
			maxlength="200"
			:auto-height="true"
			:show-confirm-bar="false"
		/>
		
		<!-- 操作栏 -->
		<view class="actions-bar">
			<view class="left-actions">
				<view class="action-item" @click="selectImages">
					<uni-icons type="image" size="24" color="#666"></uni-icons>
					<text v-if="images.length > 0" class="image-count">{{ images.length }}</text>
				</view>
			</view>
			
			<view class="right-actions">
				<text class="char-count">{{ content.length }}/200</text>
				<button 
					class="save-btn"
					:disabled="!content.trim() || submitting"
					@click="onSubmit"
				>
					{{ submitting ? '保存中...' : (editing ? '更新' : '保存') }}
				</button>
			</view>
		</view>

		<!-- 已选图片预览 -->
		<view v-if="images.length > 0" class="image-preview-list">
			<view v-for="(image, index) in images" :key="index" class="image-preview-item">
				<image :src="image" class="preview-image" mode="aspectFill" />
				<view class="remove-image-btn" @click="removeImage(index)">
					<uni-icons type="closeempty" size="14" color="#fff"></uni-icons>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
import { quoteAPI } from '@/apis/diary.js'
import { getCurrentBabyId, checkLoginStatus, showLoginPrompt } from '@/common/utils.js'

export default {
  name: 'QuoteInput',
  props: {
    editing: {
      type: Boolean,
      default: false
    },
    editingId: {
      type: String,
      default: ''
    },
    valueContent: {
      type: String,
      default: ''
    },
    valueImages: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      content: '',
      images: [],
      submitting: false
    }
  },
  watch: {
    editing: {
      immediate: true,
      handler(val) {
        if (val) {
          this.content = this.valueContent || ''
          this.images = [...(this.valueImages || [])]
        }
      }
    }
  },
  methods: {
    selectImages() {
      const remainCount = 9 - this.images.length
      if (remainCount <= 0) {
        uni.showToast({ title: '最多只能选择9张图片', icon: 'none' });
        return;
      }
      uni.chooseImage({
        count: remainCount,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          this.images.push(...res.tempFilePaths)
        }
      })
    },
    removeImage(index) {
      this.images.splice(index, 1)
    },
    async onSubmit() {
      if (!this.content.trim()) {
        uni.showToast({ title: '请输入语录内容', icon: 'none' })
        return
      }
      
      if (this.submitting) return
      this.submitting = true
      
      uni.showLoading({ title: '保存中...' })
      
      try {
        // 检查登录状态
        const isLoggedIn = await checkLoginStatus()
        if (!isLoggedIn) {
          uni.hideLoading()
          showLoginPrompt('请先登录后再添加语录')
          return
        }
        
        // 获取当前宝贝ID
        const babyId = await getCurrentBabyId()
        
        const params = {
          baby_id: babyId,
          content: this.content.trim(),
          image_urls: this.images
        }
        
        if (this.editing) {
          // 更新语录
          params.quote_id = this.editingId
          const result = await quoteAPI.updateQuote(params)
          
          if (result.success) {
            this.$emit('update', {
              _id: this.editingId,
              content: this.content.trim(),
              image_urls: this.images,
              ...result.data
            })
            uni.showToast({ title: '更新成功', icon: 'success' })
          }
        } else {
          // 创建语录
          const result = await quoteAPI.createQuote(params)
          
          if (result.success) {
            this.$emit('add', {
              _id: result.data._id,
              content: this.content.trim(),
              image_urls: this.images,
              create_date: new Date().getTime(),
              baby_id: babyId
            })
            uni.showToast({ title: '保存成功', icon: 'success' })
          }
        }
        
        // 重置表单
        this.content = ''
        this.images = []
        
      } catch (error) {
        console.error('保存语录失败:', error)
        uni.showToast({
          title: error.message || '保存失败',
          icon: 'none'
        })
      } finally {
        uni.hideLoading()
        this.submitting = false
      }
    }
  }
}
</script>

<style scoped>
.quote-input-card {
  background-color: #fff;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 8rpx 30rpx rgba(180, 180, 180, 0.1);
  box-sizing: border-box;
}

.quote-textarea {
  width: 100%;
  min-height: 160rpx;
  font-size: 30rpx;
  color: #333;
  line-height: 1.6;
}

.actions-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20rpx;
}

.left-actions, .right-actions {
  display: flex;
  align-items: center;
  gap: 30rpx;
}

.action-item {
	position: relative;
}

.image-count {
	position: absolute;
	top: -10rpx;
	right: -16rpx;
	background-color: #8A75F3;
	color: #fff;
	font-size: 20rpx;
	border-radius: 50%;
	padding: 2rpx 10rpx;
	min-width: 20rpx;
	text-align: center;
}

.char-count {
  font-size: 26rpx;
  color: #B2B2B2;
}

.save-btn {
  background: linear-gradient(135deg, #8A75F3, #9370DB);
  color: #fff;
  border: none;
  border-radius: 30rpx;
  height: 60rpx;
  line-height: 60rpx;
  font-size: 28rpx;
  padding: 0 40rpx;
  margin: 0;
}

.save-btn[disabled] {
  background: #E5E5E5;
  color: #B2B2B2;
}

.image-preview-list {
	display: flex;
	flex-wrap: wrap;
	gap: 20rpx;
	margin-top: 20rpx;
}

.image-preview-item {
	position: relative;
	width: 140rpx;
	height: 140rpx;
}

.preview-image {
	width: 100%;
	height: 100%;
	border-radius: 16rpx;
}

.remove-image-btn {
	position: absolute;
	top: -10rpx;
	right: -10rpx;
	width: 36rpx;
	height: 36rpx;
	background-color: rgba(0, 0, 0, 0.5);
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
}
</style>
