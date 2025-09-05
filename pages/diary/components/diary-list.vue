<template>
	<view class="diary-list-container">
		<view v-if="diaries.length === 0" class="empty-state">
			<image src="/static/images/empty.png" class="empty-image" mode="widthFix" />
			<text class="empty-text">还没有日记记录</text>
			<text class="empty-tip">点击右下角的 + 号开始记录吧</text>
		</view>
		
		<view v-else class="diary-list">
			<view
				v-for="(diary, index) in diaries"
				:key="diary._id"
				class="diary-card"
			>
				<view class="card-header">
					<text class="diary-date">{{ formatDate(diary.create_date) }}</text>
					<text class="diary-time">{{ formatTime(diary.create_date) }}</text>
				</view>

				<view class="card-body" @click="viewDiary(diary)">
					<text class="diary-text">{{ diary.content }}</text>
					<view v-if="diary.image_urls && diary.image_urls.length > 0" class="image-grid">
						<image 
							v-for="(url, imgIndex) in diary.image_urls"
							:key="imgIndex"
							:src="url" 
							lazy-load
							class="diary-image"
							mode="aspectFill"
							@click.stop="previewImage(url, diary.image_urls)"
						/>
					</view>
				</view>

				<view class="card-footer">
					<text class="diary-source">手动记录</text>
					<view class="actions">
						<view class="action-btn" @click="$emit('edit', diary)">
							<uni-icons type="compose" size="20" color="#666"></uni-icons>
						</view>
						<view class="action-btn" @click="$emit('delete', diary)">
							<uni-icons type="trash" size="20" color="#666"></uni-icons>
						</view>
						<view class="action-btn" @click="$emit('ai-summary', diary)">
							<uni-icons type="magic" size="20" color="#666"></uni-icons>
						</view>
					</view>
				</view>
			</view>
		</view>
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
  methods: {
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
      const date = new Date(dateStr);
      const month = date.getMonth() + 1;
      const day = date.getDate();
      return `${month}月${day}日`;
    },
    formatTime(dateStr) {
      const date = new Date(dateStr);
      return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    }
  }
}
</script>

<style scoped>
.diary-list-container {
	padding-top: 20rpx;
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

.empty-tip {
  font-size: 26rpx;
  color: #B2B2B2;
  margin-top: 10rpx;
}

.diary-list {
  display: flex;
  flex-direction: column;
  gap: 30rpx;
}

.diary-card {
  background-color: #fff;
  border-radius: 24rpx;
  padding: 30rpx;
  box-shadow: 0 8rpx 30rpx rgba(180, 180, 180, 0.1);
  box-sizing: border-box;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.diary-date {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.diary-time {
  font-size: 26rpx;
  color: #999;
}

.card-body {
  margin-bottom: 20rpx;
}

.diary-text {
  font-size: 30rpx;
  color: #333;
  line-height: 1.7;
  margin-bottom: 20rpx;
  display: -webkit-box;
  -webkit-line-clamp: 5;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.image-grid {
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 10rpx;
}

.diary-image {
	width: 100%;
	height: 200rpx;
	border-radius: 16rpx;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1rpx solid #F5F5F5;
  padding-top: 20rpx;
}

.diary-source {
  font-size: 24rpx;
  color: #999;
}

.actions {
  display: flex;
  gap: 20rpx;
}

.action-btn {
	padding: 10rpx;
}
</style>
