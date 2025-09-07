<template>
	<view class="ai-report-page">
		<!-- 导航栏 -->
		<!-- <view class="navbar">
			<view class="navbar-title">AI报告</view>
			<view class="navbar-menu" @click="showTopMenu">
				<uni-icons type="more-filled" size="24" color="#fff" />
			</view>
		</view> -->

		<view class="page-content">
			<!-- 手动生成报告 -->
			<view class="generate-card" @click="showDatePicker">
				<view class="card-left">
					<view class="card-title">
						<view class="title-icon">
							<uni-icons type="paperplane-filled" size="20" color="#fff" />
						</view>
						<text class="card-title-text">手动生成报告</text>
					</view>
					<text class="card-subtitle">选择时间范围，AI将为您生成专属的成长分析报告</text>
				</view>
				<button class="generate-btn">选择日期范围</button>
			</view>

			<!-- 报告列表 -->
			<view class="report-list">
				<view v-for="report in reports" :key="report._id" class="report-card" @click="viewReport(report)"
					@longpress="showReportMenu(report)">
					<view class="report-content">
						<view class="report-title">{{ report.title }}</view>
						<view class="report-period" v-if="report.start_date && report.end_date">
							{{ formatDateRange(report.start_date, report.end_date) }}
						</view>
						<view class="report-preview">
							{{ getPreviewText(report.content) }}
						</view>
					</view>
					<view class="report-aside">
						<view class="report-type-tag" :class="report.report_type">
							{{ report.report_type === 'manual' ? '手动' : '系统' }}
						</view>
						<uni-icons type="right" size="16" color="#ccc" />
					</view>
				</view>
			</view>

			<!-- 空状态 -->
			<view v-if="reports.length === 0" class="empty-state">
				<image src="/static/images/empty.png" class="empty-image" />
				<text class="empty-text">暂无AI报告</text>
				<text class="empty-tip">点击上方按钮生成第一份报告吧</text>
			</view>
		</view>


		<!-- 日期选择器 -->
		<uni-popup ref="datePopup" type="bottom" :safe-area="false">
			<view class="date-picker-popup" :class="{ fullscreen: fullScreenDatePopup }">
				<view class="popup-header">
					<text class="popup-title">选择报告时间范围</text>
					<text class="popup-close" @click="closeDatePicker">取消</text>
				</view>
				<view class="date-range">
					<picker 
						mode="date"
						:value="startDate"
						@change="onStartDateChange"
					>
						<view class="date-input">
							<text>开始日期</text>
							<text class="date-value">{{ startDate || '请选择' }}</text>
						</view>
					</picker>
					<picker 
						mode="date"
						:value="endDate"
						@change="onEndDateChange"
					>
						<view class="date-input">
							<text>结束日期</text>
							<text class="date-value">{{ endDate || '请选择' }}</text>
						</view>
					</picker>
				</view>
				<button 
					class="confirm-btn"
					:disabled="!startDate || !endDate"
					@click="generateReport"
				>
					生成报告
				</button>
			</view>
		</uni-popup>

		<!-- 加载提示 -->
		<uni-popup ref="loadingPopup" type="center">
			<view class="loading-popup">
				<uni-load-more status="loading" />
				<text class="loading-text">正在生成报告...</text>
			</view>
		</uni-popup>
	</view>
</template>

<script>
import { aiAPI } from '@/apis/ai.js'
import { getCurrentBabyId } from '@/common/utils.js'
import authMixin from '@/common/mixins/uni-auth-mixin.js'

export default {
  name: 'AiReportPage',
  mixins: [authMixin],
  data() {
    return {
      reports: [],
      startDate: '',
      endDate: '',
      fullScreenDatePopup: true,
      loading: false
    }
  },
  onLoad() {
    // 加载数据将在认证成功后执行
  },
  onShow() {
    // 页面显示时刷新数据（在认证成功后）
    if (this.isUserAuthenticated()) {
      this.loadAiReports()
    }
  },
  methods: {
    // 认证成功回调
    async onAuthSuccess() {
      console.log('✅ AI报告页面认证成功，加载数据')
      await this.loadAiReports()
    },
    // 加载AI报告列表
    async loadAiReports() {
      if (this.loading) return
      this.loading = true
      
      try {
        // 使用统一认证系统，不需要手动检查登录状态
        if (!this.isUserAuthenticated()) {
          console.log('⚠️ 用户未认证，跳过加载数据')
          return
        }
        
        const babyId = await getCurrentBabyId()
        const result = await aiAPI.getAiReports({
          baby_id: babyId,
          page: 1,
          limit: 50
        })
        
        if (result.success) {
          this.reports = result.data.list || []
        }
      } catch (error) {
        console.error('加载AI报告失败:', error)
        // 认证错误已由API层处理，这里只处理其他错误
        if (!error.message || !error.message.includes('用户未登录')) {
          uni.showToast({
            title: '加载AI报告失败',
            icon: 'none'
          })
        }
      } finally {
        this.loading = false
      }
    },
    
    showDatePicker() {
      this.$refs.datePopup.open()
    },
    
    closeDatePicker() {
      this.$refs.datePopup.close()
    },
    
    onStartDateChange(e) {
      this.startDate = e.detail.value
    },
    
    onEndDateChange(e) {
      this.endDate = e.detail.value
    },
    
    async generateReport() {
      if (!this.startDate || !this.endDate) {
        uni.showToast({
          title: '请选择完整的时间范围',
          icon: 'none'
        })
        return
      }
      
      if (new Date(this.startDate) > new Date(this.endDate)) {
        uni.showToast({
          title: '开始日期不能晚于结束日期',
          icon: 'none'
        })
        return
      }
      
      try {
        // 使用统一认证系统检查登录状态
        const isAuthenticated = await this.ensureLoggedIn('请先登录后再生成AI报告')
        if (!isAuthenticated) {
          return
        }
        
        this.closeDatePicker()
        this.$refs.loadingPopup.open()
        
        const babyId = await getCurrentBabyId()
        const result = await aiAPI.generateAiReport({
          baby_id: babyId,
          start_date: this.startDate,
          end_date: this.endDate
        })
        
        this.$refs.loadingPopup.close()
        
        if (result.success) {
          uni.showToast({
            title: '报告生成成功',
            icon: 'success'
          })
          
          // 重新加载数据
          this.loadAiReports()
          
          // 重置日期
          this.startDate = ''
          this.endDate = ''
        }
      } catch (error) {
        this.$refs.loadingPopup.close()
        console.error('生成AI报告失败:', error)
        uni.showToast({
          title: error.message || '生成报告失败',
          icon: 'none'
        })
      }
    },
    
    viewReport(report) {
      uni.navigateTo({
        url: `/pages/ai-report/report-detail?id=${report._id}`
      })
    },
    
    showReportMenu(report) {
      uni.showActionSheet({
        itemList: ['查看详情', '分享报告', '删除报告'],
        success: (res) => {
          const actionIndex = res.tapIndex
          if (actionIndex === 0) {
            this.viewReport(report)
          } else if (actionIndex === 1) {
            this.shareReport(report)
          } else if (actionIndex === 2) {
            this.deleteReport(report)
          }
        }
      })
    },
    
    shareReport(report) {
      // #ifdef MP-WEIXIN
      uni.showShareMenu({
        withShareTicket: true
      })
      // #endif
      
      // #ifndef MP-WEIXIN
      uni.showToast({
        title: '分享功能开发中',
        icon: 'none'
      })
      // #endif
    },
    
    deleteReport(report) {
      uni.showModal({
        title: '确认删除',
        content: '确定要删除这份AI报告吗？删除后无法恢复。',
        success: async (res) => {
          if (res.confirm) {
            try {
              uni.showLoading({ title: '删除中...' })
              const result = await aiAPI.deleteAiReport({
                report_id: report._id
              })
              
              if (result.success) {
                uni.showToast({ title: '删除成功', icon: 'success' })
                this.loadAiReports() // 重新加载数据
              }
            } catch (error) {
              console.error('删除AI报告失败:', error)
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
    
    formatDate(dateStr) {
      const date = new Date(dateStr)
      return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`
    },
    
    formatDateRange(startDate, endDate) {
      return `${this.formatDate(startDate)} - ${this.formatDate(endDate)}`
    },
    
    getPreviewText(content) {
      // 移除Markdown标记，获取纯文本预览
      const plainText = content.replace(/[#*\[\]()]/g, '').trim()
      return plainText.length > 50 ? plainText.substring(0, 50) + '...' : plainText
    }
  }
}
</script>

<style scoped>
	.ai-report-page {
		min-height: 100vh;
		background-color: #F4F6F9;
	}

	.navbar {
		/* background: linear-gradient(135deg, #7B68EE 0%, #5F4B8B 100%);
		color: white;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 88rpx 20rpx 30rpx;
		font-size: 36rpx;
		font-weight: bold;
		position: sticky;
		top: 0;
		z-index: 10; */
	}

	.navbar-title {
		flex: 1;
		text-align: center;
	}

	.navbar-menu {
		position: absolute;
		right: 30rpx;
		top: 50%;
		transform: translateY(20rpx);
	}

	.page-content {
		padding: 20rpx 30rpx;
	}

	.generate-card {
		background: linear-gradient(135deg, #8A78F5 0%, #6C5CE7 100%);
		border-radius: 24rpx;
		padding: 40rpx;
		color: white;
		margin-bottom: 40rpx;
		box-shadow: 0 12rpx 30rpx rgba(123, 104, 238, 0.3);
	}

	.card-title {
		display: flex;
		align-items: center;
		gap: 16rpx;
		font-size: 34rpx;
		font-weight: bold;
		margin-bottom: 16rpx;
}
.card-title-text{color:#fff;}

	.title-icon {
		background: rgba(255, 255, 255, 0.2);
		width: 48rpx;
		height: 48rpx;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.card-subtitle {
		font-size: 26rpx;
		color: #ffffff;
		opacity: 0.9;
		margin-bottom: 30rpx;
		display: block;
	}

	.generate-btn {
		background: rgba(255, 255, 255, 0.2);
		color: white;
		font-size: 30rpx;
		border-radius: 36rpx;
		height: 72rpx;
		line-height: 72rpx;
		border: 1px solid rgba(255, 255, 255, 0.3);
	}
	.generate-btn::after {
		border: none;
	}

	.report-list {
		display: flex;
		flex-direction: column;
		gap: 24rpx;
	}

	.report-card {
		background: #fff;
		border-radius: 24rpx;
		padding: 40rpx;
		box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.05);
		display: flex;
		align-items: center;
		justify-content: space-between;
		transition: transform 0.2s ease;
	}
	.report-card:active {
		transform: scale(0.98);
	}

	.report-content {
		flex: 1;
		margin-right: 20rpx;
	}

	.report-title {
		font-size: 32rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 12rpx;
	}

	.report-period {
		font-size: 24rpx;
		color: #999;
		margin-bottom: 20rpx;
		display: block;
	}

	.report-preview {
		font-size: 28rpx;
		color: #666;
		line-height: 1.6;
		overflow: hidden;
		text-overflow: ellipsis;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
	}

	.report-aside {
		display: flex;
		align-items: center;
		gap: 16rpx;
	}

	.report-type-tag {
		padding: 8rpx 16rpx;
		border-radius: 30rpx;
		font-size: 24rpx;
		font-weight: 500;
	}

	.report-type-tag.manual {
		background-color: #E6F7FF;
		color: #1890FF;
	}
	
	.report-type-tag.system {
		background-color: #E6FFFB;
		color: #13C2C2;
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

	.date-picker-popup {
		background-color: #fff;
		border-radius: 20rpx 20rpx 0 0;
		padding: 40rpx;
	}
	.date-picker-popup.fullscreen {
		height: 100vh;
		border-radius: 0;
		padding-bottom: calc(40rpx + env(safe-area-inset-bottom));
		padding-bottom: calc(40rpx + constant(safe-area-inset-bottom));
	}

	.popup-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 40rpx;
	}

	.popup-title {
		font-size: 36rpx;
		font-weight: bold;
		color: #333;
	}

	.popup-close {
		font-size: 32rpx;
		color: #666;
	}

	.date-range {
		margin-bottom: 40rpx;
	}

	.date-input {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 30rpx 0;
		border-bottom: 1px solid #eee;
		font-size: 32rpx;
	}

	.date-value {
		color: #7B68EE;
	}

	.confirm-btn {
		width: 100%;
		background: #7B68EE;
		color: #fff;
		border: none;
		border-radius: 44rpx;
		height: 88rpx;
		line-height: 88rpx;
		padding: 0;
		font-size: 32rpx;
		font-weight: bold;
	}

	.confirm-btn[disabled] {
		background-color: #ccc;
	}

	.loading-popup {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		background-color: rgba(255,255,255,0.9);
		border-radius: 16rpx;
		padding: 60rpx 40rpx;
	}

	.loading-text {
		font-size: 28rpx;
		color: #666;
		margin-top: 20rpx;
	}
</style>