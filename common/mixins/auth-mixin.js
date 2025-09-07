// 芝麻日记 - 认证混入
// 为页面提供统一的登录验证和权限检查功能

import AuthManager from '@/common/auth.js'

/**
 * 认证混入
 * 提供页面级的登录状态检查和权限验证
 */
export default {
  data() {
    return {
      // 认证状态
      isAuthenticated: false,
      currentUserId: null,
      authChecking: false
    }
  },
  
  async onLoad() {
    console.log('📄 页面加载 - 执行认证检查')
    await this.checkLoginRequired()
  },
  
  async onShow() {
    console.log('👁️ 页面显示 - 重新检查认证状态')
    await this.checkLoginRequired()
  },
  
  methods: {
    /**
     * 检查登录是否必需
     * @param {Object} options 选项配置
     * @param {boolean} options.force 是否强制检查
     * @param {boolean} options.silent 是否静默检查（不显示错误提示）
     * @returns {Promise<boolean>} 是否通过验证
     */
    async checkLoginRequired(options = {}) {
      if (this.authChecking && !options.force) {
        console.log('⏳ 认证检查进行中，跳过重复检查')
        return this.isAuthenticated
      }
      
      this.authChecking = true
      
      try {
        console.log('🔐 开始页面认证检查')
        
        const result = await AuthManager.checkLoginStatus()
        
        if (result.valid) {
          console.log('✅ 页面认证检查通过')
          this.isAuthenticated = true
          this.currentUserId = result.uid
          
          // 触发认证成功事件
          if (typeof this.onAuthSuccess === 'function') {
            await this.onAuthSuccess(result)
          }
          
          return true
        } else {
          console.log('❌ 页面认证检查失败:', result.reason)
          this.isAuthenticated = false
          this.currentUserId = null
          
          // 处理认证失败
          if (!options.silent) {
            AuthManager.handleLoginInvalid(result.reason)
          }
          
          // 触发认证失败事件
          if (typeof this.onAuthFailure === 'function') {
            await this.onAuthFailure(result)
          }
          
          return false
        }
      } catch (error) {
        console.error('❌ 页面认证检查异常:', error)
        this.isAuthenticated = false
        this.currentUserId = null
        
        if (!options.silent) {
          AuthManager.handleLoginInvalid('CHECK_ERROR')
        }
        
        return false
      } finally {
        this.authChecking = false
      }
    },
    
    /**
     * 静默检查登录状态（不显示错误提示）
     * @returns {Promise<boolean>} 是否已登录
     */
    async checkLoginSilent() {
      return await this.checkLoginRequired({ silent: true })
    },
    
    /**
     * 强制重新检查认证状态
     * @returns {Promise<boolean>} 是否通过验证
     */
    async forceCheckAuth() {
      return await this.checkLoginRequired({ force: true })
    },
    
    /**
     * 确保用户已登录，否则跳转登录页
     * @param {string} message 自定义提示信息
     * @returns {Promise<boolean>} 是否已登录
     */
    async ensureLoggedIn(message) {
      const isLoggedIn = await this.checkLoginSilent()
      
      if (!isLoggedIn) {
        uni.showModal({
          title: '需要登录',
          content: message || '请先登录后继续操作',
          showCancel: false,
          confirmText: '去登录',
          success: () => {
            AuthManager.redirectToLogin()
          }
        })
        return false
      }
      
      return true
    },
    
    /**
     * 获取当前用户ID
     * @returns {string|null} 用户ID
     */
    getCurrentUserId() {
      return this.currentUserId
    },
    
    /**
     * 是否已认证
     * @returns {boolean} 认证状态
     */
    isUserAuthenticated() {
      return this.isAuthenticated
    },
    
    /**
     * 退出登录
     */
    async logout() {
      console.log('🚪 用户主动退出登录')
      
      try {
        // 调用退出登录API（如果有）
        try {
          await uniCloud.callFunction({
            name: 'uni-id-co',
            data: { action: 'logout' }
          })
        } catch (error) {
          console.log('调用退出登录API失败:', error.message)
          // 不影响本地清理流程
        }
        
        // 清除本地登录数据
        AuthManager.clearLoginData()
        
        // 更新组件状态
        this.isAuthenticated = false
        this.currentUserId = null
        
        // 显示退出成功提示
        uni.showToast({
          title: '已退出登录',
          icon: 'success'
        })
        
        // 跳转到登录页
        setTimeout(() => {
          AuthManager.redirectToLogin()
        }, 1000)
        
      } catch (error) {
        console.error('退出登录异常:', error)
        uni.showToast({
          title: '退出登录失败',
          icon: 'error'
        })
      }
    }
  }
}

/**
 * 创建需要认证的页面混入
 * @param {Object} options 配置选项
 * @param {boolean} options.requireAuth 是否需要强制认证（默认true）
 * @param {string} options.authFailRedirect 认证失败跳转页面
 * @returns {Object} 混入对象
 */
export function createAuthMixin(options = {}) {
  const defaultOptions = {
    requireAuth: true,
    authFailRedirect: '/uni_modules/uni-id-pages/pages/login/login-withoutpwd'
  }
  
  const config = { ...defaultOptions, ...options }
  
  return {
    mixins: [exports.default], // 继承基础认证混入
    
    async onLoad() {
      if (config.requireAuth) {
        const isAuthenticated = await this.checkLoginRequired()
        if (!isAuthenticated && config.authFailRedirect) {
          uni.reLaunch({ url: config.authFailRedirect })
          return
        }
      }
      
      // 调用页面自定义的onLoad
      if (this.$options.methods && this.$options.methods.pageOnLoad) {
        await this.pageOnLoad.apply(this, arguments)
      }
    }
  }
}

/**
 * 可选认证混入（不强制要求登录）
 */
export const optionalAuthMixin = createAuthMixin({ requireAuth: false })

/**
 * 强制认证混入（必须登录）
 */
export const requiredAuthMixin = createAuthMixin({ requireAuth: true })