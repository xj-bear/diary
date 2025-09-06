// 芝麻日记 - 云函数诊断脚本
// 在浏览器控制台运行此脚本来诊断问题

console.log('🔍 开始诊断芝麻日记云函数问题...')

// 1. 检查uniCloud是否正确加载
console.log('1. 检查uniCloud对象:', typeof uniCloud !== 'undefined' ? '✅ 正常' : '❌ 未加载')

// 2. 检查登录状态
const checkLoginStatus = () => {
  try {
    const token = uni.getStorageSync('uni_id_token')
    console.log('2. 登录状态:', token ? '✅ 已登录' : '❌ 未登录')
    return !!token
  } catch (error) {
    console.log('2. 登录状态检查失败:', error)
    return false
  }
}

// 3. 测试云函数连接
const testCloudFunctions = async () => {
  console.log('3. 开始测试云函数连接...')
  
  // 测试baby-manager
  try {
    console.log('📞 测试 baby-manager 云函数...')
    const result = await uniCloud.callFunction({
      name: 'baby-manager',
      data: { action: 'getBabies', data: {} }
    })
    console.log('baby-manager 结果:', result)
    if (result.result && result.result.success) {
      console.log('✅ baby-manager 云函数正常')
    } else {
      console.log('❌ baby-manager 云函数返回错误:', result.result)
    }
  } catch (error) {
    console.log('❌ baby-manager 云函数调用失败:', error)
    if (error.code === 'FUNCTION_NOT_FOUND') {
      console.log('💡 建议：baby-manager 云函数未部署，请在HBuilderX中上传部署')
    }
  }
  
  // 测试dairy云对象
  try {
    console.log('📞 测试 dairy 云对象...')
    const dairyObject = uniCloud.importObject('dairy')
    const result = await dairyObject.getDiaries({ baby_id: 'test', page: 1, limit: 10 })
    console.log('dairy 结果:', result)
    if (result.success) {
      console.log('✅ dairy 云对象正常')
    } else {
      console.log('❌ dairy 云对象返回错误:', result)
    }
  } catch (error) {
    console.log('❌ dairy 云对象调用失败:', error)
    if (error.message && error.message.includes('用户未登录')) {
      console.log('💡 建议：需要先登录再测试')
    } else {
      console.log('💡 建议：dairy 云对象未部署，请在HBuilderX中上传部署')
    }
  }
}

// 4. 检查数据库连接
const testDatabase = async () => {
  console.log('4. 测试数据库连接...')
  try {
    const db = uniCloud.database()
    const result = await db.collection('babies').limit(1).get()
    console.log('✅ 数据库连接正常，babies集合存在')
  } catch (error) {
    console.log('❌ 数据库连接失败:', error)
    console.log('💡 建议：检查数据库Schema是否已上传')
  }
}

// 5. 运行完整诊断
const runDiagnosis = async () => {
  console.log('====== 芝麻日记云函数诊断报告 ======')
  
  const isLoggedIn = checkLoginStatus()
  
  if (typeof uniCloud === 'undefined') {
    console.log('❌ 致命错误：uniCloud未加载，请检查项目配置')
    return
  }
  
  await testCloudFunctions()
  
  if (isLoggedIn) {
    await testDatabase()
  } else {
    console.log('⚠️  跳过数据库测试（未登录）')
  }
  
  console.log('====== 诊断完成 ======')
  console.log('💡 解决方案：')
  console.log('1. 如果云函数未找到，请在HBuilderX中右键云函数文件夹选择"上传部署"')
  console.log('2. 如果未登录，请先使用uni-id-pages登录')
  console.log('3. 如果数据库错误，请上传DB Schema并初始化数据')
  console.log('4. 详细部署指南请查看项目根目录的"云函数部署指南.md"')
}

// 自动运行诊断
runDiagnosis()

// 导出函数供手动调用
window.diagnosisTools = {
  runDiagnosis,
  testCloudFunctions,
  testDatabase,
  checkLoginStatus
}