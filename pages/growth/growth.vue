<template>
  <view class="growth-page">
    <!-- 背景装饰 -->
    <view class="bg-decoration">
      <view class="decoration-circle circle-1"></view>
      <view class="decoration-circle circle-2"></view>
      <view class="decoration-circle circle-3"></view>
    </view>


    <!-- 快速录入卡片 -->
    <view class="input-card">
      <view class="card-header">
        <view class="card-title">
          <view class="title-icon">
            <uni-icons type="plus" size="20" color="#fff" />
          </view>
          <text>快速记录</text>
        </view>
      </view>
      <growth-form 
        :record-types="recordTypes"
        @save="saveRecord"
      />
    </view>

    <!-- 成长趋势卡片 -->
    <view class="chart-card">
      <view class="card-header">
        <view class="card-title">
          <view class="title-icon">
            <uni-icons type="trending-up" size="20" color="#fff" />
          </view>
          <text>成长趋势</text>
        </view>
      </view>
      <view class="chart-container">
        <growth-chart :records="records" :record-types="recordTypes" :view-type="chartView" />
      </view>
    </view>

    <!-- 历史记录卡片 -->
    <view class="history-card">
      <view class="card-header">
        <view class="card-title">
          <view class="title-icon">
            <uni-icons type="list" size="20" color="#fff" />
          </view>
          <text>历史记录</text>
        </view>
        <view class="card-actions">
          <button class="action-btn" @click="toggleSortOrder">
            <uni-icons :type="sortOrder === 'desc' ? 'arrowdown' : 'arrowup'" size="16" color="#666" />
          </button>
        </view>
      </view>
      
      <view v-if="records.length === 0" class="empty-state">
        <image src="/static/images/empty.png" class="empty-image" />
        <text class="empty-text">还没有成长记录</text>
        <text class="empty-tip">开始记录宝贝的成长数据吧</text>
      </view>
      
      <view v-else class="history-list">
        <view
          v-for="(record, index) in sortedRecords"
          :key="record._id"
          class="record-item"
          @click="viewRecord(record)"
          @longpress="showRecordMenu(record, index)"
        >
          <view class="record-header">
            <view class="record-date">{{ formatDate(record.record_date) }}</view>
            <view class="record-time">{{ formatTime(record.record_date) }}</view>
          </view>
          <view class="record-content">
            <view 
              v-for="(value, key) in record.records" 
              :key="key"
              class="record-metric"
            >
              <view class="metric-icon">
                <text class="metric-emoji">{{ getMetricEmoji(key) }}</text>
              </view>
              <view class="metric-info">
                <text class="metric-label">{{ getTypeLabelByKey(key) }}</text>
                <text class="metric-value">{{ value }}{{ getTypeUnitByKey(key) }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { mockGrowthTypes, mockGrowthRecords } from '@/mock/mock-data.js'
import GrowthForm from './components/growth-form.vue'
import GrowthChart from './components/growth-chart.vue'

export default {
  name: 'GrowthPage',
  components: {
    GrowthForm,
    GrowthChart
  },
  data() {
    return {
      recordTypes: [],
      records: [],
      chartView: 'line', // 'line' or 'bar'
      sortOrder: 'desc' // 'asc' or 'desc'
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
    this.loadMockData()
  },
  methods: {
    
    loadMockData() {
      const allowed = ['height', 'weight']
      this.recordTypes = mockGrowthTypes.filter(t => allowed.includes(t.key))
      this.records = mockGrowthRecords
        .map(r => ({
          ...r,
          records: Object.fromEntries(Object.entries(r.records).filter(([k]) => allowed.includes(k)))
        }))
        .sort((a, b) => new Date(b.record_date) - new Date(a.record_date))
    },
    
    saveRecord(recordData) {
      const newRecord = {
        _id: 'record_' + Date.now(),
        baby_id: 'baby_001',
        user_id: 'user_001',
        records: recordData.records,
        record_date: recordData.date
      }
      
      this.records.unshift(newRecord)
      this.records.sort((a, b) => 
        new Date(b.record_date) - new Date(a.record_date)
      )
      
      uni.showToast({
        title: '保存成功',
        icon: 'success'
      })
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
    
    deleteRecord(record) {
      uni.showModal({
        title: '确认删除',
        content: '确定要删除这条记录吗？',
        success: (res) => {
          if (res.confirm) {
            const index = this.records.findIndex(item => item._id === record._id)
            if (index > -1) {
              this.records.splice(index, 1)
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
    }
  }
}
</script>

<style scoped>
.growth-page {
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
  animation: float 12s ease-in-out infinite;
}

.circle-2 {
  width: 200rpx;
  height: 200rpx;
  top: 40%;
  left: -50rpx;
  animation: float 16s ease-in-out infinite reverse;
}

.circle-3 {
  width: 150rpx;
  height: 150rpx;
  bottom: 20%;
  right: 100rpx;
  animation: float 14s ease-in-out infinite;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0px) rotate(0deg);
  }
  50% {
    transform: translateY(-8px) rotate(180deg);
  }
}

/* 页面头部 */
.page-header {
  margin-bottom: 30rpx;
  position: relative;
  z-index: 1;
}

.header-content {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24rpx;
  padding: 40rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  position: relative;
  overflow: hidden;
}

.header-content::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6rpx;
  background: linear-gradient(135deg, #FF6B6B, #4ECDC4, #FFB800);
}

.header-title {
  flex: 1;
}

.title-text {
  display: block;
  font-size: 48rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 8rpx;
}

.title-subtitle {
  display: block;
  font-size: 28rpx;
  color: #666;
}

.header-stats {
  display: flex;
  gap: 20rpx;
}

.stat-item {
  text-align: center;
}

.stat-number {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  color: #FF6B6B;
}

.stat-label {
  display: block;
  font-size: 24rpx;
  color: #999;
}

/* 移除左右分栏布局 */

/* 卡片通用样式 */
.input-card,
.chart-card,
.history-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 12rpx 40rpx rgba(0, 0, 0, 0.08);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(108, 92, 231, 0.1);
  position: relative;
  overflow: hidden;
}

.input-card::before,
.chart-card::before,
.history-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 8rpx;
  background: linear-gradient(135deg, #6C5CE7, #A29BFE);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 0 20rpx;
  border-bottom: 1px solid rgba(240, 240, 240, 0.8);
  margin-bottom: 20rpx;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 16rpx;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.title-icon {
  width: 48rpx;
  height: 48rpx;
  border-radius: 12rpx;
  background: linear-gradient(135deg, #6C5CE7, #A29BFE);
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-actions {
  display: flex;
  gap: 10rpx;
}

.action-btn {
  width: 60rpx;
  height: 60rpx;
  border-radius: 30rpx;
  background: rgba(240, 240, 240, 0.8);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.action-btn:active {
  transform: scale(0.95);
  background: rgba(200, 200, 200, 0.8);
}

.chart-container {
  padding: 20rpx 40rpx 40rpx;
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
  width: 200rpx;
  height: 200rpx;
  margin-bottom: 30rpx;
  opacity: 0.6;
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

/* 历史记录列表 */
.history-list {
  padding: 0;
}

.record-item {
  padding: 32rpx;
  border-bottom: 1px solid rgba(240, 240, 240, 0.8);
  transition: all 0.3s ease;
  position: relative;
  background: rgba(255, 255, 255, 0.5);
  margin-bottom: 16rpx;
  border-radius: 16rpx;
  border: 1px solid rgba(108, 92, 231, 0.1);
}

.record-item:last-child {
  border-bottom: none;
}

.record-item:active {
  background: rgba(240, 240, 240, 0.5);
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.record-date {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.record-time {
  font-size: 24rpx;
  color: #999;
  background: rgba(240, 240, 240, 0.8);
  padding: 8rpx 16rpx;
  border-radius: 12rpx;
}

.record-content {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.record-metric {
  display: flex;
  align-items: center;
  gap: 16rpx;
  background: rgba(108, 92, 231, 0.05);
  padding: 20rpx;
  border-radius: 16rpx;
  border: 1px solid rgba(108, 92, 231, 0.1);
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
  flex: 1;
  min-width: 200rpx;
  position: relative;
  overflow: hidden;
}

.metric-icon {
  width: 48rpx;
  height: 48rpx;
  background: linear-gradient(135deg, #6C5CE7, #A29BFE);
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 12rpx rgba(108, 92, 231, 0.3);
}

.metric-emoji {
  font-size: 28rpx;
}

.metric-info {
  flex: 1;
}

.metric-label {
  display: block;
  font-size: 24rpx;
  color: #666;
  margin-bottom: 4rpx;
}

.metric-value {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
  color: #6C5CE7;
}
</style>