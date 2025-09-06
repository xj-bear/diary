// 芝麻日记 - 云函数认证诊断脚本
// 帮助诊断云函数Token认证问题

console.log('🔍 开始云函数认证诊断...')

/**
 * 测试baby-manager云函数认证
 */
async function testBabyManagerAuth() {
  console.log('🧪 测试baby-manager云函数认证...')
  
  try {
    // 获取当前登录Token
    const token = uni.getStorageSync('uni_id_token')
    console.log('📋 当前Token:', token ? token.substring(0, 50) + '...' : '无')
    
    if (!token) {
      console.log('❌ 没有找到登录Token，请先登录')
      return false
    }
    
    // 调用云函数
    const result = await uniCloud.callFunction({
      name: 'baby-manager',
      data: { 
        action: 'getBabies', 
        data: {},
        uniIdToken: token  // 确保传递Token
      }
    })
    
    console.log('📨 云函数返回结果:', result.result)
    
    if (result.result.code === 401) {
      console.log('❌ 云函数认证失败: ' + result.result.message)
      console.log('💡 可能原因:')
      console.log('   1. Token格式问题')
      console.log('   2. 云函数认证逻辑问题')
      console.log('   3. 本地调试环境问题')
      return false
    } else if (result.result.success) {
      console.log('✅ 云函数认证成功!')
      console.log('📊 返回数据:', result.result.data)
      return true
    } else {
      console.log('⚠️ 云函数返回错误:', result.result.message)
      return false
    }
    
  } catch (error) {
    console.log('❌ 云函数调用失败:', error)
    console.log('💡 可能原因:')
    console.log('   1. 云函数未部署')
    console.log('   2. 网络连接问题')
    console.log('   3. 云函数内部错误')
    return false
  }
}

/**
 * 检查Token详细信息
 */
function analyzeToken() {
  console.log('🔬 分析Token详细信息...')
  
  const token = uni.getStorageSync('uni_id_token')
  if (!token) {
    console.log('❌ Token不存在')
    return
  }
  
  try {
    // 解析JWT Token的payload部分
    const parts = token.split('.')
    if (parts.length !== 3) {
      console.log('❌ Token格式错误，不是有效的JWT')
      return
    }
    
    // Base64解码payload
    const payload = JSON.parse(atob(parts[1]))\n    console.log('📋 Token Payload:', payload)\n    \n    if (payload.uid) {\n      console.log('✅ 用户ID:', payload.uid)\n    } else {\n      console.log('❌ Token中没有用户ID')\n    }\n    \n    if (payload.exp) {\n      const expTime = new Date(payload.exp * 1000)\n      const now = new Date()\n      console.log('⏰ Token过期时间:', expTime.toLocaleString())\n      console.log('⏰ 当前时间:', now.toLocaleString())\n      \n      if (now > expTime) {\n        console.log('❌ Token已过期')\n      } else {\n        console.log('✅ Token未过期')\n      }\n    }\n    \n  } catch (error) {\n    console.log('❌ Token解析失败:', error)\n  }\n}\n\n/**\n * 测试云函数部署状态\n */\nasync function testCloudFunctionDeployment() {\n  console.log('☁️ 测试云函数部署状态...')\n  \n  const functions = [\n    'baby-manager',\n    'dairy', \n    'growth-manager',\n    'ai-handler',\n    'image-uploader'\n  ]\n  \n  for (const funcName of functions) {\n    try {\n      console.log(`🧪 测试 ${funcName}...`)\n      \n      const result = await uniCloud.callFunction({\n        name: funcName,\n        data: { action: 'test', data: {} }\n      })\n      \n      console.log(`✅ ${funcName}: 已部署`)\n      \n    } catch (error) {\n      if (error.message && error.message.includes('找不到')) {\n        console.log(`❌ ${funcName}: 未部署`)\n      } else {\n        console.log(`⚠️ ${funcName}: ${error.message}`)\n      }\n    }\n  }\n}\n\n/**\n * 修复建议\n */\nfunction showFixSuggestions() {\n  console.log('💡 修复建议:')\n  console.log('1. 重新部署baby-manager云函数:')\n  console.log('   - 在HBuilderX中右键baby-manager文件夹')\n  console.log('   - 选择\"上传部署\"')\n  console.log('   - 等待部署完成')\n  console.log('')\n  console.log('2. 如果是本地调试环境问题:')\n  console.log('   - 尝试发布到测试环境测试')\n  console.log('   - 检查HBuilderX的云服务空间配置')\n  console.log('')\n  console.log('3. 如果Token问题:')\n  console.log('   - 清除登录数据重新登录')\n  console.log('   - 检查uni-id配置')\n}\n\n/**\n * 主诊断流程\n */\nasync function runCloudFunctionDiagnosis() {\n  console.log('====== 云函数认证诊断开始 ======')\n  \n  // 步骤1: 分析Token\n  analyzeToken()\n  console.log('')\n  \n  // 步骤2: 测试云函数部署\n  await testCloudFunctionDeployment()\n  console.log('')\n  \n  // 步骤3: 测试baby-manager认证\n  const authSuccess = await testBabyManagerAuth()\n  console.log('')\n  \n  // 步骤4: 显示修复建议\n  if (!authSuccess) {\n    showFixSuggestions()\n  } else {\n    console.log('🎉 云函数认证正常，问题已解决！')\n  }\n  \n  console.log('====== 诊断完成 ======')\n}\n\n// 自动运行诊断\nrunCloudFunctionDiagnosis()\n\n// 导出工具函数\nwindow.cloudFunctionDiagnosisTools = {\n  testBabyManagerAuth,\n  analyzeToken,\n  testCloudFunctionDeployment,\n  runCloudFunctionDiagnosis\n}\n\nconsole.log('💡 云函数诊断工具已加载，可通过 window.cloudFunctionDiagnosisTools 调用')