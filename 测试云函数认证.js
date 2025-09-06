// 芝麻日记 - 云函数认证简化测试脚本
// 专门用于验证npm依赖修复后的云函数认证

console.log('🧪 开始测试云函数认证...')

async function testBabyManagerAuth() {
  try {
    console.log('🔍 测试baby-manager云函数...')
    
    // 获取当前Token
    const token = uni.getStorageSync('uni_id_token')
    console.log('📋 当前Token状态:', token ? '存在' : '不存在')
    
    if (!token) {
      console.log('❌ 没有登录Token，请先登录')
      return false
    }
    
    // 调用云函数
    const result = await uniCloud.callFunction({
      name: 'baby-manager',
      data: { 
        action: 'getBabies', 
        data: {},
        uniIdToken: token
      }
    })
    
    console.log('📨 云函数调用结果:')
    console.log('  - 成功状态:', result.result.success)
    console.log('  - 状态码:', result.result.code)
    console.log('  - 消息:', result.result.message)
    
    if (result.result.success) {
      console.log('✅ 云函数认证成功！')
      console.log('📊 宝贝数量:', result.result.data?.list?.length || 0)
      return true
    } else if (result.result.code === 401) {
      console.log('❌ 云函数认证失败: ' + result.result.message)
      return false
    } else {
      console.log('⚠️ 其他错误: ' + result.result.message)
      return false
    }
    
  } catch (error) {
    console.log('❌ 云函数调用异常:', error.message)
    return false
  }
}

// 自动执行测试
testBabyManagerAuth().then(success => {
  if (success) {
    console.log('🎉 测试完成：云函数认证正常！')
  } else {
    console.log('💡 建议：请检查登录状态或重新部署云函数')
  }
})

// 导出测试函数供手动调用
window.testCloudAuth = testBabyManagerAuth

console.log('💡 测试脚本已加载，可通过 window.testCloudAuth() 手动测试')