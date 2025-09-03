<template>
  <view class="diary-list">
    <view v-if="diaries.length === 0" class="empty-state">
      <image src="/static/images/empty-diary.png" class="empty-image" />
      <text class="empty-text">还没有日记记录</text>
      <text class="empty-tip">点击右下角的 + 号开始记录吧</text>
    </view>
    
    <uni-swipe-action v-else>
      <uni-swipe-action-item
        v-for="(diary, index) in diaries"
        :key="diary._id"
        :right-options="rightOptions"
        @click="onSwipeClick($event, diary, index)"
      >
        <view class="diary-item" @click="viewDiary(diary)">
          <view class="diary-date">{{ formatDate(diary.create_date) }}</view>
          <view class="diary-content">
            <view class="diary-text">{{ diary.content }}</view>
            <view v-if="diary.image_urls && diary.image_urls.length > 0" class="diary-images">
              <image 
                v-for="(url, imgIndex) in diary.image_urls.slice(0, 3)"
                :key="imgIndex"
                :src="url"
                class="diary-image"
                mode="aspectFill"
                @click.stop="previewImage(url, diary.image_urls)"
              />
              <view v-if="diary.image_urls.length > 3" class="more-images">
                +{{ diary.image_urls.length - 3 }}
              </view>
            </view>
          </view>
          <view class="diary-meta">
            <text class="diary-source">{{ diary.source === 'manual' ? '手动记录' : '自动导入' }}</text>
            <text class="diary-time">{{ formatTime(diary.create_date) }}</text>
          </view>
        </view>
      </uni-swipe-action-item>
    </uni-swipe-action>
  </view>
</template>

<script>
export default {
  name: 'DiaryList',
  props: {
    diaries: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      rightOptions: [
        {
          text: '修改',
          style: {
            backgroundColor: '#007aff',
            color: '#fff'
          }
        },
        {
          text: '删除',
          style: {
            backgroundColor: '#dd524d',
            color: '#fff'
          }
        },
        {
          text: 'AI总结',
          style: {
            backgroundColor: '#3cc51f',
            color: '#fff'
          }
        }
      ]
    }
  },
  methods: {
    onSwipeClick(e, diary, index) {
      const { index: optionIndex } = e
      
      if (optionIndex === 0) {
        // 修改
        this.$emit('edit', diary)
      } else if (optionIndex === 1) {
        // 删除
        this.$emit('delete', diary)
      } else if (optionIndex === 2) {
        // AI总结
        this.$emit('ai-summary', diary)
      }
    },
    
    viewDiary(diary) {
      uni.navigateTo({
        url: `/pages/diary/edit-diary?id=${diary._id}&readonly=true`
      })
    },
    
    previewImage(current, urls) {
      uni.previewImage({
        current,
        urls
      })
    },
    
    formatDate(dateStr) {
      const date = new Date(dateStr)
      const now = new Date()
      const diff = now - date
      
      // 如果是今天
      if (date.toDateString() === now.toDateString()) {
        return '今天'
      }
      
      // 如果是昨天
      const yesterday = new Date(now)
      yesterday.setDate(yesterday.getDate() - 1)
      if (date.toDateString() === yesterday.toDateString()) {
        return '昨天'
      }
      
      // 其他日期
      return `${date.getMonth() + 1}月${date.getDate()}日`
    },
    
    formatTime(dateStr) {
      const date = new Date(dateStr)
      return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    }
  }
}
</script>

<style scoped>
.diary-list {
  padding: 0 20rpx;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100rpx 40rpx;
  text-align: center;
}

.empty-image {
  width: 200rpx;
  height: 200rpx;
  margin-bottom: 30rpx;
}

.empty-text {
  font-size: 32rpx;
  color: #666;
  margin-bottom: 15rpx;
}

.empty-tip {
  font-size: 28rpx;
  color: #999;
}

.diary-item {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24rpx;
  padding: 40rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
}

.diary-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6rpx;
  background: linear-gradient(135deg, #FF6B6B, #4ECDC4, #FFB800);
}

.diary-item:active {
  transform: translateY(-4rpx);
  box-shadow: 0 12rpx 40rpx rgba(0, 0, 0, 0.15);
}

.diary-date {
  background: linear-gradient(135deg, #FF6B6B, #4ECDC4);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  font-size: 28rpx;
  font-weight: bold;
  margin-bottom: 15rpx;
  position: relative;
}

.diary-date::after {
  content: '';
  position: absolute;
  bottom: -8rpx;
  left: 0;
  width: 40rpx;
  height: 3rpx;
  background: linear-gradient(135deg, #FF6B6B, #4ECDC4);
  border-radius: 2rpx;
}

.diary-content {
  margin-bottom: 20rpx;
}

.diary-text {
  font-size: 32rpx;
  color: #333;
  line-height: 1.6;
  margin-bottom: 15rpx;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.diary-images {
  display: flex;
  gap: 10rpx;
  align-items: center;
}

.diary-image {
  width: 120rpx;
  height: 120rpx;
  border-radius: 8rpx;
  flex-shrink: 0;
}

.more-images {
  width: 120rpx;
  height: 120rpx;
  border-radius: 8rpx;
  background-color: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  color: #666;
}

.diary-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.diary-source {
  font-size: 24rpx;
  color: #999;
  background-color: #f0f0f0;
  padding: 6rpx 12rpx;
  border-radius: 6rpx;
}

.diary-time {
  font-size: 24rpx;
  color: #999;
}
</style>