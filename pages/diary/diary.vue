<template>
  <view class="diary-page">
    <!-- 背景装饰 -->
    <view class="bg-decoration">
      <view class="decoration-circle circle-1"></view>
      <view class="decoration-circle circle-2"></view>
      <view class="decoration-circle circle-3"></view>
    </view>


    <!-- Tab切换头部 -->
    <view class="tab-header">
      <view 
        class="tab-item"
        :class="{ active: activeTab === 'diary' }"
        @click="switchTab('diary')"
      >
        幼儿园日记
      </view>
      <view 
        class="tab-item"
        :class="{ active: activeTab === 'quote' }"
        @click="switchTab('quote')"
      >
        经典语录
      </view>
    </view>

    <!-- 内容区域 -->
    <view class="tab-content">
      <!-- 幼儿园日记 -->
      <view v-if="activeTab === 'diary'" class="diary-content">
        <diary-list :diaries="diaries" @edit="editDiary" @delete="deleteDiary" @ai-summary="aiSummary" />
      </view>

      <!-- 经典语录 -->
      <view v-if="activeTab === 'quote'" class="quote-content">
        <quote-input @add="addQuote" />
        <quote-list :quotes="quotes" @edit="editQuote" @delete="deleteQuote" />
      </view>
    </view>

    <!-- 悬浮按钮 -->
    <fab-button 
      v-if="activeTab === 'diary'"
      icon="plus"
      @click="createDiary"
    />
  </view>
</template>

<script>
import { mockDiaries, mockQuotes } from '@/mock/mock-data.js'
import DiaryList from './components/diary-list.vue'
import QuoteInput from './components/quote-input.vue'
import QuoteList from './components/quote-list.vue'
import FabButton from '@/components/fab-button.vue'

export default {
  name: 'DiaryPage',
  components: {
    DiaryList,
    QuoteInput,
    QuoteList,
    FabButton
  },
  data() {
    return {
      activeTab: 'diary',
      diaries: [],
      quotes: []
    }
  },
  onLoad(options) {
    // 处理从首页跳转过来的tab参数
    if (options && options.tab) {
      this.activeTab = options.tab
    }
    this.loadMockData()
  },
  onShow() {
    // 检查是否有存储的tab参数
    const storedTab = uni.getStorageSync('diary_active_tab')
    if (storedTab) {
      this.activeTab = storedTab
      uni.removeStorageSync('diary_active_tab')
    }
  },
  methods: {
    
    switchTab(tab) {
      this.activeTab = tab
    },
    
    loadMockData() {
      this.diaries = mockDiaries
      this.quotes = mockQuotes
    },
    
    createDiary() {
      uni.navigateTo({
        url: '/pages/diary/create-diary'
      })
    },
    
    editDiary(diary) {
      uni.navigateTo({
        url: `/pages/diary/edit-diary?id=${diary._id}`
      })
    },
    
    deleteDiary(diary) {
      uni.showModal({
        title: '确认删除',
        content: '确定要删除这条日记吗？',
        success: (res) => {
          if (res.confirm) {
            const index = this.diaries.findIndex(item => item._id === diary._id)
            if (index > -1) {
              this.diaries.splice(index, 1)
              uni.showToast({
                title: '删除成功',
                icon: 'success'
              })
            }
          }
        }
      })
    },
    
    aiSummary(diary) {
      uni.showToast({
        title: 'AI总结功能开发中',
        icon: 'none'
      })
    },
    
    addQuote(quote) {
      this.quotes.unshift({
        _id: 'quote_' + Date.now(),
        content: quote.content,
        image_urls: quote.image_urls || [],
        create_date: new Date().toISOString()
      })
      uni.showToast({
        title: '添加成功',
        icon: 'success'
      })
    },
    
    editQuote(quote) {
      // 编辑语录功能
    },
    
    deleteQuote(quote) {
      uni.showModal({
        title: '确认删除',
        content: '确定要删除这条语录吗？',
        success: (res) => {
          if (res.confirm) {
            const index = this.quotes.findIndex(item => item._id === quote._id)
            if (index > -1) {
              this.quotes.splice(index, 1)
              uni.showToast({
                title: '删除成功',
                icon: 'success'
              })
            }
          }
        }
      })
    }
  }
}
</script>

<style scoped>
.diary-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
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
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 30rpx;
  position: relative;
  z-index: 1;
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

.tab-header {
  display: flex;
  background: rgba(255, 255, 255, 0.95);
  padding: 10rpx;
  border-radius: 20rpx;
  margin: 20rpx 20rpx 0;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
  position: relative;
  z-index: 1;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 20rpx 0;
  font-size: 32rpx;
  color: #666;
  border-radius: 16rpx;
  transition: all 0.3s ease;
  position: relative;
}

.tab-item.active {
  background: linear-gradient(135deg, #FF6B6B, #4ECDC4);
  color: #fff;
  font-weight: bold;
  transform: scale(1.02);
  box-shadow: 0 2rpx 8rpx rgba(255, 107, 107, 0.25);
}

.tab-content {
  flex: 1;
  padding: 20rpx;
  position: relative;
  z-index: 1;
}

.diary-content,
.quote-content {
  min-height: calc(100vh - 300rpx);
}
</style>