<template>
	<view class="growth-form">
		<view class="form-grid">
			<!-- 身高 -->
			<view class="form-field">
				<text class="field-label">身高</text>
				<view class="field-input-wrapper">
					<input v-model.number="formData.height" type="digit" placeholder="请输入身高" class="input" />
					<text class="field-unit">cm</text>
				</view>
			</view>
			<!-- 体重 -->
			<view class="form-field">
				<text class="field-label">体重</text>
				<view class="field-input-wrapper">
					<input v-model.number="formData.weight" type="digit" placeholder="请输入体重" class="input" />
					<text class="field-unit">kg</text>
				</view>
			</view>
		</view>

		<!-- 记录日期 -->
		<view class="form-field-date">
			<text class="field-label">记录日期</text>
			<picker mode="date" :value="recordDate" @change="onRecordDateChange" :end="endDate">
				<view class="date-picker">
					<text>{{ recordDate || '请选择日期' }}</text>
					<uni-icons type="calendar" size="20" color="#888"></uni-icons>
				</view>
			</picker>
		</view>

		<button class="save-btn" :disabled="!canSave" @click="saveRecord">
			保存记录
		</button>
	</view>
</template>

<script>
export default {
	name: 'GrowthForm',
	props: {
		recordTypes: {
			type: Array,
			default: () => []
		}
	},
	data() {
		return {
			formData: {},
			recordDate: ''
		}
	},
	computed: {
		endDate() {
			const today = new Date();
			return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
		},
		canSave() {
			// 检查是否有至少一个有效的记录值和记录日期
			const hasValidData = Object.values(this.formData).some(value => 
				value !== null && value !== undefined && value !== ''
			)
			return hasValidData && this.recordDate
		}
	},
	watch: {
		recordTypes: {
			handler(newTypes) {
				this.initFormData(newTypes)
			},
			immediate: true
		}
	},
	mounted() {
		// 设置默认日期为今天
		const today = new Date()
		this.recordDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
	},
	methods: {
		initFormData(types) {
			const data = {}
			types.forEach(type => {
				data[type.key] = ''
			})
			this.formData = data
		},

		onRecordDateChange(e) {
			this.recordDate = e.detail.value
		},

		saveRecord() {
			if (!this.canSave) {
				uni.showToast({
					title: '请填写记录数据',
					icon: 'none'
				})
				return
			}
			
			// 过滤掉空值
			const records = {}
			Object.keys(this.formData).forEach(key => {
				const value = this.formData[key]
				if (value !== null && value !== undefined && value !== '') {
					const type = this.recordTypes.find(t => t.key === key)
					if (type && type.input_type === 'number') {
						records[key] = parseFloat(value)
					} else {
						records[key] = value
					}
				}
			})
			
			if (Object.keys(records).length === 0) {
				uni.showToast({
					title: '请至少填写一项数据',
					icon: 'none'
				})
				return
			}
			
			const recordData = {
				records,
				date: this.recordDate
			}
			
			this.$emit('save', recordData)
			
			// 清空表单
			this.initFormData(this.recordTypes)
			// 保持今天的日期
			const today = new Date()
			this.recordDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
		}
	}
}
</script>

<style scoped>
.growth-form {
	width: 100%;
	padding-top: 10rpx;
}

.form-grid {
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 30rpx;
	margin-bottom: 30rpx;
}

.form-field {
	display: flex;
	flex-direction: column;
}

.field-label {
	font-size: 28rpx;
	color: #666;
	margin-bottom: 12rpx;
}

.field-input-wrapper {
	display: flex;
	align-items: center;
	background-color: #f7f7f7;
	border-radius: 16rpx;
	padding: 0 24rpx;
	height: 88rpx;
	border: 1px solid #eee;
	transition: all 0.2s ease;
}

.field-input-wrapper:focus-within {
	background-color: #fff;
	border-color: #7B68EE;
	box-shadow: 0 0 0 4rpx rgba(123, 104, 238, 0.1);
}

.input {
	flex: 1;
	font-size: 30rpx;
	color: #333;
	padding-right: 10rpx;
	height: 100%;
}

.field-unit {
	font-size: 28rpx;
	color: #888;
}

.form-field-date {
	margin-bottom: 40rpx;
}

.date-picker {
	display: flex;
	justify-content: space-between;
	align-items: center;
	background-color: #f7f7f7;
	border-radius: 16rpx;
	padding: 0 24rpx;
	height: 88rpx;
	font-size: 30rpx;
	color: #333;
	border: 1px solid #eee;
}

.save-btn {
	width: 100%;
	height: 92rpx;
	background: #28a745;
	/* Green color from design */
	color: #fff;
	border: none;
	border-radius: 20rpx;
	font-size: 32rpx;
	font-weight: bold;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 8rpx 24rpx rgba(40, 167, 69, 0.2);
	transition: all 0.3s ease;
}

.save-btn:active {
	transform: translateY(2rpx);
	box-shadow: 0 6rpx 20rpx rgba(40, 167, 69, 0.25);
}

.save-btn[disabled] {
	background: #ccc;
	color: #999;
	box-shadow: none;
}
</style>