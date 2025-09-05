<template>
  <view class="growth-chart">
    <view v-if="records.length === 0" class="empty-chart">
      <image src="/static/images/grow.svg" class="empty-image" />
      <text class="empty-text">暂无成长数据</text>
      <text class="empty-tip">添加第一条记录开始追踪成长吧</text>
    </view>
    
    <view v-else class="chart-container">
      <!-- 图表类型选择 -->
      <view class="chart-tabs">
        <view 
          v-for="type in availableTypes"
          :key="type.key"
          class="chart-tab"
          :class="{ active: activeType === type.key }"
          @click="switchChart(type.key)"
        >
          {{ type.label }}
        </view>
      </view>
      
      <!-- 图表内容 -->
      <view class="chart-content">
        <!-- 这里应该集成真实的图表组件，比如ucharts -->
        <!-- 当前使用简化的模拟图表 -->
        <view class="mock-chart">
          <view class="chart-title">{{ getCurrentTypeLabel() }}成长曲线</view>
          <view class="chart-area">
            <view class="y-axis">
              <view 
                v-for="value in yAxisValues"
                :key="value"
                class="y-axis-label"
              >
                {{ value }}{{ getCurrentTypeUnit() }}
              </view>
            </view>
            <view class="chart-plot">
              <!-- 平滑线图 -->
              <view class="smooth-line" :style="getSmoothLineStyle()"></view>
              <view 
                v-for="(point, index) in chartData"
                :key="index"
                class="data-point"
                :style="getPointStyle(point, index)"
              >
                <view class="point-value">{{ point.value }}</view>
              </view>
            </view>
          </view>
          <view class="x-axis">
            <view 
              v-for="point in chartData"
              :key="point.date"
              class="x-axis-label"
            >
              {{ formatXAxisDate(point.date) }}
            </view>
          </view>
        </view>
      </view>
      
      <!-- 数据统计 -->
      <view class="chart-stats">
        <view class="stat-item">
          <text class="stat-label">最新值</text>
          <text class="stat-value">{{ latestValue }}{{ getCurrentTypeUnit() }}</text>
        </view>
        <view class="stat-item">
          <text class="stat-label">增长</text>
          <text class="stat-value" :class="{ positive: growthValue > 0, negative: growthValue < 0 }">
            {{ growthValue > 0 ? '+' : '' }}{{ growthValue }}{{ getCurrentTypeUnit() }}
          </text>
        </view>
        <view class="stat-item">
          <text class="stat-label">记录数</text>
          <text class="stat-value">{{ chartData.length }}次</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'GrowthChart',
  props: {
    records: {
      type: Array,
      default: () => []
    },
    recordTypes: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      activeType: 'height' // 默认显示身高
    }
  },
  computed: {
    availableTypes() {
      // 只显示有数据的记录类型
      return this.recordTypes.filter(type => 
        this.records.some(record => record.records[type.key] !== undefined)
      )
    },
    
    chartData() {
      return this.records
        .filter(record => record.records[this.activeType] !== undefined)
        .map(record => ({
          date: record.record_date,
          value: record.records[this.activeType]
        }))
        .sort((a, b) => new Date(a.date) - new Date(b.date))
    },
    
    latestValue() {
      return this.chartData.length > 0 ? this.chartData[this.chartData.length - 1].value : 0
    },
    
    growthValue() {
      if (this.chartData.length < 2) return 0
      const first = this.chartData[0].value
      const last = this.chartData[this.chartData.length - 1].value
      return parseFloat((last - first).toFixed(1))
    },
    
    yAxisValues() {
      if (this.chartData.length === 0) return []
      
      const values = this.chartData.map(d => d.value)
      const min = Math.min(...values)
      const max = Math.max(...values)
      const range = max - min
      const padding = range * 0.1
      
      const minY = Math.max(0, min - padding)
      const maxY = max + padding
      
      // 生成5个刻度值
      const step = (maxY - minY) / 4
      return Array.from({ length: 5 }, (_, i) => 
        parseFloat((maxY - i * step).toFixed(1))
      )
    }
  },
  mounted() {
    // 设置默认激活的图表类型
    if (this.availableTypes.length > 0) {
      this.activeType = this.availableTypes[0].key
    }
  },
  methods: {
    switchChart(typeKey) {
      this.activeType = typeKey
    },
    
    getCurrentTypeLabel() {
      const type = this.recordTypes.find(t => t.key === this.activeType)
      return type ? type.label : ''
    },
    
    getCurrentTypeUnit() {
      const type = this.recordTypes.find(t => t.key === this.activeType)
      return type ? type.unit : ''
    },
    
    getPointStyle(point, index) {
      // 简化的点位置计算
      const total = this.chartData.length
      const xPercent = total > 1 ? (index / (total - 1)) * 100 : 50
      
      const values = this.chartData.map(d => d.value)
      const min = Math.min(...values)
      const max = Math.max(...values)
      const range = max - min || 1
      
      const yPercent = range > 0 ? ((point.value - min) / range) * 80 + 10 : 50
      
      return {
        left: `${xPercent}%`,
        bottom: `${yPercent}%`
      }
    },
    
    getSmoothLineStyle() {
      if (this.chartData.length < 2) return { display: 'none' }
      
      const values = this.chartData.map(d => d.value)
      const min = Math.min(...values)
      const max = Math.max(...values)
      const range = max - min || 1
      
      // 生成平滑曲线的路径
      let path = ''
      this.chartData.forEach((point, index) => {
        const xPercent = this.chartData.length > 1 ? (index / (this.chartData.length - 1)) * 100 : 50
        const yPercent = range > 0 ? ((point.value - min) / range) * 80 + 10 : 50
        
        const x = xPercent
        const y = 100 - yPercent // 转换为SVG坐标系
        
        if (index === 0) {
          path += `M ${x} ${y}`
        } else {
          // 使用二次贝塞尔曲线创建平滑效果
          const prevX = this.chartData.length > 1 ? ((index - 1) / (this.chartData.length - 1)) * 100 : 50
          const controlX = (prevX + x) / 2
          path += ` Q ${controlX} ${y} ${x} ${y}`
        }
      })
      
      return {
        background: `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='${path}' stroke='%236C5CE7' stroke-width='2' fill='none'/></svg>")`,
        backgroundSize: '100% 100%',
        backgroundRepeat: 'no-repeat',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none'
      }
    },
    
    formatXAxisDate(dateStr) {
      const date = new Date(dateStr)
      return `${date.getMonth() + 1}/${date.getDate()}`
    }
  }
}
</script>

<style scoped>
.growth-chart {
  width: 100%;
}

.empty-chart {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80rpx 40rpx;
  text-align: center;
}

.empty-image {
  width: 160rpx;
  height: 160rpx;
  margin-bottom: 20rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 10rpx;
}

.empty-tip {
  font-size: 24rpx;
  color: #999;
}

.chart-container {
  width: 100%;
}

.chart-tabs {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12rpx;
  margin-bottom: 20rpx;
}

.chart-tab {
  text-align: center;
  padding: 20rpx 12rpx;
  font-size: 28rpx;
  color: #666;
  border-radius: 12rpx;
  transition: all 0.2s ease;
  background: linear-gradient(135deg, #f8f9ff, #e8f4fd);
  box-shadow: inset 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
}

.chart-tab.active {
  background: linear-gradient(135deg, #6C5CE7, #A29BFE);
  color: #fff;
  font-weight: bold;
  box-shadow: 0 4rpx 16rpx rgba(108, 92, 231, 0.3);
}

.chart-tab.active {
  background: linear-gradient(135deg, #6C5CE7, #A29BFE);
  color: #fff;
  font-weight: bold;
  transform: scale(1.02);
  box-shadow: 0 4rpx 16rpx rgba(108, 92, 231, 0.3);
}

.chart-content {
  margin: 0 0 20rpx;
  width: 100%;
}

.mock-chart {
  width: 100%;
  height: 420rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 16rpx;
  padding: 16rpx 16rpx 12rpx;
  position: relative;
  background: #fff;
}

.chart-title {
  text-align: center;
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.chart-area {
  display: grid;
  grid-template-columns: 80rpx 1fr;
  height: 320rpx;
  align-items: stretch;
}

.y-axis {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: flex-end;
  padding-right: 10rpx;
}

.y-axis-label {
  font-size: 20rpx;
  color: #999;
}

.chart-plot {
  position: relative;
  border-left: 2rpx solid #e0e0e0;
  border-bottom: 2rpx solid #e0e0e0;
  margin-left: 0;
}

.smooth-line {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.data-point {
  position: absolute;
  width: 12rpx;
  height: 12rpx;
  background-color: #6C5CE7;
  border-radius: 50%;
  transform: translate(-50%, 50%);
  border: 2rpx solid #fff;
  box-shadow: 0 2rpx 8rpx rgba(108, 92, 231, 0.3);
}

.point-value {
  position: absolute;
  top: -40rpx;
  left: 50%;
  transform: translateX(-50%);
  font-size: 20rpx;
  color: #333;
  white-space: nowrap;
  background-color: rgba(255, 255, 255, 0.9);
  padding: 4rpx 8rpx;
  border-radius: 4rpx;
}

.x-axis {
  display: grid;
  grid-template-columns: repeat( auto-fit, minmax(0, 1fr) );
  gap: 8rpx;
  justify-content: space-between;
  padding-top: 12rpx;
  margin-left: 80rpx;
}

.x-axis-label {
  font-size: 20rpx;
  color: #999;
  text-align: center;
}

.chart-stats {
  display: flex;
  justify-content: space-around;
  background: linear-gradient(135deg, #fff5f5, #f0f9ff);
  border-radius: 12rpx;
  padding: 30rpx 20rpx;
  margin: 0;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
  width: 100%;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
  position: relative;
}

.stat-item::after {
  content: '';
  position: absolute;
  bottom: -15rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 30rpx;
  height: 3rpx;
  background: linear-gradient(135deg, #4ECDC4, #44A08D);
  border-radius: 2rpx;
  opacity: 0.6;
}

.stat-label {
  font-size: 24rpx;
  color: #999;
}

.stat-value {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  text-shadow: 0 1rpx 3rpx rgba(0, 0, 0, 0.1);
}

.stat-value.positive {
  background: linear-gradient(135deg, #4ECDC4, #44A08D);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.stat-value.negative {
  background: linear-gradient(135deg, #FF6B6B, #FF8E53);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
</style>