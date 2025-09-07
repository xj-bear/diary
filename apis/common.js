// 芝麻日记 - 统一API调用管理器
// 集成新的认证系统，标准化云函数和云对象调用

import AuthManager from '@/common/auth.js'

/**
 * 统一API调用管理器
 * 提供标准化的云函数和云对象调用接口
 */
export class ApiManager {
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
      
      // 预先检查登录状态（可选）
      if (options.checkAuth !== false) {
        const authResult = await AuthManager.checkLoginStatus()
        if (!authResult.valid) {
          console.log('❌ 预检查认证失败:', authResult.reason)
          AuthManager.handleLoginInvalid(authResult.reason)
          throw new Error('用户未登录')
        }
      }
      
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
      
      // 预先检查登录状态（可选）
      if (options.checkAuth !== false) {
        const authResult = await AuthManager.checkLoginStatus()
        if (!authResult.valid) {
          console.log('❌ 预检查认证失败:', authResult.reason)
          AuthManager.handleLoginInvalid(authResult.reason)
          throw new Error('用户未登录')
        }
      }
      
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
   * 统一响应处理
   * @param {object} result 响应结果
   * @param {string} apiName API名称（用于日志）
   * @returns {object} 处理后的结果
   */
  static handleResponse(result, apiName) {
    // 检查是否是认证错误
    if (result && result.success === false && result.code === 401) {
      console.log(`🚫 API认证失败: ${apiName}`, result)
      AuthManager.handleLoginInvalid('API_AUTH_FAILED')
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
    
    // 检查是否是认证相关错误
    const authErrorKeywords = [
      '用户未登录',
      'TOKEN_INVALID', 
      'INVALID_TOKEN',
      'TOKEN_EXPIRED',
      '认证失败',
      'unauthorized'
    ]
    
    const isAuthError = authErrorKeywords.some(keyword => 
      error.message && error.message.toLowerCase().includes(keyword.toLowerCase())
    )
    
    if (isAuthError || error.code === 'TOKEN_INVALID') {
      console.log(`🔐 检测到认证错误: ${apiName}`)
      AuthManager.handleLoginInvalid('API_TOKEN_INVALID')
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
}

// 向后兼容的导出函数
export async function callCloudFunction(functionName, action, data = {}) {
  return ApiManager.callCloudFunction(functionName, action, data)
}

export async function callCloudObject(objectName, method, params = {}) {
  return ApiManager.callCloudObject(objectName, method, params)
}

/**
 * 显示加载中
 * @param {string} title 加载提示文字
 */
export function showLoading(title = '加载中...') {
  uni.showLoading({ title, mask: true });
}

/**
 * 隐藏加载中
 */
export function hideLoading() {
  uni.hideLoading();
}

/**
 * 显示成功提示
 * @param {string} title 提示文字
 */
export function showSuccess(title) {
  uni.showToast({ title, icon: 'success' });
}

/**
 * 显示错误提示
 * @param {string} title 提示文字
 */
export function showError(title) {
  uni.showToast({ title, icon: 'none' });
}
