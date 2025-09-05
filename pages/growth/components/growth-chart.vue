<template>
	<view class="growth-chart">
		<view v-if="records.length === 0" class="empty-chart">
			<image src="/static/images/empty.png" class="empty-image" />
			<text class="empty-text">暂无成长数据</text>
			<text class="empty-tip">添加第一条记录开始追踪成长吧</text>
		</view>

		<view v-else class="chart-container">
			<!-- 图表类型选择 -->
			<view class="chart-tabs">
				<view class="tabs-background" :style="tabsBgStyle"></view>
				<view v-for="(type, index) in availableTypes" :key="type.key" class="chart-tab"
					:class="{ active: activeType === type.key }" @click="switchChart(type.key, index)">
					{{ type.label }}
				</view>
			</view>

			<!-- 图表内容 -->
			<view class="chart-content">
				<!-- 当前使用简化的模拟图表 -->
				<view class="mock-chart">
					<view class="chart-title">{{ getCurrentTypeLabel() }}成长曲线</view>
					<view class="chart-area">
						<!-- 实际图表渲染区域 -->
						<view class="chart-plot">
							<!-- 平滑线图 -->
							<view class="smooth-line-wrapper">
								<view class="smooth-line" :style="getSmoothLineStyle()"></view>
							</view>
							<view v-for="(point, index) in chartData" :key="index" class="data-point"
								:style="getPointStyle(point, index)">
							</view>
						</view>
					</view>
					<view class="x-axis">
						<view v-for="point in chartData" :key="point.date" class="x-axis-label">
							{{ formatXAxisDate(point.date) }}
						</view>
					</view>
				</view>
			</view>

			<!-- 数据统计 -->
			<view class="chart-stats">
				<view class="stat-item">
					<text class="stat-value primary-color">{{ latestValue }}<text class="stat-unit">{{
							getCurrentTypeUnit() }}</text></text>
					<text class="stat-label">最新值</text>
				</view>
				<view class="stat-item">
					<text class="stat-value" :class="{ positive: growthValue >= 0, negative: growthValue < 0 }">
						{{ growthValue >= 0 ? '+' : '' }}{{ growthValue }}<text class="stat-unit">{{
							getCurrentTypeUnit() }}</text>
					</text>
					<text class="stat-label">增长</text>
				</view>
				<view class="stat-item">
					<text class="stat-value">{{ chartData.length }}<text class="stat-unit">次</text></text>
					<text class="stat-label">记录数</text>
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
				activeType: 'height', // 默认显示身高
				activeTabIndex: 0
			}
		},
		computed: {
			tabsBgStyle() {
				// 修复：translateX的百分比是相对于元素自身的宽度，
				// 因为滑块宽度是容器的50%，所以移动100%才能到达第二个位置。
				const left = this.activeTabIndex * 100;
				return {
					transform: `translateX(${left}%)`
				};
			},
			availableTypes() {
				// 修复：确保recordTypes存在且是数组
				if (!this.recordTypes || !Array.isArray(this.recordTypes)) {
					return [];
				}
				// 只显示有数据的记录类型
				return this.recordTypes.filter(type =>
					this.records.some(record => record.records && record.records[type.key] !== undefined)
				)
			},
			
			chartData() {
				// 修复：增加对records是否存在的检查
				if (!this.records || this.records.length === 0) return [];
				return this.records
					.filter(record => record.records && record.records[this.activeType] !== undefined)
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
		watch: {
			activeType(newType) {
				const index = this.availableTypes.findIndex(t => t.key === newType);
				if (index !== -1) {
					this.activeTabIndex = index;
				}
			},
			availableTypes: {
				handler(newTypes) {
					if (newTypes.length > 0 && !newTypes.some(t => t.key === this.activeType)) {
						this.activeType = newTypes[0].key;
						this.activeTabIndex = 0;
					}
				},
				immediate: true
			}
		},
		mounted() {
			// 设置默认激活的图表类型
			if (this.availableTypes.length > 0) {
				const initialType = this.availableTypes[0].key;
				if (this.activeType !== initialType) {
					this.activeType = initialType;
				}
				this.activeTabIndex = this.availableTypes.findIndex(t => t.key === this.activeType);
			}
		},
		methods: {
			switchChart(typeKey, index) {
				this.activeType = typeKey
				this.activeTabIndex = index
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
				if (this.chartData.length < 2) return {
					display: 'none'
				}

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
						// 使用三次贝塞尔曲线创建更平滑的效果
						const prevPoint = this.chartData[index - 1];
						const prevXPercent = this.chartData.length > 1 ? ((index - 1) / (this.chartData.length - 1)) * 100 :
								50;
						const prevYPercent = range > 0 ? ((prevPoint.value - min) / range) * 80 + 10 : 50;
						const prevY = 100 - prevYPercent;

						const cp1x = prevXPercent + (x - prevXPercent) / 3;
						const cp1y = prevY;
						const cp2x = x - (x - prevXPercent) / 3;
						const cp2y = y;
						path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x} ${y}`;
					}
				})

				return {
					background: `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path d='${path}' stroke='%237B68EE' stroke-width='2' fill='none'/></svg>")`,
					backgroundSize: '100% 100%',
					backgroundRepeat: 'no-repeat'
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
		opacity: 0.7;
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
		display: flex;
		background-color: #f0f0f5;
		border-radius: 18rpx;
		margin-bottom: 30rpx;
		position: relative;
		overflow: hidden;
		padding: 4rpx;
	}

	.tabs-background {
		position: absolute;
		top: 0;
		left: 0;
		width: 50%;
		height: 100%;
		background-color: #7B68EE;
		border-radius: 14rpx;
		box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
		transition: transform 0.3s cubic-bezier(0.65, 0, 0.35, 1);
	}

	.chart-tab {
		flex: 1;
		text-align: center;
		padding: 20rpx 12rpx;
		font-size: 28rpx;
		color: #666;
		transition: color 0.3s ease;
		font-weight: 500;
		position: relative;
		z-index: 1;
	}

	.chart-tab.active {
		color: #fff;
		font-weight: bold;
	}

	.chart-content {
		margin: 0 0 20rpx;
		width: 100%;
	}

	.mock-chart {
		width: 100%;
		height: 380rpx;
		padding: 20rpx 0 16rpx;
		position: relative;
	}

	.chart-title {
		text-align: left;
		font-size: 26rpx;
		font-weight: 500;
		color: #888;
		margin-bottom: 20rpx;
		padding-left: 10rpx;
	}

	.chart-area {
		height: 300rpx;
		position: relative;
	}
	
	.chart-plot {
		position: relative;
		width: 100%;
		height: 100%;
		border-bottom: 1px dashed #e0e0e0;
	}

	.smooth-line-wrapper {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		overflow: hidden;
	}
	
	.smooth-line {
		width: 100%;
		height: 100%;
	}

	.data-point {
		position: absolute;
		width: 16rpx;
		height: 16rpx;
		background-color: #7B68EE;
		border-radius: 50%;
		transform: translate(-50%, 50%);
		border: 4rpx solid #fff;
		box-shadow: 0 2rpx 8rpx rgba(123, 104, 238, 0.5);
	}

	.x-axis {
		display: flex;
		justify-content: space-between;
		padding-top: 12rpx;
	}

	.x-axis-label {
		font-size: 22rpx;
		color: #999;
		text-align: center;
		flex: 1;
	}

	.chart-stats {
		display: flex;
		justify-content: space-between;
		background: #f7f8fa;
		border-radius: 20rpx;
		padding: 30rpx 40rpx;
		margin-top: 20rpx;
	}

	.stat-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8rpx;
		position: relative;
		flex: 1;
	}

	.stat-label {
		font-size: 24rpx;
		color: #888;
	}

	.stat-value {
		font-size: 40rpx;
		font-weight: bold;
		color: #333;
		display: flex;
		align-items: baseline;
	}

	.stat-unit {
		font-size: 24rpx;
		font-weight: normal;
		color: #666;
		margin-left: 6rpx;
	}
	
	.stat-value.primary-color {
		color: #7B68EE;
	}

	.stat-value.positive {
		color: #28a745;
	}

	.stat-value.negative {
		color: #dc3545;
	}
</style>