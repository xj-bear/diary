<template>
  <view class="quote-list">
    <view v-if="quotes.length === 0" class="empty-state">
      <image src="/static/images/dairy.svg" class="empty-image" />
      <text class="empty-text">还没有语录记录</text>
      <text class="empty-tip">在上方输入框记录宝贝的童言稚语吧</text>
    </view>
    
    <uni-swipe-action v-else>
      <uni-swipe-action-item
        v-for="(quote, index) in quotes"
        :key="quote._id"
        :right-options="rightOptions"
        @click="onSwipeClick($event, quote, index)"
      >
        <view class="quote-item">
          <view class="quote-header">
            <view class="quote-date">{{ formatDate(quote.create_date) }}</view>
            <view class="quote-time">{{ formatTime(quote.create_date) }}</view>
          </view>
          
          <view class="quote-content">
            <text class="quote-text">"{{ quote.content }}"</text>
            <image 
              v-if="quote.image_url"
              :src="quote.image_url"
              class="quote-image"
              mode="aspectFill"
              @click="previewImage(quote.image_url)"
            />
          </view>
        </view>
      </uni-swipe-action-item>
    </uni-swipe-action>
  </view>
</template>

<script>
export default {
  name: 'QuoteList',
  props: {
    quotes: {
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
        }
      ]
    }
  },
  methods: {
    onSwipeClick(e, quote, index) {
      const { index: optionIndex } = e
      
      if (optionIndex === 0) {
        // 修改
        this.$emit('edit', quote)
      } else if (optionIndex === 1) {
        // 删除
        this.$emit('delete', quote)
      }
    },
    
    previewImage(url) {
      uni.previewImage({
        current: url,
        urls: [url]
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
.quote-list {
  padding: 0;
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

.quote-item {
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

.quote-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.quote-date {
  font-size: 28rpx;
  color: #3cc51f;
  font-weight: bold;
}

.quote-time {
  font-size: 24rpx;
  color: #999;
}

.quote-content {
  display: flex;
  align-items: flex-start;
  gap: 20rpx;
}

.quote-text {
  flex: 1;
  font-size: 32rpx;
  color: #333;
  line-height: 1.6;
  font-style: italic;
}

.quote-image {
  width: 120rpx;
  height: 120rpx;
  border-radius: 8rpx;
  flex-shrink: 0;
}
</style>