<template>
  <view class="report-detail-page">
    <view v-if="loading" class="loading-container">
      <uni-load-more status="loading" />
    </view>
    
    <view v-else-if="report" class="report-container">
      <!-- 页面头部导航 -->
      <view class="page-header">
        <view class="back-btn" @click="back">
          <uni-icons type="arrowleft" size="20" color="#6C5CE7" />
        </view>
        <text class="page-title">报告详情</text>
        <view class="header-actions">
          <button class="action-btn" @click="shareReport">
            <uni-icons type="redo" size="20" color="#6C5CE7" />
          </button>
        </view>
      </view>
      <!-- 报告头部信息 -->
      <view class="report-header">
        <view class="report-title">{{ report.title }}</view>
        <view class="report-meta">
          <view class="meta-item">
            <uni-icons type="calendar" size="16" color="#999" />
            <text class="meta-text">{{ formatDate(report.create_date) }}</text>
          </view>
          <view v-if="report.start_date && report.end_date" class="meta-item">
            <uni-icons type="loop" size="16" color="#999" />
            <text class="meta-text">{{ formatDateRange(report.start_date, report.end_date) }}</text>
          </view>
          <view class="meta-item">
            <text class="report-type" :class="{ manual: report.report_type === 'manual' }">
              {{ report.report_type === 'manual' ? '手动生成' : '系统推送' }}
            </text>
          </view>
        </view>
      </view>

      <!-- 报告内容 -->
      <view class="report-content">
        <!-- 这里应该集成mp-html组件来渲染Markdown -->
        <!-- 当前使用简化的文本显示 -->
        <view class="content-text">
          <text class="markdown-content">{{ formatMarkdownContent(report.content) }}</text>
        </view>
      </view>

      <!-- 操作按钮 -->
      <view class="action-buttons">
        <button class="btn btn-primary" @click="shareReport">
          <view class="btn-icon">
            <uni-icons type="redo" size="20" color="#fff" />
          </view>
          <text>分享报告</text>
        </button>
        <button class="btn btn-secondary" @click="downloadReport">
          <view class="btn-icon">
            <uni-icons type="download" size="20" color="#6C5CE7" />
          </view>
          <text>保存相册</text>
        </button>
      </view>
    </view>
    
    <view v-else class="error-container">
      <image src="/static/images/dairy.svg" class="error-image" />
      <text class="error-text">报告加载失败</text>
      <button class="retry-btn" @click="loadReport">重新加载</button>
    </view>
  </view>
</template>

<script>
import { mockAiReports } from '@/mock/mock-data.js'

export default {
  name: 'ReportDetail',
  data() {
    return {
      loading: true,
      reportId: '',
      report: null
    }
  },
  onLoad(options) {
    this.reportId = options.id
    this.loadReport()
  },
  methods: {
    back() {
      uni.navigateBack()
    },
    loadReport() {
      this.loading = true
      
      // 模拟加载延迟
      setTimeout(() => {
        const report = mockAiReports.find(r => r._id === this.reportId)
        
        if (report) {
          this.report = report
        } else {
          uni.showToast({
            title: '报告不存在',
            icon: 'error'
          })
        }
        
        this.loading = false
      }, 500)
    },
    
    formatMarkdownContent(content) {
      // 简化的Markdown转换，实际应用中应该使用mp-html组件
      return content
        .replace(/^# /gm, '📊 ')
        .replace(/^## /gm, '📋 ')
        .replace(/\*\*(.*?)\*\*/g, '$1')
        .replace(/- /g, '• ')
    },
    
    formatDate(dateStr) {
      const date = new Date(dateStr)
      return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
    },
    
    formatDateRange(startDate, endDate) {
      return `${this.formatDate(startDate)} 至 ${this.formatDate(endDate)}`
    },
    
    shareReport() {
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
    
    downloadReport() {
      uni.showToast({
        title: '保存功能开发中',
        icon: 'none'
      })
    }
  },
  
  // #ifdef MP-WEIXIN
  onShareAppMessage() {
    return {
      title: this.report ? this.report.title : '成长报告',
      path: `/pages/ai-report/report-detail?id=${this.reportId}`,
      imageUrl: '/static/images/dairy.svg'
    }
  },
  
  onShareTimeline() {
    return {
      title: this.report ? this.report.title : '成长报告',
      query: `id=${this.reportId}`,
      imageUrl: '/static/images/dairy.svg'
    }
  }
  // #endif
}
</script>

<style scoped>
.report-detail-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
  padding: 20rpx;
}

.loading-container,
.error-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 50vh;
  padding: 40rpx;
}

.error-image {
  width: 200rpx;
  height: 200rpx;
  margin-bottom: 30rpx;
}

.error-text {
  font-size: 32rpx;
  color: #666;
  margin-bottom: 30rpx;
}

.retry-btn {
  background-color: #3cc51f;
  color: #fff;
  border: none;
  border-radius: 8rpx;
  padding: 20rpx 40rpx;
  font-size: 28rpx;
}

.report-container {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24rpx;
  padding: 30rpx;
  margin: 20rpx 0;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
  position: relative;
  overflow: hidden;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 0 30rpx;
  position: relative;
  z-index: 1;
}

.back-btn {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: rgba(108, 92, 231, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(108, 92, 231, 0.2);
  transition: all 0.3s ease;
}

.back-btn:active {
  transform: scale(0.95);
  background: rgba(108, 92, 231, 0.2);
}

.page-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  text-shadow: none;
}

.header-actions {
  display: flex;
  gap: 10rpx;
}

.action-btn {
  width: 60rpx;
  height: 60rpx;
  border-radius: 30rpx;
  background: rgba(108, 92, 231, 0.1);
  border: 1px solid rgba(108, 92, 231, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.action-btn:active {
  transform: scale(0.95);
  background: rgba(108, 92, 231, 0.2);
}

.report-header {
  background: transparent;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 10rpx;
}

.report-title {
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 25rpx;
  line-height: 1.4;
  position: relative;
}

.report-title::after {
  content: '';
  position: absolute;
  bottom: -10rpx;
  left: 0;
  width: 60rpx;
  height: 6rpx;
  background: linear-gradient(135deg, #6C5CE7, #A29BFE);
  border-radius: 3rpx;
}

.report-meta {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.meta-text {
  font-size: 28rpx;
  color: #666;
}

.report-type {
  font-size: 24rpx;
  color: #666;
  background-color: #f0f0f0;
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
}

.report-type.manual {
  background-color: #e6f7ff;
  color: #1890ff;
}

.report-content {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  min-height: 400rpx;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.content-text {
  line-height: 1.8;
}

.markdown-content {
  font-size: 32rpx;
  color: #333;
  white-space: pre-line;
  word-break: break-word;
}

.action-buttons {
  display: flex;
  gap: 24rpx;
  padding: 32rpx 40rpx;
  background: #fff;
  border-top: 1px solid #f0f0f0;
}

.btn {
  flex: 1;
  height: 88rpx;
  border-radius: 44rpx;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  font-size: 28rpx;
  font-weight: 600;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(255,255,255,0.2), rgba(255,255,255,0.1));
  opacity: 0;
  transition: opacity 0.3s ease;
}

.btn:active::before {
  opacity: 1;
}

.btn-primary {
  background: linear-gradient(135deg, #6C5CE7, #A29BFE);
  color: #fff;
  box-shadow: 0 8rpx 24rpx rgba(108, 92, 231, 0.3);
}

.btn-primary:active {
  transform: scale(0.98);
  box-shadow: 0 4rpx 12rpx rgba(108, 92, 231, 0.4);
}

.btn-secondary {
  background: rgba(108, 92, 231, 0.1);
  color: #6C5CE7;
  border: 2rpx solid rgba(108, 92, 231, 0.2);
}

.btn-secondary:active {
  background: rgba(108, 92, 231, 0.2);
  transform: scale(0.98);
}

.btn-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>