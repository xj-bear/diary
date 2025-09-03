<template>
  <view class="growth-form">
    <view class="form-title">新增记录</view>
    
    <view class="form-fields">
      <view 
        v-for="type in recordTypes"
        :key="type.key"
        class="form-field"
      >
        <text class="field-label">{{ type.label }}</text>
        <view class="field-input">
          <input
            v-if="type.input_type === 'number'"
            v-model.number="formData[type.key]"
            type="digit"
            :placeholder="`请输入${type.label}`"
            class="input-number"
          />
          <input
            v-else-if="type.input_type === 'text'"
            v-model="formData[type.key]"
            type="text"
            :placeholder="`请输入${type.label}`"
            class="input-text"
          />
          <picker
            v-else-if="type.input_type === 'date'"
            mode="date"
            :value="formData[type.key]"
            @change="onDateChange(type.key, $event)"
          >
            <view class="date-picker">
              {{ formData[type.key] || `请选择${type.label}` }}
            </view>
          </picker>
          <text class="field-unit">{{ type.unit }}</text>
        </view>
      </view>
      
      <!-- 记录日期 -->
      <view class="form-field">
        <text class="field-label">记录日期</text>
        <view class="field-input">
          <picker
            mode="date"
            :value="recordDate"
            @change="onRecordDateChange"
          >
            <view class="date-picker">
              {{ recordDate || '请选择日期' }}
            </view>
          </picker>
        </view>
      </view>
    </view>
    
    <button 
      class="save-btn"
      :disabled="!canSave"
      @click="saveRecord"
    >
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
    
    onDateChange(key, e) {
      this.formData[key] = e.detail.value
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
}

.form-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 30rpx;
}

.form-fields {
  margin-bottom: 40rpx;
}

.form-field {
  display: flex;
  align-items: center;
  margin-bottom: 30rpx;
}

.field-label {
  font-size: 32rpx;
  color: #333;
  width: 150rpx;
  flex-shrink: 0;
}

.field-input {
  flex: 1;
  display: flex;
  align-items: center;
  position: relative;
}

.input-number,
.input-text {
  flex: 1;
  height: 80rpx;
  padding: 0 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 8rpx;
  font-size: 32rpx;
  color: #333;
}

.input-number:focus,
.input-text:focus {
  border-color: #3cc51f;
}

.date-picker {
  flex: 1;
  height: 80rpx;
  padding: 0 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 8rpx;
  font-size: 32rpx;
  color: #333;
  display: flex;
  align-items: center;
}

.field-unit {
  font-size: 28rpx;
  color: #666;
  margin-left: 15rpx;
  min-width: 60rpx;
}

.save-btn {
  width: 100%;
  height: 88rpx;
  background-color: #3cc51f;
  color: #fff;
  border: none;
  border-radius: 12rpx;
  font-size: 32rpx;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
}

.save-btn[disabled] {
  background-color: #ccc;
  color: #999;
}
</style>