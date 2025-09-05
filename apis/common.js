// 芝麻日记 - 通用API调用封装

/**
 * 统一云函数调用方法
 * @param {string} functionName 云函数名称
 * @param {string} action 操作名称
 * @param {object} data 请求数据
 * @returns {Promise<object>} 返回结果
 */
export async function callCloudFunction(functionName, action, data = {}) {
  try {
    const result = await uniCloud.callFunction({
      name: functionName,
      data: { action, data }
    });
    
    if (result.result && result.result.success) {
      return result.result;
    } else {
      const errorMsg = (result.result && result.result.message) || '操作失败';
      uni.showToast({ title: errorMsg, icon: 'none' });
      throw new Error(errorMsg);
    }
  } catch (error) {
    console.error(`callCloudFunction error [${functionName}/${action}]:`, error);
    
    // 处理特定错误
    if (error.code === 'TOKEN_INVALID' || error.code === 'INVALID_TOKEN') {
      uni.showToast({ title: '登录已过期，请重新登录', icon: 'none' });
      uni.navigateTo({ url: '/uni_modules/uni-id-pages/pages/login/login-withoutpwd' });
    } else if (error.message) {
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
  try {
    const cloudObject = uniCloud.importObject(objectName);
    const result = await cloudObject[method](params);
    
    if (result.success) {
      return result;
    } else {
      const errorMsg = result.message || '操作失败';
      uni.showToast({ title: errorMsg, icon: 'none' });
      throw new Error(errorMsg);
    }
  } catch (error) {
    console.error(`callCloudObject error [${objectName}/${method}]:`, error);
    
    // 处理特定错误
    if (error.message && error.message.includes('TOKEN_INVALID')) {
      uni.showToast({ title: '登录已过期，请重新登录', icon: 'none' });
      uni.navigateTo({ url: '/uni_modules/uni-id-pages/pages/login/login-withoutpwd' });
    } else if (error.message) {
      uni.showToast({ title: error.message, icon: 'none' });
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
