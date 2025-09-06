// 芝麻日记 - 高级登录状态诊断脚本
// 专门用于诊断登录状态与云函数认证不同步的问题

console.log('🔍 开始高级登录状态诊断...')

// 1. 详细检查存储中的所有登录相关信息
const checkAllStorageTokens = () => {
  console.log('1. 检查所有存储的登录信息:')
  
  const keys = [
    'uni_id_token',
    'uni_id_token_expired', 
    'userInfo',
    'uniIdToken',
    'uni-id-pages-userInfo',
    'current_baby_id'
  ]
  
  const tokenData = {}
  
  keys.forEach(key => {
    try {
      const value = uni.getStorageSync(key)
      tokenData[key] = value
      console.log(`  ${key}:`, value ? '✅ 存在' : '❌ 不存在')
      if (value && typeof value === 'object') {
        console.log(`    内容:`, value)
      } else if (value && typeof value === 'string' && value.length > 20) {
        console.log(`    内容: ${value.substring(0, 20)}...`)
      } else if (value) {
        console.log(`    内容:`, value)
      }
    } catch (error) {
      console.log(`  ${key}: ❌ 读取失败 -`, error)
    }
  })
  
  return tokenData
}

// 2. 检查token格式和有效性
const validateTokenFormat = (tokenData) => {
  console.log('2. 验证Token格式和有效性:')
  
  const token = tokenData.uni_id_token
  if (!token) {
    console.log('  ❌ uni_id_token 不存在')
    return false
  }
  
  // 检查token格式 (JWT格式)
  const parts = token.split('.')
  if (parts.length !== 3) {
    console.log('  ❌ Token格式不正确，不是有效的JWT')
    return false
  } else {
    console.log('  ✅ Token格式正确 (JWT)')
  }
  
  // 检查过期时间
  const expired = tokenData.uni_id_token_expired
  if (expired) {
    const now = Date.now()
    if (now > expired) {
      console.log('  ❌ Token已过期')
      console.log(`    过期时间: ${new Date(expired).toLocaleString()}`)
      console.log(`    当前时间: ${new Date(now).toLocaleString()}`)
      return false
    } else {
      console.log('  ✅ Token未过期')
      console.log(`    过期时间: ${new Date(expired).toLocaleString()}`)
    }
  }
  
  return true
}

// 3. 测试各个云函数的认证状态
const testAllCloudFunctions = async () => {
  console.log('3. 测试所有云函数的认证状态:')
  
  const functions = [
    { name: 'baby-manager', action: 'getBabies' },
    { name: 'growth-manager', action: 'getRecordTypes' }
  ]
  
  const results = {}
  
  for (const func of functions) {
    try {
      console.log(`  测试 ${func.name}...`)
      const result = await uniCloud.callFunction({
        name: func.name,
        data: { action: func.action, data: {} }
      })
      
      results[func.name] = result.result
      
      if (result.result.code === 401) {
        console.log(`  ❌ ${func.name}: 认证失败 - ${result.result.message}`)
      } else if (result.result.success) {
        console.log(`  ✅ ${func.name}: 认证成功`)
      } else {
        console.log(`  ⚠️  ${func.name}: 其他错误 - ${result.result.message}`)
      }
    } catch (error) {
      console.log(`  ❌ ${func.name}: 调用失败 -`, error)
      results[func.name] = { error: error.message }
    }
  }
  
  return results
}

// 4. 测试云对象认证
const testCloudObjects = async () => {
  console.log('4. 测试云对象认证状态:')
  
  try {
    console.log('  测试 dairy 云对象...')
    const dairyObject = uniCloud.importObject('dairy')
    const result = await dairyObject.getDiaries({ baby_id: 'test', page: 1, limit: 1 })
    
    if (result.code === 401) {
      console.log('  ❌ dairy: 认证失败 - 用户未登录')
      return false
    } else if (result.success || result.code === 400) {
      // 400可能是参数错误，但认证是通过的
      console.log('  ✅ dairy: 认证成功')
      return true
    } else {
      console.log('  ⚠️  dairy: 其他错误 -', result.message)
      return false
    }
  } catch (error) {
    console.log('  ❌ dairy: 调用失败 -', error)
    if (error.message && error.message.includes('用户未登录')) {
      console.log('  🔍 确认是认证问题')
      return false
    }
    return false
  }
}

// 5. 检查uniCloud配置
const checkUniCloudConfig = () => {
  console.log('5. 检查uniCloud配置:')
  
  if (typeof uniCloud === 'undefined') {
    console.log('  ❌ uniCloud未定义')
    return false
  }
  
  console.log('  ✅ uniCloud已加载')
  
  // 检查是否正确关联了云服务空间
  try {
    const config = uniCloud.config || {}
    console.log('  uniCloud配置:', config)
  } catch (error) {
    console.log('  ⚠️  无法获取uniCloud配置')
  }
  
  return true
}

// 6. 强制重新登录修复
const forceReLogin = async () => {
  console.log('6. 执行强制重新登录修复:')
  
  try {
    // 清理所有登录相关存储
    const keysToRemove = [
      'uni_id_token',
      'uni_id_token_expired',
      'userInfo',
      'uniIdToken',
      'uni-id-pages-userInfo',
      'current_baby_id'
    ]
    
    keysToRemove.forEach(key => {
      try {
        uni.removeStorageSync(key)
        console.log(`  ✅ 清理 ${key}`)
      } catch (error) {
        console.log(`  ⚠️  清理 ${key} 失败:`, error)
      }
    })
    
    console.log('  💡 建议: 现在请重新登录应用')
    
    uni.showModal({
      title: '需要重新登录',
      content: '检测到登录状态异常，已清理缓存。请重新登录以获取正确的认证状态。',
      showCancel: false,
      success: () => {
        // 跳转到登录页面
        uni.reLaunch({
          url: '/pages/index/index'
        })
      }
    })
    
  } catch (error) {
    console.log('  ❌ 强制重新登录失败:', error)
  }
}

// 7. 完整诊断流程
const runAdvancedDiagnosis = async () => {
  console.log('====== 高级登录状态诊断报告 ======')
  
  // 第一步：检查存储
  const tokenData = checkAllStorageTokens()
  
  // 第二步：验证token
  const tokenValid = validateTokenFormat(tokenData)
  
  // 第三步：检查uniCloud配置
  const uniCloudOk = checkUniCloudConfig()
  
  if (!uniCloudOk) {
    console.log('💡 建议: uniCloud配置问题，请检查云服务空间关联')
    return
  }
  
  if (!tokenValid) {
    console.log('💡 建议: Token无效，需要重新登录')
    await forceReLogin()
    return
  }
  
  // 第四步：测试云函数认证
  const cloudFunctionResults = await testAllCloudFunctions()
  
  // 第五步：测试云对象认证
  const cloudObjectOk = await testCloudObjects()
  
  // 分析结果
  const hasAuthError = Object.values(cloudFunctionResults).some(result => 
    result.code === 401 || (result.error && result.error.includes('401'))
  )
  
  if (hasAuthError || !cloudObjectOk) {
    console.log('💡 诊断结果: 存在认证问题')
    console.log('🔧 解决方案: 执行强制重新登录')
    await forceReLogin()
  } else {
    console.log('✅ 诊断结果: 登录状态正常')
    console.log('💡 建议: 如果仍有问题，可能是其他原因导致')
  }
  
  console.log('====== 诊断完成 ======')
}

// 导出工具函数
window.advancedLoginDiagnosisTools = {
  runAdvancedDiagnosis,
  checkAllStorageTokens,
  validateTokenFormat,
  testAllCloudFunctions,
  testCloudObjects,
  forceReLogin
}

// 自动运行
runAdvancedDiagnosis()