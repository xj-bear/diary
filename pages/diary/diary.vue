<template>
	<view class="diary-container">
		<!-- Tab切换 -->
		<view class="tab-header-wrapper">
			<view class="tab-header">
				<view class="tab-item" :class="{ active: activeTab === 'diary' }" @click="switchTab('diary')">
					幼儿园日记
				</view>
				<view class="tab-item" :class="{ active: activeTab === 'quote' }" @click="switchTab('quote')">
					经典语录
				</view>
			</view>
		</view>

		<!-- 内容区域 -->
		<scroll-view class="tab-content" :scroll-y="true">
			<view v-if="activeTab === 'diary'" class="diary-content">
				<diary-list :diaries="diaries" @edit="editDiary" @delete="deleteDiary" @ai-summary="aiSummary" />
			</view>

			<view v-if="activeTab === 'quote'" class="quote-content">
				<quote-input :editing="!!editingQuote" :editing-id="editingQuote?._id" :value-content="editingQuote?.content || ''" :value-images="editingQuote?.image_urls || []" @add="addQuote" @update="updateQuote" />
				<quote-list :quotes="quotes" @edit="editQuote" @delete="deleteQuote" />
			</view>
			
			<!-- 底部占位符，防止内容被tabbar遮挡 -->
			<view class="safe-area-bottom"></view>
		</scroll-view>

		<!-- 悬浮按钮 -->
		<fab-button v-if="activeTab === 'diary'" icon="plus" @click="createDiary" />
	</view>
</template>

<script>
	// import { mockDiaries, mockQuotes } from "@/mock/mock-data.js" // 已清空，准备使用真实API
	import DiaryList from './components/diary-list.vue'
	import QuoteInput from './components/quote-input.vue'
	import QuoteList from './components/quote-list.vue'
	import FabButton from '@/components/fab-button.vue'

	export default {
		name: 'DiaryPage',
		components: {
			DiaryList,
			QuoteInput,
			QuoteList,
			FabButton
		},
		data() {
			return {
				activeTab: 'diary',
				diaries: [],
				quotes: [],
				editingQuote: null
			}
		},
		onLoad(options) {
			if (options && options.tab) {
				this.activeTab = options.tab
			}
			this.loadMockData()
		},
		onShow() {
			const storedTab = uni.getStorageSync('diary_active_tab')
			if (storedTab) {
				this.activeTab = storedTab
				uni.removeStorageSync('diary_active_tab')
			}
		},
		methods: {
			switchTab(tab) {
				this.activeTab = tab
			},
			loadMockData() {
				// this.diaries = mockDiaries
				// this.quotes = mockQuotes
			},
			createDiary() {
				uni.navigateTo({
					url: '/pages/diary/create-diary'
				})
			},
			editDiary(diary) {
				uni.navigateTo({
					url: `/pages/diary/edit-diary?id=${diary._id}`
				})
			},
			deleteDiary(diary) {
				uni.showModal({
					title: '确认删除',
					content: '确定要删除这条日记吗？',
					success: (res) => {
						if (res.confirm) {
							const index = this.diaries.findIndex(item => item._id === diary._id)
							if (index > -1) {
								this.diaries.splice(index, 1)
								uni.showToast({
									title: '删除成功',
									icon: 'success'
								})
							}
						}
					}
				})
			},
			aiSummary(diary) {
				uni.showToast({
					title: 'AI总结功能开发中',
					icon: 'none'
				})
			},
			addQuote(quote) {
				this.quotes.unshift({
					_id: 'quote_' + Date.now(),
					content: quote.content,
					image_urls: quote.image_urls || [],
					create_date: new Date().toISOString()
				})
				uni.showToast({
					title: '添加成功',
					icon: 'success'
				})
			},
			editQuote(quote) {
				this.editingQuote = { ...quote }
			},
			updateQuote(payload) {
				const idx = this.quotes.findIndex(i => i._id === payload._id)
				if (idx > -1) {
					this.quotes.splice(idx, 1, {
						...this.quotes[idx],
						content: payload.content,
						image_urls: payload.image_urls
					})
					this.editingQuote = null
					uni.showToast({ title: '更新成功', icon: 'success' })
				}
			},
			deleteQuote(quote) {
				uni.showModal({
					title: '确认删除',
					content: '确定要删除这条语录吗？',
					success: (res) => {
						if (res.confirm) {
							const index = this.quotes.findIndex(item => item._id === quote._id)
							if (index > -1) {
								this.quotes.splice(index, 1)
								uni.showToast({
									title: '删除成功',
									icon: 'success'
								})
							}
						}
					}
				})
			}
		}
	}
</script>

<style scoped>
	.diary-container {
		display: flex;
		flex-direction: column;
		height: 100vh;
		background-color: #F8F8F8;
		overflow-x: hidden;
		box-sizing: border-box;
	}

	.tab-header-wrapper {
		padding: 20rpx 30rpx;
		background-color: #F8F8F8;
		border-bottom: 1rpx solid #F0F0F0;
	}

	.tab-header {
		display: flex;
		background-color: #fff;
		border-radius: 18rpx;
		padding: 8rpx;
		box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
	}

	.tab-item {
		flex: 1;
		text-align: center;
		padding: 18rpx 0;
		font-size: 30rpx;
		color: #666;
		border-radius: 14rpx;
		transition: all 0.3s ease;
		font-weight: 500;
	}

	.tab-item.active {
		background: linear-gradient(135deg, #8A75F3, #9370DB);
		color: #fff;
		font-weight: bold;
		box-shadow: 0 6rpx 20rpx rgba(138, 117, 243, 0.3);
	}

	.tab-content {
		flex: 1;
		overflow-y: auto;
		overflow-x: hidden;
		padding: 0 30rpx;
		box-sizing: border-box;
	}
	
	.safe-area-bottom {
		height: 40rpx;
	}
</style>