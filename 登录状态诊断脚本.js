// 芝麻日记 - 登录状态诊断与修复脚本
// 在浏览器控制台运行此脚本

console.log('🔍 开始诊断登录状态问题...')

// 1. 检查存储中的登录信息
const checkStorageTokens = () => {
  console.log('1. 检查存储中的登录令牌:')
  
  try {
    const uniIdToken = uni.getStorageSync('uni_id_token')
    const uniIdTokenExpired = uni.getStorageSync('uni_id_token_expired')
    const userInfo = uni.getStorageSync('userInfo')
    
    console.log('  uni_id_token:', uniIdToken ? '✅ 存在' : '❌ 不存在')
    console.log('  uni_id_token_expired:', uniIdTokenExpired)
    console.log('  userInfo:', userInfo ? '✅ 存在' : '❌ 不存在')
    
    if (uniIdToken) {
      // 检查token是否过期
      const now = Date.now()
      if (uniIdTokenExpired && now > uniIdTokenExpired) {
        console.log('  ❌ Token已过期')
        return false
      } else {
        console.log('  ✅ Token有效')
        return true
      }
    }
    return false
  } catch (error) {
    console.log('  ❌ 检查存储失败:', error)
    return false
  }
}

// 2. 测试云函数认证
const testCloudFunctionAuth = async () => {
  console.log('2. 测试云函数认证状态:')
  
  try {
    // 测试baby-manager
    const result = await uniCloud.callFunction({
      name: 'baby-manager',
      data: { action: 'getBabies', data: {} }
    })
    
    console.log('  baby-manager结果:', result.result)
    
    if (result.result.code === 401) {
      console.log('  ❌ 云函数认证失败 - 用户未登录')
      return false
    } else if (result.result.success) {
      console.log('  ✅ 云函数认证成功')
      return true
    } else {
      console.log('  ⚠️  云函数返回错误:', result.result.message)
      return false
    }
  } catch (error) {
    console.log('  ❌ 云函数调用失败:', error)
    return false
  }
}

// 3. 重新登录修复
const fixLoginStatus = async () => {
  console.log('3. 尝试修复登录状态:')
  
  // 清理旧的登录状态
  try {
    uni.removeStorageSync('uni_id_token')
    uni.removeStorageSync('uni_id_token_expired')
    uni.removeStorageSync('userInfo')
    console.log('  ✅ 清理旧登录状态完成')
  } catch (error) {
    console.log('  ❌ 清理失败:', error)
  }
  
  // 提示用户重新登录
  uni.showModal({
    title: '需要重新登录',
    content: '检测到登录状态异常，请重新登录以获取正确的用户权限',
    showCancel: false,
    success: () => {
      uni.navigateTo({
        url: '/uni_modules/uni-id-pages/pages/login/login-withoutpwd'
      })
    }
  })
}

// 4. 运行完整诊断
const runLoginDiagnosis = async () => {
  console.log('====== 登录状态诊断报告 ======')
  
  const hasValidToken = checkStorageTokens()
  
  if (!hasValidToken) {
    console.log('💡 建议: Token无效，需要重新登录')
    await fixLoginStatus()
    return
  }
  
  const authSuccess = await testCloudFunctionAuth()
  
  if (!authSuccess) {
    console.log('💡 建议: 云函数认证失败，需要重新登录')
    await fixLoginStatus()
    return
  }
  
  console.log('✅ 登录状态正常')
  console.log('====== 诊断完成 ======')
}

// 导出工具函数
window.loginDiagnosisTools = {
  runLoginDiagnosis,
  checkStorageTokens,
  testCloudFunctionAuth,
  fixLoginStatus
}

// 自动运行
runLoginDiagnosis()