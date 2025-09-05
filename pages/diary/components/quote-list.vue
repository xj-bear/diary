<template>
	<view class="quote-list-container">
		<view v-if="quotes.length === 0" class="empty-state">
			<image src="/static/images/empty.png" class="empty-image" mode="widthFix" />
			<text class="empty-text">还没有语录记录</text>
		</view>
		
		<view v-else class="quote-list">
			<view
				v-for="(quote, index) in quotes"
				:key="quote._id"
				class="quote-card"
			>
				<view class="quote-content">
					<text class="quote-text">{{ quote.content }}</text>
				</view>
				
				<view v-if="quote.image_urls && quote.image_urls.length > 0" class="image-grid">
					<image 
						v-for="(url, imgIndex) in quote.image_urls"
						:key="imgIndex"
						:src="url" 
						lazy-load
						class="quote-image"
						mode="aspectFill"
						@click.stop="previewImage(url, quote.image_urls)"
					/>
				</view>

				<view class="card-footer">
					<text class="quote-time">{{ formatDateTime(quote.create_date) }}</text>
					<view class="actions">
						<view class="action-btn" @click="$emit('edit', quote)">
							<uni-icons type="compose" size="20" color="#666"></uni-icons>
						</view>
						<view class="action-btn" @click="$emit('delete', quote)">
							<uni-icons type="trash" size="20" color="#666"></uni-icons>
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
  methods: {
    previewImage(current, urls) {
      uni.previewImage({
        current,
        urls: urls || [current]
      })
    },
    formatDateTime(dateStr) {
      const date = new Date(dateStr);
	  const month = date.getMonth() + 1;
	  const day = date.getDate();
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `${month}月${day}日 ${hours}:${minutes}`;
    }
  }
}
</script>

<style scoped>
.quote-list-container {
  width: 100%;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 100rpx;
}

.empty-image {
  width: 300rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
  margin-top: 20rpx;
}

.quote-list {
  display: flex;
  flex-direction: column;
  gap: 30rpx;
}

.quote-card {
  background-color: #fff;
  border-radius: 24rpx;
  padding: 30rpx;
  box-shadow: 0 8rpx 30rpx rgba(180, 180, 180, 0.1);
  box-sizing: border-box;
}

.quote-content {
  margin-bottom: 20rpx;
}

.quote-text {
  font-size: 30rpx;
  color: #333;
  line-height: 1.7;
  word-break: break-word;
  overflow-wrap: anywhere;
}

.image-grid {
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 10rpx;
	margin-bottom: 20rpx;
}

.quote-image {
	width: 100%;
	height: 200rpx; /* Fixed height for grid consistency */
	border-radius: 16rpx;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.quote-time {
  font-size: 24rpx;
  color: #B2B2B2;
}

.actions {
  display: flex;
  gap: 20rpx;
}

.action-btn {
	padding: 10rpx;
}
</style>