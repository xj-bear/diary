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
	import { diaryAPI, quoteAPI } from '@/apis/diary.js'
	import { getCurrentBabyId } from '@/common/utils.js'
	import authMixin from '@/common/mixins/uni-auth-mixin.js'
	import DiaryList from './components/diary-list.vue'
	import QuoteInput from './components/quote-input.vue'
	import QuoteList from './components/quote-list.vue'
	import FabButton from '@/components/fab-button.vue'

	export default {
		name: 'DiaryPage',
		mixins: [authMixin],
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
				editingQuote: null,
				loading: false
			}
		},
		onLoad(options) {
			if (options && options.tab) {
				this.activeTab = options.tab
			}
			// 加载数据将在onAuthSuccess中执行
		},
		onShow() {
			const storedTab = uni.getStorageSync('diary_active_tab')
			if (storedTab) {
				this.activeTab = storedTab
				uni.removeStorageSync('diary_active_tab')
			}
			// 页面显示时刷新数据（在认证成功后）
			if (this.isUserAuthenticated()) {
				this.loadAllData()
			}
		},
		methods: {
			// 认证成功回调
			async onAuthSuccess() {
				console.log('🧪 DEBUG: diary.vue onAuthSuccess方法被调用')
				
				// 手动检查token状态
				const token1 = uni.getStorageSync('uni_id_token')
				const token2 = uni.getStorageSync('unicloud_token')
				console.log('🧪 DEBUG: uni_id_token =', token1 ? '存在' : '不存在')
				console.log('🧪 DEBUG: unicloud_token =', token2 ? '存在' : '不存在')
				
				console.log('✅ 日记页面认证成功，加载数据')
				await this.loadAllData()
			},
			
			// 加载所有数据
			async loadAllData() {
				await Promise.all([
					this.loadDiariesData(),
					this.loadQuotesData()
				])
			},
			
			switchTab(tab) {
				this.activeTab = tab
			},
			
			async loadDiariesData() {
				if (this.loading) return
				this.loading = true
				
				try {
					// 使用新的认证系统，不需要手动检查登录状态
					if (!this.isUserAuthenticated()) {
						console.log('⚠️ 用户未认证，跳过加载日记数据')
						return
					}
									
					console.log('🧪 DEBUG: 开始加载日记数据')
					
					const babyId = await getCurrentBabyId()
					const result = await diaryAPI.getDiaries({
						baby_id: babyId,
						page: 1,
						limit: 50
					})
					
					if (result.success) {
						this.diaries = result.data.list || []
						console.log('✅ 日记数据加载成功，数量:', this.diaries.length)
					}
				} catch (error) {
					console.error('加载日记列表失败:', error)
					// 认证错误已由API层处理，这里只处理其他错误
					if (!error.message || !error.message.includes('用户未登录')) {
						uni.showToast({
							title: '加载日记失败',
							icon: 'none'
						})
					}
				} finally {
					this.loading = false
				}
			},
			
			async loadQuotesData() {
				if (this.loading) return
				this.loading = true
				
				try {
					// 使用新的认证系统，不需要手动检查登录状态
					if (!this.isUserAuthenticated()) {
						console.log('⚠️ 用户未认证，跳过加载语录数据')
						return
					}
					
					const babyId = await getCurrentBabyId()
					const result = await quoteAPI.getQuotes({
						baby_id: babyId,
						page: 1,
						limit: 50
					})
					
					if (result.success) {
						this.quotes = result.data.list || []
						console.log('✅ 语录数据加载成功，数量:', this.quotes.length)
					}
				} catch (error) {
					console.error('加载语录列表失败:', error)
					// 认证错误已由API层处理，这里只处理其他错误
					if (!error.message || !error.message.includes('用户未登录')) {
						uni.showToast({
							title: '加载语录失败',
							icon: 'none'
						})
					}
				} finally {
					this.loading = false
				}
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
			
			async deleteDiary(diary) {
				uni.showModal({
					title: '确认删除',
					content: '确定要删除这条日记吗？',
					success: async (res) => {
						if (res.confirm) {
							try {
								uni.showLoading({ title: '删除中...' })
								const result = await diaryAPI.deleteDiary({
									diary_id: diary._id
								})
								
								if (result.success) {
									uni.showToast({ title: '删除成功', icon: 'success' })
									this.loadDiariesData() // 重新加载数据
								}
							} catch (error) {
								console.error('删除日记失败:', error)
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
			aiSummary(diary) {
				uni.showToast({
					title: 'AI总结功能开发中',
					icon: 'none'
				})
			},
			addQuote(quote) {
				// 不再手动添加到数组，而是重新加载数据
				this.loadQuotesData()
			},
			
			editQuote(quote) {
				this.editingQuote = { ...quote }
			},
			
			updateQuote(payload) {
				// 重新加载数据以确保同步
				this.loadQuotesData()
				this.editingQuote = null
			},
			
			async deleteQuote(quote) {
				uni.showModal({
					title: '确认删除',
					content: '确定要删除这条语录吗？',
					success: async (res) => {
						if (res.confirm) {
							try {
								uni.showLoading({ title: '删除中...' })
								const result = await quoteAPI.deleteQuote({
									quote_id: quote._id
								})
								
								if (result.success) {
									uni.showToast({ title: '删除成功', icon: 'success' })
									this.loadQuotesData() // 重新加载数据
								}
							} catch (error) {
								console.error('删除语录失败:', error)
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