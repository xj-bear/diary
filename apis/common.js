// 芝麻日记 - 通用API调用封装

/**
 * 处理认证错误
 */
async function handleAuthError() {
  console.log('🔑 处理认证错误，清除登录状态')
  
  try {
    // 清除登录相关存储
    const keysToRemove = [
      'uni_id_token',
      'uni_id_token_expired',
      'userInfo',
      'uniIdToken',
      'uni-id-pages-userInfo'
    ]
    
    keysToRemove.forEach(key => {
      try {
        uni.removeStorageSync(key)
      } catch (error) {
        console.error(`清除存储失败: ${key}`, error)
      }
    })
    
    // 显示登录提示
    uni.showModal({
      title: '登录已过期',
      content: '请重新登录后继续操作',
      showCancel: false,
      confirmText: '去登录',
      success: () => {
        uni.reLaunch({
          url: '/uni_modules/uni-id-pages/pages/login/login-withoutpwd'
        })
      }
    })
  } catch (error) {
    console.error('处理认证错误失败:', error)
  }
}

/**
 * 统一云函数调用方法
 * @param {string} functionName 云函数名称
 * @param {string} action 操作名称
 * @param {object} data 请求数据
 * @returns {Promise<object>} 返回结果
 */
export async function callCloudFunction(functionName, action, data = {}) {
  try {
    console.log(`🔄 调用云函数: ${functionName}/${action}`, data)
    
    const result = await uniCloud.callFunction({
      name: functionName,
      data: { action, data }
    });
    
    console.log(`📝 云函数返回: ${functionName}/${action}`, result.result)
    
    if (result.result && result.result.success) {
      return result.result;
    } else {
      const errorMsg = (result.result && result.result.message) || '操作失败';
      
      // 检查是否是认证错误
      if (result.result && result.result.code === 401) {
        console.error('❌ 认证失败:', errorMsg)
        await handleAuthError()
        throw new Error('用户未登录')
      }
      
      uni.showToast({ title: errorMsg, icon: 'none' });
      throw new Error(errorMsg);
    }
  } catch (error) {
    console.error(`callCloudFunction error [${functionName}/${action}]:`, error);
    
    // 检查是否是认证相关错误
    if (error.message && (
      error.message.includes('用户未登录') ||
      error.message.includes('TOKEN_INVALID') ||
      error.message.includes('INVALID_TOKEN')
    )) {
      await handleAuthError()
    } else if (error.code === 'TOKEN_INVALID' || error.code === 'INVALID_TOKEN') {
      await handleAuthError()
    } else if (error.message && error.message !== '用户未登录') {
      uni.showToast({ title: error.message, icon: 'none' });
    }
    
    throw error;
  }
}

/**
 * 统一云对象调用方法
 * @param {string} objectName 云对象名称
 * @param {string} method 方法名称
 * @param {object} params 请求参数
 * @returns {Promise<object>} 返回结果
 */
export async function callCloudObject(objectName, method, params = {}) {
  console.log(`[API调用] ${objectName}.${method}`, params)
  
  try {
    const cloudObject = uniCloud.importObject(objectName);
    const result = await cloudObject[method](params);
    
    console.log(`[API结果] ${objectName}.${method}:`, result)
    
    if (result && result.success) {
      return result;
    } else {
      // 处理业务错误
      const errorMsg = result?.message || '操作失败'
      console.error(`[API错误] ${objectName}.${method}:`, result)
      
      // 根据错误码进行特殊处理
      if (result?.code === 401) {
        uni.showModal({
          title: '登录已过期',
          content: '请重新登录后继续操作',
          showCancel: false,
          success: () => {
            uni.navigateTo({ 
              url: '/uni_modules/uni-id-pages/pages/login/login-withoutpwd' 
            })
          }
        })
      } else if (result?.code === 403) {
        uni.showToast({ 
          title: '无权限操作', 
          icon: 'none' 
        })
      } else {
        uni.showToast({ 
          title: errorMsg, 
          icon: 'none' 
        })
      }
      
      throw new Error(errorMsg);
    }
  } catch (error) {
    console.error(`[API异常] ${objectName}.${method}:`, error);
    
    // 网络错误处理
    if (error.message && error.message.includes('网络')) {
      uni.showToast({
        title: '网络连接失败，请检查网络',
        icon: 'none'
      })
    } else if (error.message && (error.message.includes('TOKEN_INVALID') || error.message.includes('用户未登录'))) {
      uni.showModal({
        title: '登录已过期',
        content: '请重新登录后继续操作',
        showCancel: false,
        success: () => {
          uni.navigateTo({ 
            url: '/uni_modules/uni-id-pages/pages/login/login-withoutpwd' 
          })
        }
      })
    }
    
    throw error;
  }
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
