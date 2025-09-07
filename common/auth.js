// 芝麻日记 - 统一认证管理器
// 实现多重验证机制和统一登录状态管理

/**
 * 统一认证管理器
 * 提供登录状态检查、Token验证、错误处理等功能
 */
export class AuthManager {
  /**
   * 多重验证机制检查登录状态
   * @returns {Promise<Object>} 验证结果 { valid: boolean, reason?: string, uid?: string }
   */
  static async checkLoginStatus() {
    try {
      console.log('🔍 开始登录状态检查...')
      
      // 1. Token存在性检查
      const token = uni.getStorageSync('uni_id_token')
      if (!token) {
        console.log('❌ Token不存在')
        return { valid: false, reason: 'TOKEN_MISSING' }
      }
      
      console.log('✅ Token存在:', token.substring(0, 50) + '...')
      
      // 2. Token格式验证和解析
      try {
        const payload = this.parseToken(token)
        console.log('✅ Token解析成功:', { uid: payload.uid, exp: payload.exp })
        
        if (!payload.uid || !payload.exp) {
          console.log('❌ Token格式无效: 缺少必要字段')
          return { valid: false, reason: 'TOKEN_INVALID_FORMAT' }
        }
        
        // 3. Token过期检查
        const now = Date.now()
        const expiredTime = payload.exp * 1000
        
        if (expiredTime < now) {
          console.log('❌ Token已过期:', {
            expiredTime: new Date(expiredTime).toLocaleString(),
            currentTime: new Date(now).toLocaleString()
          })
          return { valid: false, reason: 'TOKEN_EXPIRED' }
        }
        
        console.log('✅ Token未过期，剩余时间:', Math.floor((expiredTime - now) / 1000 / 60), '分钟')
        
        // 4. 会话状态一致性校验
        const userInfo = uni.getStorageSync('uni-id-pages-userInfo')
        if (!userInfo || userInfo.uid !== payload.uid) {
          console.log('⚠️ 用户信息不一致，但Token有效')
          // 不强制失败，允许Token有效的情况下继续
        }
        
        console.log('✅ 登录状态验证通过')
        return { 
          valid: true, 
          uid: payload.uid,
          userInfo: payload
        }
        
      } catch (error) {
        console.log('❌ Token解析失败:', error.message)
        return { valid: false, reason: 'TOKEN_PARSE_ERROR' }
      }
      
    } catch (error) {
      console.error('❌ 登录状态检查异常:', error)
      return { valid: false, reason: 'CHECK_ERROR' }
    }
  }
  
  /**
   * 解析JWT Token
   * @param {string} token JWT Token
   * @returns {Object} 解析后的payload
   */
  static parseToken(token) {
    try {
      // JWT格式: header.payload.signature
      const parts = token.split('.')
      if (parts.length !== 3) {
        throw new Error('Token格式错误')
      }
      
      // 解析payload部分 (Base64URL解码)
      const payload = parts[1]
      // 添加padding如果需要
      const paddedPayload = payload + '='.repeat((4 - payload.length % 4) % 4)
      
      // Base64URL解码
      const decodedPayload = this.base64UrlDecode(paddedPayload)
      const parsedPayload = JSON.parse(decodedPayload)
      
      return parsedPayload
    } catch (error) {
      console.error('Token解析失败:', error)
      throw new Error('Token解析失败: ' + error.message)
    }
  }
  
  /**
   * Base64URL解码
   * @param {string} str Base64URL编码的字符串
   * @returns {string} 解码后的字符串
   */
  static base64UrlDecode(str) {
    // 将Base64URL转换为Base64
    str = str.replace(/-/g, '+').replace(/_/g, '/')
    
    // 使用uni-app的base64解码
    // 注意：这里使用简单的atob替代，实际项目中可能需要更完善的实现
    try {
      // 对于小程序环境，需要使用其他方式
      if (typeof atob !== 'undefined') {
        return atob(str)
      } else {
        // 小程序环境的Base64解码
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
        let result = ''
        let i = 0
        
        while (i < str.length) {
          const encoded1 = chars.indexOf(str.charAt(i++))
          const encoded2 = chars.indexOf(str.charAt(i++))
          const encoded3 = chars.indexOf(str.charAt(i++))
          const encoded4 = chars.indexOf(str.charAt(i++))
          
          const bitmap = (encoded1 << 18) | (encoded2 << 12) | (encoded3 << 6) | encoded4
          
          result += String.fromCharCode((bitmap >> 16) & 255)
          if (encoded3 !== 64) result += String.fromCharCode((bitmap >> 8) & 255)
          if (encoded4 !== 64) result += String.fromCharCode(bitmap & 255)
        }
        
        return result
      }
    } catch (error) {
      throw new Error('Base64解码失败')
    }
  }
  
  /**
   * 统一登录失效处理
   * @param {string} reason 失效原因
   * @param {Object} options 选项配置
   */
  static handleLoginInvalid(reason, options = {}) {
    console.log(`🚫 登录失效处理: ${reason}`)
    
    const reasonMessages = {
      'TOKEN_MISSING': 'Token不存在',
      'TOKEN_EXPIRED': 'Token已过期',
      'TOKEN_INVALID_FORMAT': 'Token格式无效',
      'TOKEN_PARSE_ERROR': 'Token解析失败',
      'API_AUTH_FAILED': 'API认证失败',
      'API_TOKEN_INVALID': 'API Token无效',
      'CHECK_ERROR': '登录检查异常'
    }
    
    // 清除所有登录相关存储
    this.clearLoginData()
    
    // 显示提示信息
    const message = reasonMessages[reason] || '登录状态异常'
    const showModal = options.showModal !== false // 默认显示弹窗
    
    if (showModal) {
      uni.showModal({
        title: '登录已过期',
        content: `${message}，请重新登录后继续操作`,
        showCancel: false,
        confirmText: '去登录',
        success: () => {
          this.redirectToLogin()
        }
      })
    } else {
      uni.showToast({
        title: message,
        icon: 'none'
      })
      // 延迟跳转，让用户看到提示
      setTimeout(() => {
        this.redirectToLogin()
      }, 1500)
    }
  }
  
  /**
   * 清除登录数据
   */
  static clearLoginData() {
    console.log('🧹 清除登录数据')
    
    const keysToRemove = [
      'uni_id_token',
      'uni_id_token_expired',
      'userInfo',
      'uniIdToken',
      'uni-id-pages-userInfo',
      'current_baby_id' // 也清除当前宝贝ID
    ]
    
    keysToRemove.forEach(key => {
      try {
        uni.removeStorageSync(key)
        console.log(`✅ 已清除: ${key}`)
      } catch (error) {
        console.error(`❌ 清除存储失败: ${key}`, error)
      }
    })
  }
  
  /**
   * 跳转到登录页面
   */
  static redirectToLogin() {
    console.log('🔄 跳转到登录页面')
    
    try {
      // 使用reLaunch确保清除页面栈
      uni.reLaunch({
        url: '/uni_modules/uni-id-pages/pages/login/login-withoutpwd',
        fail: (error) => {
          console.error('跳转登录页失败:', error)
          // 备用跳转方案
          uni.navigateTo({
            url: '/uni_modules/uni-id-pages/pages/login/login-withoutpwd'
          })
        }
      })
    } catch (error) {
      console.error('跳转登录页异常:', error)
    }
  }
  
  /**
   * 获取当前用户ID
   * @returns {Promise<string|null>} 用户ID或null
   */
  static async getCurrentUserId() {
    const result = await this.checkLoginStatus()
    return result.valid ? result.uid : null
  }
  
  /**
   * 检查是否已登录（简化版）
   * @returns {Promise<boolean>} 是否已登录
   */
  static async isLoggedIn() {
    const result = await this.checkLoginStatus()
    return result.valid
  }
  
  /**
   * 刷新Token（如果支持）
   * @returns {Promise<boolean>} 是否刷新成功
   */
  static async refreshToken() {
    console.log('🔄 尝试刷新Token')
    
    try {
      // 检查是否有refresh token
      const refreshToken = uni.getStorageSync('uni_id_refresh_token')
      if (!refreshToken) {
        console.log('❌ 没有refresh token')
        return false
      }
      
      // 调用refresh接口（需要后端支持）
      // 这里是示例实现，实际需要根据后端接口调整
      const result = await uniCloud.callFunction({
        name: 'uni-id-co',
        data: {
          action: 'refreshToken',
          refresh_token: refreshToken
        }
      })
      
      if (result.result && result.result.token) {
        // 更新Token
        uni.setStorageSync('uni_id_token', result.result.token)
        console.log('✅ Token刷新成功')
        return true
      }
      
      console.log('❌ Token刷新失败')
      return false
      
    } catch (error) {
      console.error('❌ Token刷新异常:', error)
      return false
    }
  }
}

// 导出便捷方法
export const checkLoginStatus = AuthManager.checkLoginStatus.bind(AuthManager)
export const handleLoginInvalid = AuthManager.handleLoginInvalid.bind(AuthManager)
export const getCurrentUserId = AuthManager.getCurrentUserId.bind(AuthManager)
export const isLoggedIn = AuthManager.isLoggedIn.bind(AuthManager)
export const clearLoginData = AuthManager.clearLoginData.bind(AuthManager)

// 默认导出
export default AuthManager