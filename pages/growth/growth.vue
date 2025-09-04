<template>
  <view class="growth-page">
    <!-- 背景装饰 -->
    <view class="bg-decoration">
      <view class="decoration-circle circle-1"></view>
      <view class="decoration-circle circle-2"></view>
      <view class="decoration-circle circle-3"></view>
    </view>

    <!-- 顶部导航 -->
    <view class="page-header">
      <view class="home-btn" @click="goHome">
        <uni-icons type="home" size="24" color="#fff" />
      </view>
      <text class="page-title">成长记录</text>
      <view class="placeholder"></view>
    </view>

    <!-- 数据录入区 -->
    <view class="input-section">
      <view class="section-title">成长记录</view>
      <growth-form 
        :record-types="recordTypes"
        @save="saveRecord"
      />
    </view>

    <!-- 成长曲线图区 -->
    <view class="chart-section">
      <view class="section-title">成长曲线</view>
      <growth-chart :records="records" :record-types="recordTypes" />
    </view>

    <!-- 历史记录列表 -->
    <view class="history-section">
      <view class="section-title">历史记录</view>
      <view class="history-list">
        <uni-swipe-action-item
          v-for="record in records"
          :key="record._id"
          :right-options="rightOptions"
          @click="onSwipeClick"
        >
          <view class="record-item">
            <view class="record-date">{{ formatDate(record.record_date) }}</view>
            <view class="record-details">
              <text 
                v-for="(value, key) in record.records" 
                :key="key"
                class="record-detail"
              >
                {{ getTypeLabelByKey(key) }}: {{ value }}{{ getTypeUnitByKey(key) }}
              </text>
            </view>
          </view>
        </uni-swipe-action-item>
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
      rightOptions: [
        {
          text: '修改',
          style: {
            backgroundColor: '#007aff',
            color: '#fff'
          }
        },
        {
          text: '删除',
          style: {
            backgroundColor: '#dd524d',
            color: '#fff'
          }
        }
      ]
    }
  },
  onLoad() {
    this.loadMockData()
  },
  methods: {
    goHome() {
      uni.navigateTo({
        url: '/pages/home/home'
      })
    },
    
    loadMockData() {
      this.recordTypes = mockGrowthTypes
      this.records = mockGrowthRecords.sort((a, b) => 
        new Date(b.record_date) - new Date(a.record_date)
      )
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
    
    onSwipeClick(e) {
      const { index, content } = e
      const record = this.records[content.index]
      
      if (index === 0) {
        // 修改
        this.editRecord(record)
      } else if (index === 1) {
        // 删除
        this.deleteRecord(record)
      }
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

.section-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #fff;
  margin-bottom: 20rpx;
  display: flex;
  align-items: center;
  gap: 15rpx;
  text-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 1;
}

.section-title::before {
  content: '';
  width: 6rpx;
  height: 36rpx;
  background: linear-gradient(135deg, #FFB800, #FFD93D);
  border-radius: 3rpx;
}

.input-section,
.chart-section,
.history-section {
  margin-bottom: 40rpx;
  position: relative;
  z-index: 1;
}

.input-section {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24rpx;
  padding: 40rpx;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);
  position: relative;
  overflow: hidden;
}

.input-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6rpx;
  background: linear-gradient(135deg, #FFB800, #FFD93D);
}

.chart-section {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24rpx;
  padding: 40rpx;
  min-height: 450rpx;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);
  position: relative;
  overflow: hidden;
}

.chart-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6rpx;
  background: linear-gradient(135deg, #4ECDC4, #44A08D);
}

.history-section {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24rpx;
  overflow: hidden;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);
  position: relative;
}

.history-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6rpx;
  background: linear-gradient(135deg, #FF6B6B, #FF8E53);
}

.history-list {
  padding: 0 30rpx;
}

.record-item {
  padding: 40rpx;
  border-bottom: 1px solid rgba(240, 240, 240, 0.8);
  transition: all 0.3s ease;
  position: relative;
}

.record-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.record-item:last-child {
  border-bottom: none;
}

.record-date {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 15rpx;
  position: relative;
}

.record-date::after {
  content: '';
  position: absolute;
  bottom: -8rpx;
  left: 0;
  width: 50rpx;
  height: 3rpx;
  background: linear-gradient(135deg, #FF6B6B, #FF8E53);
  border-radius: 2rpx;
}

.record-details {
  display: flex;
  flex-wrap: wrap;
  gap: 15rpx;
}

.record-detail {
  font-size: 28rpx;
  color: #666;
  background: linear-gradient(135deg, #f8f9ff, #e8f4fd);
  padding: 12rpx 20rpx;
  border-radius: 20rpx;
  border: 1px solid rgba(78, 205, 196, 0.2);
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
}
</style>