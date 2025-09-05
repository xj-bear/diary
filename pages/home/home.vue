<template>
	<view class="home-container">
		<!-- 顶部渐变背景 -->
		<view class="header-background">
			<view class="user-info-section">
				<view class="greeting-text">{{ getGreeting() }}</view>
				<view class="user-details">
					<image :src="babyInfo.avatar || '/static/images/default-avatar.png'" class="user-avatar" mode="aspectFill"></image>
					<view class="user-text">
						<view class="user-name">{{ babyInfo.nickname || '小芝麻' }}</view>
						<view class="user-age">{{ formatAge(babyInfo.dob) }}</view>
					</view>
				</view>
			</view>
		</view>

		<!-- 主内容区域 -->
		<scroll-view class="main-content" :scroll-y="true">
			<!-- 快捷功能 -->
			<view class="content-card quick-actions-card">
				<view class="card-title-bar">
					<uni-icons type="star-filled" size="20" color="#FFC94D"></uni-icons>
					<text class="card-title">今天想做什么</text>
				</view>
				<view class="action-grid">
					<view v-for="action in quickActions" :key="action.id" class="action-item" :style="{ backgroundColor: action.color }" @click="navigateToAction(action)">
						<view class="action-text">
							<text class="action-title">{{ action.title }}</text>
							<text class="action-subtitle">{{ action.subtitle }}</text>
						</view>
						<image :src="action.icon" class="action-icon" mode="widthFix"></image>
					</view>
				</view>
			</view>

			<!-- 今日记录 -->
			<view class="content-card stats-card">
				<view class="card-title-bar">
					<uni-icons type="calendar" size="20" color="#8C8C8C"></uni-icons>
					<text class="card-title">今日记录</text>
				</view>
				<view class="stats-content">
					<view class="stat-item">
						<text class="stat-number">{{ todayStats.diaries }}</text>
						<text class="stat-label">篇日记</text>
					</view>
					<view class="stat-divider"></view>
					<view class="stat-item">
						<text class="stat-number">{{ todayStats.quotes }}</text>
						<text class="stat-label">条语录</text>
					</view>
					<view class="stat-divider"></view>
					<view class="stat-item">
						<text class="stat-number">{{ todayStats.growth }}</text>
						<text class="stat-label">次记录</text>
					</view>
				</view>
			</view>

			<!-- 最近动态 -->
			<view class="content-card recent-activities-card">
				<view class="card-title-bar">
					<uni-icons type="notification" size="20" color="#8C8C8C"></uni-icons>
					<text class="card-title">最近动态</text>
				</view>
				<view class="activity-list">
					<view v-if="recentActivities.length === 0" class="empty-state">
						<text>暂无动态</text>
					</view>
					<view v-for="activity in recentActivities" :key="activity.id" class="activity-item" @click="viewActivity(activity)">
						<view class="activity-icon-wrapper" :style="{backgroundColor: activity.bgColor}">
							<image :src="activity.icon" class="activity-icon" mode="widthFix"></image>
						</view>
						<view class="activity-text">
							<text class="activity-title" numberOfLines="1">{{ activity.title }}</text>
						</view>
						<text class="activity-time">{{ formatTime(activity.time) }}</text>
					</view>
				</view>
			</view>
			
			<!-- 底部占位 -->
			<view class="footer-placeholder"></view>
		</scroll-view>
		
		<!-- 底部悬浮按钮 -->
		<view class="main-action-button-wrapper">
			<view class="main-action-button" @click="enterMainApp">
				<text>开始记录成长点滴</text>
				<uni-icons type="arrowright" size="20" color="#fff"></uni-icons>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		mockBabyInfo,
		mockDiaries,
		mockQuotes
	} from '@/mock/mock-data.js'

	export default {
		name: 'Homepage',
		data() {
			return {
				babyInfo: {},
				quickActions: [{
					id: 'diary',
					title: '写日记',
					subtitle: '记录美好时光',
					icon: '/static/tabbar/diary-active.png', // 使用设计稿中的图标
					color: '#D4F7E8',
					path: '/pages/diary/create-diary'
				}, {
					id: 'quote',
					title: '记语录',
					subtitle: '童言稚语',
					icon: '/static/tabbar/growth-active.png', // 借用图标
					color: '#E0F3FF',
					path: '/pages/diary/diary?tab=quote'
				}, {
					id: 'growth',
					title: '成长记录',
					subtitle: '身高体重',
					icon: '/static/tabbar/ai-report-active.png', // 借用图标
					color: '#FFF6D1',
					path: '/pages/growth/growth'
				}, {
					id: 'report',
					title: 'AI报告',
					subtitle: '智能分析',
					icon: '/static/tabbar/profile-active.png', // 借用图标
					color: '#F0EAFE',
					path: '/pages/ai-report/ai-report'
				}],
				todayStats: {
					diaries: 2,
					quotes: 1,
					growth: 0
				},
				recentActivities: [{
					id: 1,
					title: '今天学会了新儿歌《小星星》',
					time: '2024-01-15T10:30:00.000Z',
					icon: '/static/tabbar/diary.png',
					bgColor: '#FFF0E1',
					type: 'diary'
				}, {
					id: 2,
					title: '“妈妈，我长大了要当太阳”',
					time: '2024-01-15T18:30:00.000Z',
					icon: '/static/tabbar/growth.png',
					bgColor: '#E0F3FF',
					type: 'quote'
				}, {
					id: 3,
					title: '身高测量：95.5cm',
					time: '2024-01-15T09:00:00.000Z',
					icon: '/static/tabbar/ai-report.png',
					bgColor: '#D4F7E8',
					type: 'growth'
				}]
			}
		},
		onLoad() {
			this.loadData();
		},
		methods: {
			loadData() {
				this.babyInfo = { ...mockBabyInfo
				}
			},
			getGreeting() {
				const hour = new Date().getHours()
				if (hour < 6) return '夜深了'
				if (hour < 9) return '早上好'
				if (hour < 12) return '上午好'
				if (hour < 14) return '中午好'
				if (hour < 18) return '下午好'
				if (hour < 22) return '晚上好'
				return '夜深了'
			},
			formatAge(dob) {
				if (!dob) return '请设置出生日期'
				const birthDate = new Date(dob)
				const now = new Date()
				let years = now.getFullYear() - birthDate.getFullYear()
				let months = now.getMonth() - birthDate.getMonth()
				if (months < 0) {
					years -= 1
					months += 12
				}
				if (years > 0) {
					return `${years}岁${months > 0 ? months + '个月' : ''}`
				} else {
					return `${months}个月`
				}
			},
			formatTime(timeStr) {
				const time = new Date(timeStr)
				const now = new Date()
				const diff = now - time
				const days = Math.floor(diff / 86400000)
				if (days > 0) return `${days}天前`
				const hours = Math.floor(diff / 3600000)
				if (hours > 0) return `${hours}小时前`
				const minutes = Math.floor(diff / 60000)
				if (minutes > 0) return `${minutes}分钟前`
				return '刚刚'
			},
			navigateToAction(action) {
				if (!action || !action.path) {
					console.error('Invalid action:', action);
					return;
				}
				const path = action.path;
				const tabBarPaths = [
					'/pages/home/home',
					'/pages/diary/diary',
					'/pages/growth/growth',
					'/pages/ai-report/ai-report',
					'/pages/profile/profile'
				];
				const basePath = path.split('?')[0];
				if (tabBarPaths.includes(basePath)) {
					if (path.includes('?tab=quote')) {
						uni.setStorageSync('diary_active_tab', 'quote');
					}
					uni.switchTab({
						url: basePath
					});
				} else {
					uni.navigateTo({
						url: path
					});
				}
			},
			viewActivity(activity) {
				const pageMap = {
					diary: '/pages/diary/diary',
					quote: '/pages/diary/diary',
					growth: '/pages/growth/growth'
				};
				if (pageMap[activity.type]) {
					uni.switchTab({
						url: pageMap[activity.type]
					});
				}
			},
			enterMainApp() {
				uni.switchTab({
					url: '/pages/diary/diary'
				})
			}
		}
	}
</script>

<style scoped>
	.home-container {
		background-color: #F8F8F8;
		min-height: 100vh;
		width: 100%;
		position: relative;
	}

	.header-background {
		background: linear-gradient(180deg, #8A75F3 0%, #A592F5 100%);
		height: 380rpx;
		border-radius: 0 0 60rpx 60rpx;
		padding: 0 40rpx;
		padding-top: var(--status-bar-height);
		box-sizing: border-box;
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 1;
	}

	.user-info-section {
		padding-top: 20rpx;
		color: #fff;
	}

	.greeting-text {
		font-size: 32rpx;
		opacity: 0.8;
		margin-bottom: 20rpx;
	}

	.user-details {
		display: flex;
		align-items: center;
	}

	.user-avatar {
		width: 110rpx;
		height: 110rpx;
		border-radius: 50%;
		border: 4rpx solid rgba(255, 255, 255, 0.5);
		margin-right: 24rpx;
	}

	.user-text {
		display: flex;
		flex-direction: column;
	}

	.user-name {
		font-size: 44rpx;
		font-weight: bold;
	}

	.user-age {
		font-size: 28rpx;
		opacity: 0.8;
		margin-top: 8rpx;
	}

	.main-content {
		position: fixed;
		top: 250rpx; /* header-background height - overlap */
		bottom: 180rpx; /* space for main action button */
		left: 0;
		right: 0;
		z-index: 2;
		padding: 0 30rpx;
		box-sizing: border-box;
	}

	.content-card {
		background-color: #fff;
		border-radius: 24rpx;
		padding: 30rpx;
		margin-bottom: 30rpx;
		box-shadow: 0 8rpx 30rpx rgba(180, 180, 180, 0.1);
	}

	.card-title-bar {
		display: flex;
		align-items: center;
		margin-bottom: 30rpx;
	}

	.card-title {
		font-size: 32rpx;
		font-weight: bold;
		color: #333;
		margin-left: 16rpx;
	}

	.action-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 24rpx;
	}

	.action-item {
		border-radius: 20rpx;
		padding: 24rpx;
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		height: 150rpx;
		box-sizing: border-box;
		position: relative;
	}
	
	.action-text {
		display: flex;
		flex-direction: column;
	}

	.action-title {
		font-size: 30rpx;
		font-weight: bold;
		color: #333;
	}

	.action-subtitle {
		font-size: 24rpx;
		color: #666;
		margin-top: 8rpx;
	}
	
	.action-icon {
		width: 60rpx;
		height: 60rpx;
		position: absolute;
		bottom: 16rpx;
		right: 16rpx;
	}

	.stats-content {
		display: flex;
		justify-content: space-around;
		align-items: center;
	}

	.stat-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		flex: 1;
	}

	.stat-number {
		font-size: 40rpx;
		font-weight: bold;
		color: #333;
	}

	.stat-label {
		font-size: 26rpx;
		color: #8C8C8C;
		margin-top: 8rpx;
	}

	.stat-divider {
		width: 2rpx;
		height: 60rpx;
		background-color: #F0F0F0;
	}

	.activity-list {
		display: flex;
		flex-direction: column;
		gap: 30rpx;
	}
	
	.empty-state {
		text-align: center;
		color: #999;
		padding: 40rpx 0;
	}

	.activity-item {
		display: flex;
		align-items: center;
	}

	.activity-icon-wrapper {
		width: 80rpx;
		height: 80rpx;
		border-radius: 20rpx;
		display: flex;
		justify-content: center;
		align-items: center;
		margin-right: 24rpx;
	}
	
	.activity-icon {
		width: 44rpx;
		height: 44rpx;
	}

	.activity-text {
		flex: 1;
		overflow: hidden;
	}

	.activity-title {
		font-size: 28rpx;
		color: #333;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.activity-time {
		font-size: 24rpx;
		color: #999;
		margin-left: 20rpx;
	}
	
	.footer-placeholder {
		height: 60rpx;
	}

	.main-action-button-wrapper {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		padding: 30rpx 60rpx;
		background-color: #F8F8F8;
		z-index: 10;
	}

	.main-action-button {
		background: linear-gradient(90deg, #FFB85A 0%, #FF826C 100%);
		color: #fff;
		height: 96rpx;
		border-radius: 48rpx;
		display: flex;
		justify-content: center;
		align-items: center;
		font-size: 32rpx;
		font-weight: bold;
		box-shadow: 0 10rpx 30rpx rgba(255, 158, 106, 0.3);
	}
</style>
