/**
 * 芝麻日记 - 基于 uni-id-pages 的统一认证混入
 * 
 * 🔧 FIXED 2025-01-06: Token同步问题修复版本 - 强制重编译
 * 
 * 使用 uni-app 官方成熟的认证接口，替换自定义认证方案
 * 
 * 核心特性：
 * 1. 使用 uni-id-pages 的 store 管理登录状态
 * 2. 统一的登录检查和跳转逻辑  
 * 3. 自动处理 token 过期和认证失败
 * 4. 集成官方的登录回调机制
 * 5. 🆕 登录成功后自动Token同步
 */

import { store } from '@/uni_modules/uni-id-pages/common/store.js'

export default {
  data() {
    return {
      // 认证状态标记
      authCheckInProgress: false
    }
  },
  
  computed: {
    // 基于 uni-id-pages 的登录状态
    isLoggedIn() {
      return store.hasLogin && this.getUserInfo() && Object.keys(this.getUserInfo()).length > 0
    },
    
    // 获取用户信息
    userInfo() {
      return this.getUserInfo()
    }
  },
  
  onLoad() {
    // 页面加载时自动进行认证检查
    this.checkAuthenticationRequired()
  },
  
  onShow() {
    // 页面显示时重新检查认证状态
    this.recheckAuthentication()
  },
  
  methods: {
    /**
     * 获取用户信息（基于 uni-id-pages）
     */
    getUserInfo() {
      return store.userInfo || {}
    },
    
    /**
     * 检查用户是否已认证
     */
    isUserAuthenticated() {
      const userInfo = this.getUserInfo()
      const hasLogin = store.hasLogin
      const tokenValid = this.isTokenValid()
      
      console.log('🔍 认证状态检查:', {
        hasLogin,
        hasUserInfo: Object.keys(userInfo).length > 0,
        tokenValid
      })
      
      return hasLogin && Object.keys(userInfo).length > 0 && tokenValid
    },
    
    /**
     * 检查 token 是否有效
     */
    isTokenValid() {
      try {
        const currentUserInfo = uniCloud.getCurrentUserInfo()
        const tokenExpired = currentUserInfo.tokenExpired
        const now = Date.now()
        
        return tokenExpired && tokenExpired > now
      } catch (error) {
        console.log('⚠️ Token检查失败:', error)
        return false
      }
    },
    
    /**
     * 页面加载时的认证检查
     */
    async checkAuthenticationRequired() {
      if (this.authCheckInProgress) return
      this.authCheckInProgress = true
      
      console.log('📄 页面加载 - 执行认证检查')
      
      try {
        if (!this.isUserAuthenticated()) {
          console.log('🔐 用户未认证，跳转到登录页面')
          this.redirectToLogin()
        } else {
          console.log('✅ 页面认证检查通过')
          // 认证成功，调用页面特定的回调
          if (typeof this.onAuthSuccess === 'function') {
            await this.onAuthSuccess()
          }
        }
      } finally {
        this.authCheckInProgress = false
      }
    },
    
    /**
     * 页面显示时重新检查认证
     */
    recheckAuthentication() {
      if (this.authCheckInProgress) {
        console.log('⏳ 认证检查进行中，跳过重复检查')
        return
      }
      
      console.log('👁️ 页面显示 - 重新检查认证状态')
      
      if (!this.isUserAuthenticated()) {
        console.log('🔐 认证状态失效，重新认证')
        this.checkAuthenticationRequired()
      } else if (typeof this.onAuthSuccess === 'function') {
        // 认证有效，刷新数据
        this.onAuthSuccess()
      }
    },
    
    /**
     * 确保用户已登录，如果未登录则显示提示并跳转
     * @param {string} message 提示信息
     * @returns {Promise<boolean>} 是否已登录
     */
    async ensureLoggedIn(message = '请先登录后再继续操作') {
      if (this.isUserAuthenticated()) {
        return true
      }
      
      console.log('🚫 用户未登录，显示登录提示')
      
      return new Promise((resolve) => {
        uni.showModal({
          title: '未登录',
          content: message,
          success: (res) => {
            if (res.confirm) {
              this.redirectToLogin()
            }
            resolve(false)
          }
        })
      })
    },
    
    /**
     * 跳转到登录页面
     */
    redirectToLogin() {
      console.log('🔄 跳转到登录页面')
      uni.navigateTo({
        url: '/uni_modules/uni-id-pages/pages/login/login-withoutpwd'
      })
    },
    
    /**
     * 登出功能
     */
    async logout() {
      try {
        console.log('🚪 执行登出')
        const { mutations } = await import('@/uni_modules/uni-id-pages/common/store.js')
        await mutations.logout()
      } catch (error) {
        console.error('❌ 登出失败:', error)
        // 即使登出接口失败，也要清除本地状态
        uni.removeStorageSync('uni_id_token')
        uni.removeStorageSync('uni-id-pages-userInfo')
        this.redirectToLogin()
      }
    },
    
    /**
     * 监听登录成功事件
     */
    listenLoginSuccess() {
      // 监听 uni-id-pages 的登录成功事件
      uni.$on('uni-id-pages-login-success', async () => {
        console.log('🎉 接收到登录成功事件')
        
        // 等待一小段时间确保token已设置
        await new Promise(resolve => setTimeout(resolve, 500))
        
        // 强制同步token到uniCloud
        try {
          const token = uni.getStorageSync('uni_id_token')
          if (token) {
            uni.setStorageSync('unicloud_token', token)
            const tokenExpired = uni.getStorageSync('uni_id_token_expired')
            if (tokenExpired) {
              uni.setStorageSync('unicloud_token_expired', tokenExpired)
            }
            console.log('✅ 登录成功后token同步完成')
          }
        } catch (error) {
          console.log('⚠️ Token同步失败:', error)
        }
        
        this.checkAuthenticationRequired()
      })
    },
    
    /**
     * 监听登出事件  
     */
    listenLogout() {
      // 监听 uni-id-pages 的登出事件
      uni.$on('uni-id-pages-logout', () => {
        console.log('👋 接收到登出事件')
        // 清理页面状态
        if (typeof this.onLogout === 'function') {
          this.onLogout()
        }
      })
    }
  },
  
  created() {
    // 注册事件监听
    this.listenLoginSuccess()
    this.listenLogout()
  },
  
  destroyed() {
    // 移除事件监听
    uni.$off('uni-id-pages-login-success')
    uni.$off('uni-id-pages-logout')
  }
}