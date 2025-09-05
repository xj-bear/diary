<template>
  <view class="ai-report-page">
    <!-- 背景装饰 -->
    <view class="bg-decoration">
      <view class="decoration-circle circle-1"></view>
      <view class="decoration-circle circle-2"></view>
      <view class="decoration-circle circle-3"></view>
    </view>


    <!-- 生成报告按钮 -->
    <view class="generate-section">
      <button 
        class="generate-btn"
        @click="showDatePicker"
      >
        手动生成报告
      </button>
    </view>

    <!-- 报告列表 -->
    <view class="report-list">
      <view 
        v-for="report in reports"
        :key="report._id"
        class="report-item"
        @click="viewReport(report)"
        @longpress="showReportMenu(report)"
      >
        <view class="report-header">
          <view class="report-title">{{ report.title }}</view>
          <view class="report-type">
            <text class="type-tag" :class="{ manual: report.report_type === 'manual' }">
              {{ report.report_type === 'manual' ? '手动' : '系统' }}
            </text>
          </view>
        </view>
        <view class="report-info">
          <text class="report-date">{{ formatDate(report.create_date) }}</text>
          <text class="report-period" v-if="report.start_date && report.end_date">
            {{ formatDateRange(report.start_date, report.end_date) }}
          </text>
        </view>
        <view class="report-preview">
          {{ getPreviewText(report.content) }}
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view v-if="reports.length === 0" class="empty-state">
      <view class="empty-icon">🤖</view>
      <text class="empty-text">暂无AI报告</text>
      <text class="empty-tip">点击上方按钮生成第一份报告吧</text>
    </view>

    <!-- 日期选择器 -->
    <uni-popup ref="datePopup" type="bottom">
      <view class="date-picker-popup">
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
import { mockAiReports } from '@/mock/mock-data.js'

export default {
  name: 'AiReportPage',
  data() {
    return {
      reports: [],
      startDate: '',
      endDate: ''
    }
  },
  onLoad() {
    this.loadMockData()
  },
  methods: {
    
    loadMockData() {
      this.reports = mockAiReports.sort((a, b) => 
        new Date(b.create_date) - new Date(a.create_date)
      )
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
    
    generateReport() {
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
      
      this.closeDatePicker()
      this.$refs.loadingPopup.open()
      
      // 模拟生成报告
      setTimeout(() => {
        const newReport = {
          _id: 'report_' + Date.now(),
          title: `${this.formatDate(this.startDate)}至${this.formatDate(this.endDate)}成长报告`,
          content: '# 成长亮点\n\n本期小芝麻在各方面都有显著进步...',
          report_type: 'manual',
          start_date: this.startDate,
          end_date: this.endDate,
          create_date: new Date().toISOString()
        }
        
        this.reports.unshift(newReport)
        this.$refs.loadingPopup.close()
        
        uni.showToast({
          title: '报告生成成功',
          icon: 'success'
        })
        
        // 重置日期
        this.startDate = ''
        this.endDate = ''
      }, 2000)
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
        content: '确定要删除这份报告吗？删除后无法恢复。',
        success: (res) => {
          if (res.confirm) {
            const index = this.reports.findIndex(item => item._id === report._id)
            if (index > -1) {
              this.reports.splice(index, 1)
              uni.showToast({
                title: '删除成功',
                icon: 'success'
              })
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
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
  padding: 20rpx;
}

/* 背景装饰 */
.bg-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
  z-index: 0;
}

.decoration-circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
}

.circle-1 {
  width: 300rpx;
  height: 300rpx;
  top: -150rpx;
  right: -100rpx;
  animation: float 6s ease-in-out infinite;
}

.circle-2 {
  width: 200rpx;
  height: 200rpx;
  top: 40%;
  left: -50rpx;
  animation: float 4s ease-in-out infinite reverse;
}

.circle-3 {
  width: 150rpx;
  height: 150rpx;
  bottom: 20%;
  right: 100rpx;
  animation: float 5s ease-in-out infinite;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0px) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(180deg);
  }
}

/* 页面头部 */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 10rpx;
  position: relative;
  z-index: 1;
  margin-bottom: 20rpx;
}

.home-btn {
  width: 80rpx;
  height: 80rpx;
  border-radius: 40rpx;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.home-btn:active {
  transform: scale(0.95);
  background: rgba(255, 255, 255, 0.3);
}

.page-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #fff;
  text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.2);
}

.placeholder {
  width: 80rpx;
}

.generate-section {
  margin-bottom: 30rpx;
  position: relative;
  z-index: 1;
}

.generate-btn {
  width: 100%;
  background: linear-gradient(135deg, #6C5CE7, #A29BFE);
  color: #fff;
  border: none;
  border-radius: 20rpx;
  padding: 30rpx;
  font-size: 32rpx;
  font-weight: bold;
  box-shadow: 0 8rpx 24rpx rgba(108, 92, 231, 0.3);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.generate-btn::before {
  content: '✨';
  position: absolute;
  left: 30rpx;
  top: 50%;
  transform: translateY(-50%);
  font-size: 28rpx;
  animation: sparkle 2s ease-in-out infinite;
}

.generate-btn:active {
  transform: translateY(2rpx);
  box-shadow: 0 4rpx 16rpx rgba(108, 92, 231, 0.3);
}

@keyframes sparkle {
  0%, 100% { opacity: 1; transform: translateY(-50%) scale(1); }
  50% { opacity: 0.6; transform: translateY(-50%) scale(1.1); }
}

.report-list {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24rpx;
  overflow: hidden;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 1;
}

.report-item {
  padding: 40rpx;
  border-bottom: 1px solid rgba(238, 238, 238, 0.8);
  transition: all 0.3s ease;
  position: relative;
}

.report-item:hover {
  background: rgba(108, 92, 231, 0.05);
}

.report-item:last-child {
  border-bottom: none;
}

.report-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 6rpx;
  background: linear-gradient(135deg, #6C5CE7, #A29BFE);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.report-item:active::before {
  opacity: 1;
}

.report-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15rpx;
}

.report-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  flex: 1;
  margin-right: 20rpx;
}

.type-tag {
  font-size: 24rpx;
  color: #666;
  background: linear-gradient(135deg, #f8f9ff, #e8f4fd);
  padding: 8rpx 16rpx;
  border-radius: 16rpx;
  border: 1px solid rgba(108, 92, 231, 0.2);
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
}

.type-tag.manual {
  background: linear-gradient(135deg, #e6f7ff, #bae7ff);
  color: #1890ff;
  border: 1px solid rgba(24, 144, 255, 0.3);
}

.report-info {
  display: flex;
  gap: 20rpx;
  margin-bottom: 15rpx;
}

.report-date,
.report-period {
  font-size: 26rpx;
  color: #999;
}

.report-preview {
  font-size: 28rpx;
  color: #666;
  line-height: 1.6;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100rpx 40rpx;
  text-align: center;
  position: relative;
  z-index: 1;
}

.empty-icon {
  font-size: 120rpx;
  margin-bottom: 30rpx;
  animation: bounce 2s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}

.empty-image {
  width: 200rpx;
  height: 200rpx;
  margin-bottom: 30rpx;
}

.empty-text {
  font-size: 32rpx;
  color: #fff;
  margin-bottom: 15rpx;
  font-weight: bold;
  text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.2);
}

.empty-tip {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.8);
  text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.1);
}

.date-picker-popup {
  background-color: #fff;
  border-radius: 20rpx 20rpx 0 0;
  padding: 40rpx;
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
  color: #3cc51f;
}

.confirm-btn {
  width: 100%;
  background-color: #3cc51f;
  color: #fff;
  border: none;
  border-radius: 16rpx;
  padding: 30rpx;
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
  background-color: #fff;
  border-radius: 16rpx;
  padding: 60rpx 40rpx;
}

.loading-text {
  font-size: 28rpx;
  color: #666;
  margin-top: 20rpx;
}
</style>