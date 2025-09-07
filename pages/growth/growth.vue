<template>
	<view class="growth-page">
		<!-- 导航栏 -->
		<!-- <view class="navbar">
			<view class="navbar-title">成长记录</view>
		</view> -->

		<view class="page-content">
			<!-- 快速录入卡片 -->
			<view class="card-container">
				<view class="card-header">
					<view class="card-title">
						<view class="title-icon-wrapper icon-add">
							<uni-icons type="plus" size="20" color="#fff" />
						</view>
						<text>快速记录</text>
					</view>
				</view>
				<growth-form :record-types="recordTypes" @save="saveRecord" />
			</view>

			<!-- 成长趋势卡片 -->
			<view class="card-container">
				<view class="card-header">
					<view class="card-title">
						<view class="title-icon-wrapper icon-trend">
							<uni-icons type="paperplane" size="20" color="#fff" />
						</view>
						<text>成长趋势</text>
					</view>
				</view>
				<view class="chart-wrapper">
					<growth-chart :records="records" :record-types="recordTypes" :view-type="chartView" />
				</view>
			</view>

			<!-- 历史记录卡片 -->
			<view class="card-container">
				<view class="card-header">
					<view class="card-title">
						<view class="title-icon-wrapper icon-history">
							<uni-icons type="list" size="20" color="#fff" />
						</view>
						<text>历史记录</text>
					</view>
					<view class="card-actions">
						<button class="action-btn" @click="gotoHistoryCalendar">
							<uni-icons type="calendar" size="20" color="#666" />
						</button>
					</view>
				</view>

				<view v-if="records.length === 0" class="empty-state">
					<image src="/static/images/empty.png" class="empty-image" />
					<text class="empty-text">还没有成长记录</text>
					<text class="empty-tip">开始记录宝贝的成长数据吧</text>
				</view>

				<view v-else class="history-list">
					<view v-for="(record, index) in sortedRecords" :key="record._id" class="record-item"
						@click="viewRecord(record)" @longpress="showRecordMenu(record, index)">
						<view class="record-left">
							<view class="record-date">{{ formatDate(record.record_date, 'yyyy.MM.dd') }}</view>
							<view class="record-time">{{ formatTime(record.record_date) }}</view>
						</view>
						<view class="record-right">
							<view v-for="(value, key) in record.records" :key="key" class="record-metric">
								<view class="metric-dot" :style="{ backgroundColor: getMetricColor(key) }"></view>
								<view class="metric-value-group">
									<text class="metric-value">{{ value }}{{ getTypeUnitByKey(key) }}</text>
									<text class="metric-label">{{ getTypeLabelByKey(key) }}</text>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { growthAPI } from '@/apis/growth.js'
	import { getCurrentBabyId } from '@/common/utils.js'
	import authMixin from '@/common/mixins/uni-auth-mixin.js'
	import GrowthForm from './components/growth-form.vue'
	import GrowthChart from './components/growth-chart.vue'

	export default {
		name: 'GrowthPage',
		mixins: [authMixin],
		components: {
			GrowthForm,
			GrowthChart
		},
		data() {
			return {
				recordTypes: [],
				records: [],
				chartView: 'line', // 'line' or 'bar'
				sortOrder: 'desc', // 'asc' or 'desc'
				loading: false
			}
		},
		computed: {
			sortedRecords() {
				return [...this.records].sort((a, b) => {
					const dateA = new Date(a.record_date)
					const dateB = new Date(b.record_date)
					return this.sortOrder === 'desc' ? dateB - dateA : dateA - dateB
				})
			}
		},
		onLoad() {
			// 加载数据将在onAuthSuccess中执行
			this.loadRecordTypes()
		},
		onShow() {
			// 页面显示时刷新数据（在认证成功后）
			if (this.isUserAuthenticated()) {
				this.loadGrowthRecords()
			}
		},
		methods: {
			// 认证成功回调
			async onAuthSuccess() {
				console.log('✅ 成长页面认证成功，加载数据')
				await this.loadGrowthRecords()
			},
		// 加载成长记录类型
		async loadRecordTypes() {
			if (this.loading) return
			this.loading = true
			
			try {
				const result = await growthAPI.getRecordTypes()
				if (result.success) {
					this.recordTypes = result.data.types || []
				}
			} catch (error) {
				console.error('加载记录类型失败:', error)
				uni.showToast({
					title: '加载记录类型失败',
					icon: 'none'
				})
			} finally {
				this.loading = false
			}
		},
		
		// 加载成长记录数据
		async loadGrowthRecords() {
			if (this.loading) return
			this.loading = true
			
			try {
				// 使用新的认证系统，不需要手动检查登录状态
				if (!this.isUserAuthenticated()) {
					console.log('⚠️ 用户未认证，跳过加载成长记录')
					return
				}
				
				const babyId = await getCurrentBabyId()
				const result = await growthAPI.getGrowthRecords({
					baby_id: babyId,
					page: 1,
					limit: 100
				})
				
				if (result.success) {
					this.records = result.data.list || []
					console.log('✅ 成长记录数据加载成功，数量:', this.records.length)
				}
			} catch (error) {
				console.error('加载成长记录失败:', error)
				// 认证错误已由API层处理，这里只处理其他错误
				if (!error.message || !error.message.includes('用户未登录')) {
					uni.showToast({
						title: '加载成长记录失败',
						icon: 'none'
					})
				}
			} finally {
				this.loading = false
			}
		},

		async saveRecord(recordData) {
			try {
				// 使用新的认证系统检查登录状态
				const isAuthenticated = await this.ensureLoggedIn('请先登录后再添加成长记录')
				if (!isAuthenticated) {
					return
				}
				
				uni.showLoading({ title: '保存中...' })
				
				const babyId = await getCurrentBabyId()
				const result = await growthAPI.createGrowthRecord({
					baby_id: babyId,
					records: recordData.records,
					record_date: recordData.date
				})
				
				uni.hideLoading()
				
				if (result.success) {
					uni.showToast({
						title: '保存成功',
						icon: 'success'
					})
					// 重新加载数据
					this.loadGrowthRecords()
				}
			} catch (error) {
				uni.hideLoading()
				console.error('保存成长记录失败:', error)
				// 认证错误已由API层处理，这里只处理其他错误
				if (!error.message || !error.message.includes('用户未登录')) {
					uni.showToast({
						title: '保存失败',
						icon: 'none'
					})
				}
			}
		},

		toggleChartView() {
			this.chartView = this.chartView === 'line' ? 'bar' : 'line'
		},

		toggleSortOrder() {
			this.sortOrder = this.sortOrder === 'desc' ? 'asc' : 'desc'
		},

		showRecordMenu(record, index) {
			uni.showActionSheet({
				itemList: ['查看详情', '编辑', '删除'],
				success: (res) => {
					const actionIndex = res.tapIndex
					if (actionIndex === 0) {
						this.viewRecord(record)
					} else if (actionIndex === 1) {
						this.editRecord(record)
					} else if (actionIndex === 2) {
						this.deleteRecord(record)
					}
				}
			})
		},

		viewRecord(record) {
			// 查看记录详情
			uni.showModal({
				title: '记录详情',
				content: `日期：${this.formatDate(record.record_date)}\n${Object.entries(record.records).map(([key, value]) => `${this.getTypeLabelByKey(key)}: ${value}${this.getTypeUnitByKey(key)}`).join('\n')}`,
				showCancel: false
			})
		},

		editRecord(record) {
			uni.showToast({
				title: '编辑功能开发中',
				icon: 'none'
			})
		},

		async deleteRecord(record) {
			uni.showModal({
				title: '确认删除',
				content: '确定要删除这条记录吗？',
				success: async (res) => {
					if (res.confirm) {
						try {
							uni.showLoading({ title: '删除中...' })
							const result = await growthAPI.deleteGrowthRecord({
								record_id: record._id
							})
							
							if (result.success) {
								uni.showToast({ title: '删除成功', icon: 'success' })
								this.loadGrowthRecords() // 重新加载数据
							}
						} catch (error) {
							console.error('删除成长记录失败:', error)
							uni.showToast({
								title: '删除失败',
								icon: 'none'
							})
						} finally {
							uni.hideLoading()
						}
					}
				}
			})
		},

		formatDate(dateStr, format = 'yyyy.MM.dd') {
			const date = new Date(dateStr)
			const year = date.getFullYear()
			const month = String(date.getMonth() + 1).padStart(2, '0')
			const day = String(date.getDate()).padStart(2, '0')

			if (format === 'yyyy.MM.dd') {
				return `${year}.${month}.${day}`
			}
			return `${year}-${month}-${day}`
		},

		getTypeLabelByKey(key) {
			const type = this.recordTypes.find(t => t.key === key)
			return type ? type.label : key
		},

		getTypeUnitByKey(key) {
			const type = this.recordTypes.find(t => t.key === key)
			return type ? type.unit : ''
		},

		getMetricEmoji(key) {
			const emojiMap = {
				height: '📏',
				weight: '⚖️',
				head_circumference: '🎯',
				teeth: '🦷'
			}
			return emojiMap[key] || '📊'
		},

		formatTime(dateStr) {
			const date = new Date(dateStr)
			return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
		},

		getMetricColor(key) {
			const colorMap = {
				height: '#A9A4FF', // 紫色
				weight: '#84D9FF', // 蓝色
				head_circumference: '#FFC48C', // 橙色
				teeth: '#94E0A7' // 绿色
			};
			return colorMap[key] || '#cccccc';
		},

		gotoHistoryCalendar() {
			uni.showToast({
				title: '日历视图开发中',
				icon: 'none'
			});
		}
	}
}
</script>

<style scoped>
.growth-page {
	min-height: 100vh;
	background-color: #F4F6F9;
	position: relative;
	overflow-x: hidden;
}

.navbar {
	/* background: linear-gradient(135deg, #7B68EE 0%, #5F4B8B 100%);
	color: white;
	text-align: center;
	padding: 88rpx 20rpx 30rpx;
	font-size: 36rpx;
	font-weight: bold;
	position: sticky;
	top: 0;
	z-index: 10; */
}

.page-content {
	padding: 30rpx;
	/* margin-top: -20rpx; */
	position: relative;
	z-index: 1;
}


/* 卡片通用样式 */
.card-container {
	background: #fff;
	border-radius: 24rpx;
	padding: 32rpx;
	margin-bottom: 30rpx;
	box-shadow: 0 12rpx 40rpx rgba(123, 104, 238, 0.08);
	position: relative;
	overflow: hidden;
}

.card-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 30rpx;
}

.card-title {
	display: flex;
	align-items: center;
	gap: 16rpx;
	font-size: 34rpx;
	font-weight: bold;
	color: #333;
}

.title-icon-wrapper {
	width: 52rpx;
	height: 52rpx;
	border-radius: 12rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
}

.title-icon-wrapper.icon-add {
	background: linear-gradient(135deg, #7B68EE, #9370DB);
}

.title-icon-wrapper.icon-trend {
	background: linear-gradient(135deg, #48c6ef, #6f86d6);
}

.title-icon-wrapper.icon-history {
	background: linear-gradient(135deg, #f093fb, #f5576c);
}


.card-actions {
	display: flex;
	gap: 10rpx;
}

.action-btn {
	width: 64rpx;
	height: 64rpx;
	border-radius: 50%;
	background: #f0f0f0;
	border: none;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 0;
	margin: 0;
	transition: all 0.2s ease;
}

.action-btn:active {
	transform: scale(0.9);
	background: #e0e0e0;
}

.chart-wrapper {
	padding: 0;
	min-height: 400rpx;
}

/* 空状态 */
.empty-state {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 80rpx 40rpx;
	text-align: center;
}

.empty-image {
	width: 180rpx;
	height: 180rpx;
	margin-bottom: 30rpx;
	opacity: 0.6;
}

.empty-text {
	font-size: 30rpx;
	color: #666;
	margin-bottom: 15rpx;
}

.empty-tip {
	font-size: 26rpx;
	color: #999;
}

/* 历史记录列表 */
.history-list {
	padding: 0;
}

.record-item {
	display: flex;
	align-items: center;
	padding: 40rpx 10rpx;
	border-bottom: 1px solid #f0f0f0;
	transition: all 0.2s ease;
}

.record-item:last-child {
	border-bottom: none;
}

.record-item:active {
	background-color: #f9f9f9;
}

.record-left {
	flex-shrink: 0;
	margin-right: 30rpx;
	text-align: left;
}


.record-date {
	font-size: 28rpx;
	font-weight: 500;
	color: #333;
}

.record-time {
	font-size: 24rpx;
	color: #999;
}

.record-right {
	flex: 1;
	display: flex;
	justify-content: space-around;
	align-items: center;
}

.record-metric {
	display: flex;
	align-items: center;
	gap: 12rpx;
}

.metric-dot {
	width: 16rpx;
	height: 16rpx;
	border-radius: 50%;
}

.metric-value-group {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
}

.metric-value {
	font-size: 30rpx;
	font-weight: bold;
	color: #333;
}

.metric-label {
	font-size: 24rpx;
	color: #888;
}
</style>