<template>
  <view class="baby-info-page">
    <view class="bg-decoration"><view class="decoration-circle circle-1"></view><view class="decoration-circle circle-2"></view><view class="decoration-circle circle-3"></view></view>
    <view class="form-container">
      <!-- 头像编辑 -->
      <view class="avatar-section">
        <view class="section-title">宝贝头像</view>
        <view class="avatar-edit">
          <image 
            :src="formData.avatar || getDefaultAvatar()"
            class="avatar-image"
            mode="aspectFill"
            @click="changeAvatar"
          />
          <view class="avatar-tip">点击更换头像</view>
        </view>
      </view>

      <!-- 基本信息表单 -->
      <view class="form-section">
        <view class="section-title">基本信息</view>
        
        <view class="form-item">
          <text class="form-label">昵称</text>
          <input 
            v-model="formData.nickname"
            class="form-input"
            placeholder="请输入宝贝昵称"
            maxlength="20"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">性别</text>
          <picker 
            :value="genderIndex"
            :range="genderOptions"
            @change="onGenderChange"
          >
            <view class="picker-input">
              {{ genderOptions[genderIndex] || '请选择性别' }}
              <uni-icons type="arrowright" size="16" color="#ccc" />
            </view>
          </picker>
        </view>
        
        <view class="form-item">
          <text class="form-label">出生日期</text>
          <picker 
            mode="date"
            :value="formData.dob"
            :end="today"
            @change="onDobChange"
          >
            <view class="picker-input">
              {{ formatBirthDate(formData.dob) || '请选择出生日期' }}
              <uni-icons type="arrowright" size="16" color="#ccc" />
            </view>
          </picker>
        </view>
        
        <view class="form-item">
          <text class="form-label">入园日期</text>
          <picker 
            mode="date"
            :value="formData.kindergarten_date"
            :start="formData.dob"
            @change="onKindergartenDateChange"
          >
            <view class="picker-input">
              {{ formatKindergartenDate(formData.kindergarten_date) || '请选择入园日期' }}
              <uni-icons type="arrowright" size="16" color="#ccc" />
            </view>
          </picker>
        </view>
      </view>

      <!-- 兴趣爱好 -->
      <view class="hobbies-section">
        <view class="section-title">兴趣爱好</view>
        <view class="hobbies-input">
          <view class="hobby-tags">
            <view 
              v-for="(hobby, index) in formData.hobbies"
              :key="index"
              class="hobby-tag"
            >
              {{ hobby }}
              <view class="remove-hobby" @click="removeHobby(index)">
                <uni-icons type="clear" size="12" color="#999" />
              </view>
            </view>
          </view>
          <view class="add-hobby">
            <input 
              v-model="newHobby"
              class="hobby-input"
              placeholder="添加新的兴趣爱好"
              maxlength="10"
              @confirm="addHobby"
            />
            <button class="add-hobby-btn" @click="addHobby">添加</button>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部操作栏 -->
    <view class="bottom-bar">
      <button class="cancel-btn" @click="cancel">取消</button>
      <button 
        class="save-btn"
        :disabled="!canSave"
        @click="saveInfo"
      >
        保存
      </button>
    </view>
  </view>
</template>

<script>
import { babyAPI } from '@/apis/baby.js'
import { getCurrentBabyId } from '@/common/utils.js'
import authMixin from '@/common/mixins/uni-auth-mixin.js'

export default {
  name: 'BabyInfo',
  mixins: [authMixin],
  data() {
    return {
      formData: {
        nickname: '',
        gender: 0, // 0-未知 1-男 2-女
        dob: '',
        kindergarten_date: '',
        hobbies: [],
        avatar: ''
      },
      originalData: {},
      newHobby: '',
      genderOptions: ['未设置', '男', '女'],
      genderValues: [0, 1, 2],
      today: '',
      loading: false,
      babyId: null
    }
  },
  computed: {
    genderIndex() {
      return this.genderValues.indexOf(this.formData.gender)
    },
    
    canSave() {
      return this.formData.nickname.trim().length > 0
    }
  },
  onLoad(options) {
    this.initToday()
    this.loadBabyData()
    
    // 如果传入了特定字段，可以定位到该字段
    if (options.field) {
      console.log('编辑字段:', options.field)
    }
  },
  methods: {
    initToday() {
      const today = new Date()
      this.today = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
    },
    
    loadData() {
      // 从Mock数据加载
      // this.formData = { ...mockBabyInfo }
      // this.originalData = { ...mockBabyInfo }
    },
    
    changeAvatar() {
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          this.formData.avatar = res.tempFilePaths[0]
        },
        fail: (err) => {
          console.error('选择头像失败:', err)
          uni.showToast({
            title: '选择头像失败',
            icon: 'none'
          })
        }
      })
    },
    
    onGenderChange(e) {
      const index = e.detail.value
      this.formData.gender = this.genderValues[index]
    },
    
    onDobChange(e) {
      this.formData.dob = e.detail.value
    },
    
    onKindergartenDateChange(e) {
      this.formData.kindergarten_date = e.detail.value
    },
    
    addHobby() {
      const hobby = this.newHobby.trim()
      if (hobby && !this.formData.hobbies.includes(hobby)) {
        this.formData.hobbies.push(hobby)
        this.newHobby = ''
      } else if (this.formData.hobbies.includes(hobby)) {
        uni.showToast({
          title: '该兴趣爱好已存在',
          icon: 'none'
        })
      }
    },
    
    removeHobby(index) {
      this.formData.hobbies.splice(index, 1)
    },
    
    formatBirthDate(dob) {
      if (!dob) return ''
      const date = new Date(dob)
      return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
    },
    
    formatKindergartenDate(date) {
      if (!date) return ''
      const d = new Date(date)
      return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
    },
    
    getDefaultAvatar() {
      return this.formData.gender === 'male' ? '/static/images/boy.svg' : '/static/images/girl.svg'
    },
    
    cancel() {
      const hasChanges = JSON.stringify(this.formData) !== JSON.stringify(this.originalData)
      
      if (hasChanges) {
        uni.showModal({
          title: '确认取消',
          content: '是否放弃当前修改的内容？',
          success: (res) => {
            if (res.confirm) {
              uni.navigateBack()
            }
          }
        })
      } else {
        uni.navigateBack()
      }
    },
    
    async saveInfo() {
      if (!this.canSave) {
        uni.showToast({
          title: '请输入宝贝昵称',
          icon: 'none'
        })
        return
      }
      
      if (this.loading) return
      this.loading = true
      
      uni.showLoading({ title: '保存中...' })
      
      try {
        // 使用统一认证系统检查登录状态
        const isAuthenticated = await this.ensureLoggedIn('请先登录后再保存宝贝信息')
        if (!isAuthenticated) {
          uni.hideLoading()
          return
        }
        
        // 准备数据
        const saveData = {
          nickname: this.formData.nickname.trim(),
          gender: this.formData.gender,
          dob: this.formData.dob,
          hobbies: this.formData.hobbies,
          avatar: this.formData.avatar
        }
        
        let result
        if (this.babyId) {
          // 更新存在的宝贝信息
          saveData.baby_id = this.babyId
          result = await babyAPI.updateBaby(saveData)
        } else {
          // 创建新的宝贝信息
          result = await babyAPI.createBaby(saveData)
          if (result.success) {
            this.babyId = result.data._id
            uni.setStorageSync('current_baby_id', this.babyId)
          }
        }
        
        uni.hideLoading()
        
        if (result.success) {
          uni.showToast({
            title: '保存成功',
            icon: 'success'
          })
          
          // 更新原始数据
          this.originalData = JSON.parse(JSON.stringify(this.formData))
          
          setTimeout(() => {
            uni.navigateBack()
          }, 1500)
        }
      } catch (error) {
        uni.hideLoading()
        console.error('保存宝贝信息失败:', error)
        uni.showToast({
          title: error.message || '保存失败，请重试',
          icon: 'none'
        })
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.baby-info-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
  padding: 20rpx 20rpx 120rpx;
}

.form-container {
  padding: 20rpx;
}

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
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-8px) rotate(180deg); }
}

.avatar-section,
.form-section,
.hobbies-section {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 12rpx 40rpx rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  position: relative;
  overflow: hidden;
}

.avatar-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6rpx;
  background: linear-gradient(135deg, #FF6B6B, #4ECDC4);
}

.form-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6rpx;
  background: linear-gradient(135deg, #4ECDC4, #44A08D);
}

.hobbies-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6rpx;
  background: linear-gradient(135deg, #FFB800, #FFD93D);
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 30rpx;
}

.avatar-edit {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20rpx;
}

.avatar-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: 80rpx;
  border: 4rpx solid #f0f0f0;
}

.avatar-tip {
  font-size: 28rpx;
  color: #999;
}

.form-item {
  display: flex;
  align-items: center;
  margin-bottom: 40rpx;
}

.form-item:last-child {
  margin-bottom: 0;
}

.form-label {
  font-size: 32rpx;
  color: #333;
  width: 150rpx;
  flex-shrink: 0;
}

.form-input {
  flex: 1;
  height: 80rpx;
  padding: 0 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 8rpx;
  font-size: 32rpx;
  color: #333;
}

.form-input:focus {
  border-color: #6C5CE7;
}

.picker-input {
  flex: 1;
  height: 80rpx;
  padding: 0 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 8rpx;
  font-size: 32rpx;
  color: #333;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.hobbies-input {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.hobby-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 15rpx;
}

.hobby-tag {
  display: flex;
  align-items: center;
  gap: 10rpx;
  background-color: #f0f0f0;
  padding: 12rpx 20rpx;
  border-radius: 20rpx;
  font-size: 28rpx;
  color: #333;
}

.remove-hobby {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32rpx;
  height: 32rpx;
  background-color: #ddd;
  border-radius: 16rpx;
}

.add-hobby {
  display: flex;
  gap: 15rpx;
  align-items: center;
}

.hobby-input {
  flex: 1;
  height: 80rpx;
  padding: 0 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 8rpx;
  font-size: 32rpx;
  color: #333;
}

.hobby-input:focus {
  border-color: #6C5CE7;
}

.add-hobby-btn {
  height: 80rpx;
  padding: 0 30rpx;
  background-color: #3cc51f;
  color: #fff;
  border: none;
  border-radius: 8rpx;
  font-size: 28rpx;
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 20rpx;
  padding: 30rpx;
  background: rgba(255, 255, 255, 0.95);
  border-top: 1px solid rgba(238, 238, 238, 0.8);
  z-index: 999;
  box-shadow: 0 -2rpx 16rpx rgba(0, 0, 0, 0.1);
}

.cancel-btn,
.save-btn {
  flex: 1;
  height: 88rpx;
  border: none;
  border-radius: 12rpx;
  font-size: 32rpx;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cancel-btn {
  background-color: #f0f0f0;
  color: #666;
}

.save-btn {
  background: linear-gradient(135deg, #6C5CE7, #A29BFE);
  color: #fff;
  box-shadow: 0 12rpx 40rpx rgba(108, 92, 231, 0.3);
}

.save-btn:active {
  transform: scale(0.98);
  box-shadow: 0 8rpx 32rpx rgba(108, 92, 231, 0.4);
}

.save-btn[disabled] {
  background-color: #ccc;
  color: #999;
}
</style>