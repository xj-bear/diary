/**
 * 芝麻日记 - 基于 uni-id-pages 的统一API调用管理器
 * 
 * 🔧 FIXED 2025-01-06: Token同步问题修复版本 - 强制重编译
 * 
 * 使用 uni-app 官方认证系统，完全兼容 uni-id-pages
 * 
 * 核心特性：
 * 1. 使用 uniCloud.getCurrentUserInfo() 获取认证信息
 * 2. 自动处理 token 过期和认证失败
 * 3. 统一的错误处理和用户提示
 * 4. 兼容 uni-id-pages 的登录流程
 * 5. 🆕 多重token获取机制，解决同步问题
 */

import { store, mutations } from '@/uni_modules/uni-id-pages/common/store.js'

/**
 * 基于 uni-id-pages 的统一API管理器
 */
export class UniApiManager {
  
  /**
   * 统一云函数调用
   * @param {string} functionName 云函数名称 
   * @param {string} action 操作名称
   * @param {object} data 请求数据
   * @param {object} options 调用选项
   * @returns {Promise<object>} 返回结果
   */
  static async callCloudFunction(functionName, action, data = {}, options = {}) {
    try {
      console.log(`🔄 调用云函数: ${functionName}/${action}`, data)
      
      // 检查认证状态
      if (options.checkAuth !== false) {
        const authValid = this.checkAuthenticationStatus()
        if (!authValid) {
          console.log('❌ 预检查认证失败')
          this.handleAuthFailure('需要登录后才能进行此操作')
          throw new Error('用户未登录')
        }
      }
      
      // 调用云函数
      const result = await uniCloud.callFunction({
        name: functionName,
        data: { action, data }
      })
      
      console.log(`📝 云函数返回: ${functionName}/${action}`, result.result)
      return this.handleResponse(result.result, `${functionName}/${action}`)
      
    } catch (error) {
      console.error(`❌ 云函数调用异常: ${functionName}/${action}`, error)
      return this.handleError(error, `${functionName}/${action}`)
    }
  }
  
  /**
   * 统一云对象调用
   * @param {string} objectName 云对象名称
   * @param {string} method 方法名称
   * @param {object} params 请求参数
   * @param {object} options 调用选项
   * @returns {Promise<object>} 返回结果
   */
  static async callCloudObject(objectName, method, params = {}, options = {}) {
    try {
      console.log(`🔄 调用云对象: ${objectName}.${method}`, params)
      
      // 检查认证状态
      if (options.checkAuth !== false) {
        const authValid = this.checkAuthenticationStatus()
        if (!authValid) {
          console.log('❌ 预检查认证失败')
          this.handleAuthFailure('需要登录后才能进行此操作')
          throw new Error('用户未登录')
        }
      }
      
      // 调用云对象
      const cloudObject = uniCloud.importObject(objectName)
      const result = await cloudObject[method](params)
      
      console.log(`📝 云对象返回: ${objectName}.${method}`, result)
      return this.handleResponse(result, `${objectName}.${method}`)
      
    } catch (error) {
      console.error(`❌ 云对象调用异常: ${objectName}.${method}`, error)
      return this.handleError(error, `${objectName}.${method}`)
    }
  }
  
  /**
   * 检查认证状态（基于 uni-id-pages）- 修复token同步问题
   * @returns {boolean} 是否已认证
   */
  static checkAuthenticationStatus() {
    try {
      // 1. 检查 store 中的登录状态
      if (!store.hasLogin) {
        console.log('🔍 认证检查: store 显示未登录')
        return false
      }
      
      // 2. 检查用户信息
      const userInfo = store.userInfo
      if (!userInfo || Object.keys(userInfo).length === 0) {
        console.log('🔍 认证检查: 用户信息为空')
        return false
      }
      
      // 3. 多重token获取机制（关键修复）
      let token = null
      let tokenExpired = null
      
      // 方式1: 尝试从uniCloud获取
      try {
        const currentUserInfo = uniCloud.getCurrentUserInfo()
        token = currentUserInfo.token
        tokenExpired = currentUserInfo.tokenExpired
        if (token) {
          console.log('🔍 认证检查: 从uniCloud获取到token')
        }
      } catch (error) {
        console.log('⚠️ uniCloud.getCurrentUserInfo()失败:', error.message)
      }
      
      // 方式2: 从uni存储获取
      if (!token) {
        token = uni.getStorageSync('uni_id_token')
        const expiredTime = uni.getStorageSync('uni_id_token_expired')
        if (token) {
          tokenExpired = expiredTime
          console.log('🔍 认证检查: 从uni存储获取到token')
        }
      }
      
      // 方式3: 从uni-id-pages存储获取
      if (!token) {
        token = uni.getStorageSync('unicloud_token')
        if (token) {
          console.log('🔍 认证检查: 从unicloud存储获取到token')
        }
      }
      
      if (!token) {
        console.log('❌ 认证检查: 所有方式都未获取到token')
        // 尝试同步token
        this.syncTokenWithUniId()
        return false
      }
      
      // 4. 检查 token 是否过期
      if (tokenExpired && tokenExpired <= Date.now()) {
        console.log('🔍 认证检查: token 已过期')
        return false
      }
      
      console.log('✅ 认证检查: token获取成功，状态有效')
      return true
      
    } catch (error) {
      console.error('❌ 认证状态检查失败:', error)
      return false
    }
  }
  
  /**
   * 同步token到uniCloud环境
   * @returns {Promise<boolean>} 是否同步成功
   */
  static async syncTokenWithUniId() {
    try {
      console.log('🔄 尝试同步token到uniCloud...')
      
      // 从uni-id-pages获取token
      const token = uni.getStorageSync('uni_id_token')
      const tokenExpired = uni.getStorageSync('uni_id_token_expired')
      
      if (token) {
        // 手动设置到uniCloud环境
        uni.setStorageSync('unicloud_token', token)
        if (tokenExpired) {
          uni.setStorageSync('unicloud_token_expired', tokenExpired)
        }
        console.log('✅ Token同步成功')
        return true
      }
      
      console.log('⚠️ 未找到可同步的token')
      return false
    } catch (error) {
      console.error('❌ Token同步失败:', error)
      return false
    }
  }
  
  /**
   * 统一响应处理
   * @param {object} result 响应结果
   * @param {string} apiName API名称（用于日志）
   * @returns {object} 处理后的结果
   */
  static handleResponse(result, apiName) {
    // 检查认证错误
    if (result && result.success === false && result.code === 401) {
      console.log(`🚫 API认证失败: ${apiName}`, result)
      this.handleAuthFailure('登录状态已失效，请重新登录')
      throw new Error('认证失败')
    }
    
    // 检查业务逻辑错误
    if (result && result.success === false) {
      const errorMsg = result.message || '操作失败'
      console.log(`⚠️ API业务错误: ${apiName}`, result)
      
      // 根据错误码进行特殊处理
      switch (result.code) {
        case 403:
          uni.showToast({ title: '无权限操作', icon: 'none' })
          break
        case 404:
          uni.showToast({ title: '资源不存在', icon: 'none' })
          break
        default:
          if (result.code !== 400) { // 400通常是参数错误，由调用方处理
            uni.showToast({ title: errorMsg, icon: 'none' })
          }
      }
      
      throw new Error(errorMsg)
    }
    
    return result
  }
  
  /**
   * 统一错误处理
   * @param {Error} error 错误对象
   * @param {string} apiName API名称（用于日志）
   * @throws {Error} 重新抛出处理后的错误
   */
  static handleError(error, apiName) {
    console.error(`🚨 API调用错误: ${apiName}`, error)
    
    // 检查认证相关错误
    const authErrorKeywords = [
      '用户未登录',
      'TOKEN_INVALID', 
      'INVALID_TOKEN',
      'TOKEN_EXPIRED',
      '认证失败',
      'unauthorized',
      'uni-id-token-expired',
      'uni-id-check-token-failed'
    ]
    
    const isAuthError = authErrorKeywords.some(keyword => 
      error.message && error.message.toLowerCase().includes(keyword.toLowerCase())
    )
    
    if (isAuthError || error.code === 'TOKEN_INVALID') {
      console.log(`🔐 检测到认证错误: ${apiName}`)
      this.handleAuthFailure('登录状态已失效，请重新登录')
    } else if (error.message && error.message.includes('网络')) {
      // 网络错误
      uni.showToast({
        title: '网络连接失败，请检查网络',
        icon: 'none'
      })
    } else if (error.message && !error.message.includes('用户取消')) {
      // 其他错误（排除用户主动取消的操作）
      uni.showToast({ 
        title: error.message || '操作失败', 
        icon: 'none' 
      })
    }
    
    throw error
  }
  
  /**
   * 处理认证失败 - 增加token同步重试机制
   * @param {string} message 错误提示
   */
  static async handleAuthFailure(message = '登录状态已失效，请重新登录') {
    console.log('🚫 处理认证失败')
    
    // 尝试token同步修复
    const syncSuccess = await this.syncTokenWithUniId()
    if (syncSuccess) {
      console.log('✅ Token同步修复成功，重新检查认证状态')
      const authValid = this.checkAuthenticationStatus()
      if (authValid) {
        console.log('🎉 认证状态修复成功，无需重新登录')
        return // 修复成功，不需要跳转登录页
      }
    }
    
    // 清除认证状态
    mutations.setUserInfo({}, { cover: true })
    
    // 显示提示并跳转到登录页
    uni.showModal({
      title: '认证失败',
      content: message,
      showCancel: false,
      success: () => {
        uni.navigateTo({
          url: '/uni_modules/uni-id-pages/pages/login/login-withoutpwd'
        })
      }
    })
  }
  
  /**
   * 刷新 token
   * @returns {Promise<boolean>} 是否刷新成功
   */
  static async refreshToken() {
    try {
      console.log('🔄 尝试刷新 token')
      
      const uniIdCo = uniCloud.importObject("uni-id-co")
      const result = await uniIdCo.refreshToken()
      
      if (result.errCode === 0) {
        console.log('✅ Token 刷新成功')
        return true
      } else {
        console.log('❌ Token 刷新失败:', result.errMsg)
        this.handleAuthFailure('登录已过期，请重新登录')
        return false
      }
    } catch (error) {
      console.error('❌ Token 刷新异常:', error)
      this.handleAuthFailure('登录已过期，请重新登录')
      return false
    }
  }
}

// 向后兼容的导出函数
export async function callCloudFunction(functionName, action, data = {}) {
  return UniApiManager.callCloudFunction(functionName, action, data)
}

export async function callCloudObject(objectName, method, params = {}) {
  return UniApiManager.callCloudObject(objectName, method, params)
}

// 工具函数
export function showLoading(title = '加载中...') {
  uni.showLoading({ title, mask: true });
}

export function hideLoading() {
  uni.hideLoading();
}

export function showSuccess(title) {
  uni.showToast({ title, icon: 'success' });
}

export function showError(title) {
  uni.showToast({ title, icon: 'none' });
}

// 默认导出
export default UniApiManager