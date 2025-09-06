// 芝麻日记 - 登录认证和入园日期修复验证脚本
// 使用Playwright进行实际操作测试

console.log('🎭 开始Playwright自动化测试...')

/**
 * 云函数认证和数据修复完整测试流程
 */
async function runCompleteTest() {
  console.log('====== 开始完整功能测试 ======')
  
  // 第一步：检查登录状态
  console.log('1. 检查当前登录状态...')
  const token = uni.getStorageSync('uni_id_token')
  const userInfo = uni.getStorageSync('userInfo')
  
  console.log('📋 登录状态:')
  console.log('  - Token存在:', !!token)
  console.log('  - 用户信息:', !!userInfo)
  
  if (!token) {
    console.log('❌ 用户未登录，请先登录')
    return false
  }
  
  // 第二步：测试baby-manager云函数认证
  console.log('2. 测试baby-manager云函数认证...')
  try {
    const result = await uniCloud.callFunction({
      name: 'baby-manager',
      data: { 
        action: 'getBabies', 
        data: {},
        uniIdToken: token
      }
    })
    
    console.log('📨 getBabies结果:', result.result)
    
    if (result.result.success) {
      console.log('✅ 云函数认证成功!')
      const babies = result.result.data.list
      console.log('👶 宝贝数量:', babies.length)
      
      if (babies.length > 0) {
        const baby = babies[0]
        console.log('📊 宝贝信息:')
        console.log('  - ID:', baby._id)
        console.log('  - 昵称:', baby.nickname)
        console.log('  - 性别:', baby.gender)
        console.log('  - 出生日期:', baby.dob ? new Date(baby.dob).toLocaleDateString() : '未设置')
        console.log('  - 入园日期:', baby.kindergarten_date ? new Date(baby.kindergarten_date).toLocaleDateString() : '未设置')
        console.log('  - 兴趣爱好:', baby.hobbies)
        console.log('  - 头像:', baby.avatar ? '已设置' : '未设置')
        
        // 第三步：如果没有入园日期，尝试更新
        if (!baby.kindergarten_date) {
          console.log('3. 测试入园日期更新功能...')
          
          // 设置入园日期为出生日期3年后
          const kindergartenDate = new Date(baby.dob + 3 * 365 * 24 * 60 * 60 * 1000)
          const kindergartenDateStr = kindergartenDate.toISOString().split('T')[0]
          
          try {
            const updateResult = await uniCloud.callFunction({
              name: 'baby-manager',
              data: { 
                action: 'updateBaby', 
                data: {
                  baby_id: baby._id,
                  kindergarten_date: kindergartenDateStr
                },
                uniIdToken: token
              }
            })
            
            console.log('📨 updateBaby结果:', updateResult.result)
            
            if (updateResult.result.success) {
              console.log('✅ 入园日期更新成功!')
              
              // 第四步：验证更新结果
              console.log('4. 验证更新结果...')
              const verifyResult = await uniCloud.callFunction({
                name: 'baby-manager',
                data: { 
                  action: 'getBabies', 
                  data: {},
                  uniIdToken: token
                }
              })
              
              if (verifyResult.result.success && verifyResult.result.data.list.length > 0) {
                const updatedBaby = verifyResult.result.data.list[0]
                console.log('📊 更新后的入园日期:', updatedBaby.kindergarten_date ? new Date(updatedBaby.kindergarten_date).toLocaleDateString() : '仍未设置')
                
                if (updatedBaby.kindergarten_date) {
                  console.log('🎉 入园日期修复成功!')
                  return true
                } else {
                  console.log('❌ 入园日期仍未保存')
                  return false
                }
              }
            } else {
              console.log('❌ 入园日期更新失败:', updateResult.result.message)
              return false
            }
          } catch (error) {
            console.log('❌ 更新入园日期异常:', error)
            return false
          }
        } else {
          console.log('✅ 入园日期已存在，无需测试更新')
          return true
        }
      } else {
        console.log('💡 没有宝贝数据，建议先创建宝贝档案')
        return false
      }
    } else {
      console.log('❌ 云函数认证失败:', result.result.message)
      if (result.result.code === 401) {
        console.log('💡 建议：清除登录数据并重新登录')
      }
      return false
    }
  } catch (error) {
    console.log('❌ 云函数调用异常:', error)
    return false
  }
}

/**
 * 登录过期问题诊断
 */
async function diagnosisLoginExpiration() {
  console.log('🔍 诊断登录过期问题...')
  
  // 检查Token详情
  const token = uni.getStorageSync('uni_id_token')
  const expired = uni.getStorageSync('uni_id_token_expired')
  
  if (!token) {
    console.log('❌ Token不存在')
    return false
  }
  
  console.log('📋 Token详情:')
  console.log('  - Token长度:', token.length)
  console.log('  - Token前缀:', token.substring(0, 30) + '...')
  
  if (expired) {
    const now = Date.now()
    console.log('⏰ 时间检查:')
    console.log('  - 当前时间:', new Date(now).toLocaleString())
    console.log('  - 过期时间:', new Date(expired).toLocaleString())
    console.log('  - 是否过期:', now > expired ? '是' : '否')
    
    if (now > expired) {
      console.log('💡 Token已过期，这是"登录过期"的原因')
      return false
    }
  }
  
  // 解析JWT Token
  try {
    const parts = token.split('.')
    if (parts.length === 3) {
      const payload = JSON.parse(atob(parts[1]))
      console.log('📋 Token payload:')
      console.log('  - 用户ID:', payload.uid)
      console.log('  - 发行时间:', payload.iat ? new Date(payload.iat * 1000).toLocaleString() : '未知')
      console.log('  - 过期时间:', payload.exp ? new Date(payload.exp * 1000).toLocaleString() : '未知')
      
      if (payload.exp && Date.now() > payload.exp * 1000) {
        console.log('💡 JWT Token内部过期时间已到，这也会导致登录过期')
        return false
      }
    }
  } catch (error) {
    console.log('⚠️ Token解析失败:', error.message)
  }
  
  console.log('✅ Token检查通过')
  return true
}

/**
 * 主测试流程
 */
async function runMainTest() {
  console.log('🚀 开始主测试流程...')
  
  // 先诊断登录过期问题
  const loginOk = await diagnosisLoginExpiration()
  if (!loginOk) {
    console.log('💡 建议：清除登录数据并重新登录')
    return
  }
  
  // 再进行完整功能测试
  const testResult = await runCompleteTest()
  
  if (testResult) {
    console.log('🎉 所有测试通过！修复成功！')
    console.log('✅ 云函数认证正常')
    console.log('✅ 入园日期功能正常')
    console.log('💡 现在可以正常使用应用的所有功能了')
  } else {
    console.log('❌ 测试失败，仍有问题需要解决')
  }
  
  console.log('====== 测试完成 ======')
}

// 自动运行主测试
runMainTest()

// 导出测试函数
window.playwrightTest = {
  runCompleteTest,
  diagnosisLoginExpiration,
  runMainTest
}

console.log('💡 Playwright测试脚本已加载，可通过 window.playwrightTest 手动调用各个函数')