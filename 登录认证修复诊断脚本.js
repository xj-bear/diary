// 芝麻日记 - 登录认证修复诊断脚本
// 专门解决登录状态与云函数认证不同步问题

console.log('🔍 开始登录认证修复诊断...')

/**
 * 1. 全面检查登录状态
 */
const checkLoginStatus = () => {
  console.log('1. 检查当前登录状态:')
  
  const tokenKeys = [
    'uni_id_token',
    'uni_id_token_expired',
    'userInfo',
    'uniIdToken',
    'uni-id-pages-userInfo'
  ]
  
  const loginData = {}
  
  tokenKeys.forEach(key => {
    try {
      const value = uni.getStorageSync(key)
      loginData[key] = value
      
      if (value) {
        console.log(`  ✅ ${key}: 存在`)
        if (key === 'uni_id_token' && typeof value === 'string') {
          console.log(`    Token长度: ${value.length}`)
          console.log(`    Token前缀: ${value.substring(0, 20)}...`)
        }
      } else {
        console.log(`  ❌ ${key}: 不存在`)
      }
    } catch (error) {
      console.log(`  ❌ ${key}: 读取失败 -`, error)
    }
  })
  
  return loginData
}

/**
 * 2. 验证Token有效性
 */
const validateToken = (loginData) => {
  console.log('2. 验证Token有效性:')
  
  const token = loginData.uni_id_token
  const expired = loginData.uni_id_token_expired
  
  if (!token) {
    console.log('  ❌ Token不存在')
    return false
  }
  
  // 检查Token格式
  const parts = token.split('.')
  if (parts.length !== 3) {
    console.log('  ❌ Token格式错误，不是有效的JWT')
    return false
  }
  
  // 检查过期时间
  if (expired) {
    const now = Date.now()
    if (now > expired) {
      console.log('  ❌ Token已过期')
      console.log(`    当前时间: ${new Date(now).toLocaleString()}`)
      console.log(`    过期时间: ${new Date(expired).toLocaleString()}`)
      return false
    } else {
      console.log('  ✅ Token未过期')
      const remainingTime = expired - now
      console.log(`    剩余有效时间: ${Math.round(remainingTime / (1000 * 60))} 分钟`)
    }
  }
  
  console.log('  ✅ Token格式正确')
  return true
}

/**
 * 3. 测试云函数认证
 */
const testCloudFunctionAuth = async () => {
  console.log('3. 测试云函数认证:')
  
  try {
    // 测试baby-manager云函数
    console.log('  正在测试baby-manager云函数...')
    const result = await uniCloud.callFunction({
      name: 'baby-manager',
      data: { action: 'getBabies', data: {} }
    })
    
    console.log('  云函数返回结果:', result.result)
    
    if (result.result.code === 401) {
      console.log('  ❌ 云函数认证失败 - 用户未登录')
      return false
    } else if (result.result.success) {
      console.log('  ✅ 云函数认证成功')
      return true
    } else {
      console.log('  ⚠️  云函数返回其他错误:', result.result.message)
      return false
    }
  } catch (error) {
    console.log('  ❌ 云函数调用失败:', error)
    return false
  }
}

/**
 * 4. 强制重新登录
 */
const forceReLogin = async () => {
  console.log('4. 执行强制重新登录:')
  
  try {
    // 清除所有登录相关的存储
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
        console.log(`  ✅ 已清除: ${key}`)
      } catch (error) {
        console.log(`  ❌ 清除失败: ${key} -`, error)
      }
    })
    
    // 显示登录提示
    console.log('  💡 即将跳转到登录页面...')
    
    uni.showModal({
      title: '需要重新登录',
      content: '检测到登录状态异常，请重新登录以确保功能正常使用',
      showCancel: false,
      confirmText: '去登录',
      success: () => {
        uni.reLaunch({
          url: '/uni_modules/uni-id-pages/pages/login/login-withoutpwd'
        })
      }
    })
    
  } catch (error) {
    console.log('  ❌ 强制重新登录失败:', error)
  }
}

/**
 * 5. 修复登录状态（如果可能）
 */
const tryFixLoginState = async () => {
  console.log('5. 尝试修复登录状态:')
  
  try {
    // 尝试刷新用户信息
    const uniIdCo = uniCloud.importObject('uni-id-co')
    const userInfo = await uniIdCo.getUserInfo()
    
    if (userInfo && userInfo.errCode === 0) {
      console.log('  ✅ 成功获取用户信息:', userInfo)
      
      // 更新本地存储
      uni.setStorageSync('userInfo', userInfo.userInfo)
      uni.setStorageSync('uni-id-pages-userInfo', userInfo.userInfo)
      
      console.log('  ✅ 登录状态修复成功')
      return true
    } else {
      console.log('  ❌ 获取用户信息失败:', userInfo)
      return false
    }
  } catch (error) {
    console.log('  ❌ 修复登录状态失败:', error)
    return false
  }
}

/**
 * 主诊断流程
 */
const runDiagnosis = async () => {
  console.log('====== 登录认证修复诊断开始 ======')
  
  // 步骤1：检查登录状态
  const loginData = checkLoginStatus()
  
  // 步骤2：验证Token
  const tokenValid = validateToken(loginData)
  
  if (!tokenValid) {
    console.log('💡 诊断结果: Token无效，需要重新登录')
    await forceReLogin()
    return
  }
  
  // 步骤3：测试云函数认证
  const cloudFunctionOk = await testCloudFunctionAuth()
  
  if (!cloudFunctionOk) {
    console.log('💡 诊断结果: 云函数认证失败')
    
    // 步骤4：尝试修复
    console.log('🔧 尝试修复登录状态...')
    const fixSuccess = await tryFixLoginState()
    
    if (!fixSuccess) {
      console.log('💡 修复失败，执行强制重新登录')
      await forceReLogin()
    } else {
      console.log('✅ 登录状态修复成功，请重试操作')
      
      // 重新测试
      const retestResult = await testCloudFunctionAuth()
      if (retestResult) {
        console.log('✅ 修复验证成功，登录状态正常')
      } else {
        console.log('❌ 修复验证失败，仍需重新登录')
        await forceReLogin()
      }
    }
  } else {
    console.log('✅ 诊断结果: 登录认证正常')
    console.log('💡 如果仍有问题，可能是其他原因导致')
  }
  
  console.log('====== 诊断完成 ======')
}

// 自动运行诊断
runDiagnosis()

// 导出工具函数供手动调用
window.loginDiagnosisTools = {
  checkLoginStatus,
  validateToken,
  testCloudFunctionAuth,
  forceReLogin,
  tryFixLoginState,
  runDiagnosis
}

console.log('💡 诊断工具已加载，您可以通过 window.loginDiagnosisTools 手动调用各个函数')