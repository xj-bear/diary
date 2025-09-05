<template>
  <view class="quote-list">
    <view v-if="quotes.length === 0" class="empty-state">
      <image src="/static/images/dairy.svg" class="empty-image" />
      <text class="empty-text">还没有语录记录</text>
      <text class="empty-tip">在上方输入框记录宝贝的童言稚语吧</text>
    </view>
    
    <view v-else>
      <view
        v-for="(quote, index) in quotes"
        :key="quote._id"
        class="quote-item"
        @click="viewQuote(quote)"
        @longpress="showQuoteMenu(quote, index)"
      >
        <view class="quote-header">
          <view class="quote-date">{{ formatDate(quote.create_date) }}</view>
          <view class="quote-time">{{ formatTime(quote.create_date) }}</view>
        </view>
        
                  <view class="quote-content">
            <text class="quote-text">"{{ quote.content }}"</text>
            <view v-if="quote.image_urls && quote.image_urls.length > 0" class="quote-images">
              <image 
                v-for="(url, imgIndex) in quote.image_urls.slice(0, 3)"
                :key="imgIndex"
                :src="url" lazy-load
                class="quote-image"
                mode="aspectFill"
                @click.stop="previewImage(url, quote.image_urls)"
              />
              <view v-if="quote.image_urls.length > 3" class="more-images">
                +{{ quote.image_urls.length - 3 }}
              </view>
            </view>
          </view>
      </view>
    </view>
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
      actionMenuItems: ['查看详情', '编辑', '删除']
    }
  },
  methods: {
    showQuoteMenu(quote, index) {
      uni.showActionSheet({
        itemList: this.actionMenuItems,
        success: (res) => {
          const actionIndex = res.tapIndex
          if (actionIndex === 0) {
            this.viewQuote(quote)
          } else if (actionIndex === 1) {
            this.$emit('edit', quote)
          } else if (actionIndex === 2) {
            this.$emit('delete', quote)
          }
        }
      })
    },
    
    viewQuote(quote) {
      // 查看语录详情
      uni.showModal({
        title: '语录详情',
        content: `"${quote.content}"\n\n时间：${this.formatDate(quote.create_date)} ${this.formatTime(quote.create_date)}`,
        showCancel: false
      })
    },
    
    previewImage(current, urls) {
      uni.previewImage({
        current,
        urls: urls || [current]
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

.quote-images {
  display: flex;
  gap: 10rpx;
  align-items: center;
  margin-top: 15rpx;
}

.quote-image {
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
</style>