// 芝麻日记 - 通用工具函数
import { babyAPI } from '@/apis/baby.js'

/**
 * 获取当前宝贝ID
 * @returns {Promise<string>} 宝贝ID
 */
export async function getCurrentBabyId() {
  try {
    // 优先从本地缓存获取
    let babyId = uni.getStorageSync('current_baby_id')
    if (babyId) return babyId
    
    // 从服务器获取宝贝列表
    const result = await babyAPI.getBabies()
    if (result.success && result.data && result.data.list && result.data.list.length > 0) {
      babyId = result.data.list[0]._id
      uni.setStorageSync('current_baby_id', babyId)
      return babyId
    }
    
    throw new Error('没有找到宝贝信息，请先创建宝贝档案')
  } catch (error) {
    console.error('获取宝贝ID失败:', error)
    throw error
  }
}

/**
 * 检查用户登录状态
 * @returns {Promise<boolean>} 是否已登录
 */
export async function checkLoginStatus() {
  try {
    // 1. 检查Token是否存在
    const token = uni.getStorageSync('uni_id_token')
    if (!token) {
      console.log('🔍 登录检查: Token不存在')
      return false
    }
    
    // 2. 检查Token是否过期
    const tokenExpired = uni.getStorageSync('uni_id_token_expired')
    if (tokenExpired && Date.now() > tokenExpired) {
      console.log('🔍 登录检查: Token已过期')
      return false
    }
    
    // 3. 验证Token格式
    const tokenParts = token.split('.')
    if (tokenParts.length !== 3) {
      console.log('🔍 登录检查: Token格式无效')
      return false
    }
    
    console.log('✅ 登录检查: 登录状态有效')
    return true
  } catch (error) {
    console.error('❌ 登录检查失败:', error)
    return false
  }
}

/**
 * 显示登录提示并跳转到登录页
 * @param {string} message 提示信息
 */
export function showLoginPrompt(message = '请先登录后再继续操作') {
  uni.showModal({
    title: '未登录',
    content: message,
    success: (res) => {
      if (res.confirm) {
        uni.navigateTo({ 
          url: '/uni_modules/uni-id-pages/pages/login/login-withoutpwd' 
        })
      }
    }
  })
}

/**
 * 格式化时间戳为可读字符串
 * @param {number} timestamp 时间戳
 * @param {string} format 格式，默认 'YYYY-MM-DD HH:mm'
 * @returns {string} 格式化后的时间字符串
 */
export function formatTime(timestamp, format = 'YYYY-MM-DD HH:mm') {
  if (!timestamp) return ''
  
  const date = new Date(timestamp)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hour = String(date.getHours()).padStart(2, '0')
  const minute = String(date.getMinutes()).padStart(2, '0')
  
  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hour)
    .replace('mm', minute)
}

/**
 * 获取相对时间描述
 * @param {number} timestamp 时间戳
 * @returns {string} 相对时间描述
 */
export function getRelativeTime(timestamp) {
  if (!timestamp) return ''
  
  const now = new Date().getTime()
  const diff = now - timestamp
  
  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour
  const week = 7 * day
  const month = 30 * day
  
  if (diff < minute) {
    return '刚刚'
  } else if (diff < hour) {
    return `${Math.floor(diff / minute)}分钟前`
  } else if (diff < day) {
    return `${Math.floor(diff / hour)}小时前`
  } else if (diff < week) {
    return `${Math.floor(diff / day)}天前`
  } else if (diff < month) {
    return `${Math.floor(diff / week)}周前`
  } else {
    return formatTime(timestamp, 'YYYY-MM-DD')
  }
}

/**
 * 完整的认证修复验证函数
 * 根据用户日志分析出的具体问题进行针对性验证
 */
export async function runCompleteAuthenticationFix() {
  console.log('🔧 开始完整认证修复验证...')
  console.log('📋 根据最新部署日志分析:')
  console.log('  - growth-manager: 已重新部署，但仍返回401')
  console.log('  - baby-manager: 工作正常')
  console.log('  - 需要验证修复是否生效')
  console.log('='.repeat(60))
  
  const results = {
    babyManager: false,
    growthManager: false,
    dairy: false,
    overallSuccess: false,
    issues: [],
    solutions: []
  }
  
  // 1. 验证baby-manager（预期正常）
  console.log('1. 🧪 验证baby-manager状态...')
  try {
    const token = uni.getStorageSync('uni_id_token')
    if (!token) {
      results.issues.push('缺少登录Token')
      results.solutions.push('请重新登录应用')
      return results
    }
    
    const result = await uniCloud.callFunction({
      name: 'baby-manager',
      data: { action: 'getBabies', data: {}, uniIdToken: token }
    })
    
    if (result.result.success) {
      console.log('✅ baby-manager: 工作正常')
      results.babyManager = true
    } else {
      console.log('❌ baby-manager: 失败 -', result.result.message)
      results.issues.push('baby-manager认证失败')
    }
  } catch (error) {
    console.log('❌ baby-manager调用失败:', error.message)
    results.issues.push('baby-manager调用异常: ' + error.message)
  }
  
  // 2. 验证growth-manager（预期失败-依赖问题）
  console.log('2. 🧪 验证growth-manager状态...')
  try {
    const token = uni.getStorageSync('uni_id_token')
    const result = await uniCloud.callFunction({
      name: 'growth-manager', 
      data: { action: 'getRecordTypes', data: {}, uniIdToken: token }
    })
    
    if (result.result.success) {
      console.log('✅ growth-manager: 修复成功！')
      results.growthManager = true
    } else if (result.result.code === 401) {
      console.log('❌ growth-manager: 认证失败，检查依赖安装')
      results.issues.push('growth-manager的jsonwebtoken依赖未安装')
      results.solutions.push('在HBuilderX中右键growth-manager文件夹 → 管理公共模块依赖 → 重新安装依赖')
    }
  } catch (error) {
    console.log('❌ growth-manager调用失败:', error.message)
    results.issues.push('growth-manager调用异常: ' + error.message)
  }
  
  // 3. 验证dairy云对象（预期失败-认证问题）
  console.log('3. 🧪 验证dairy云对象状态...')
  try {
    const dairy = uniCloud.importObject('dairy')
    const result = await dairy.getDiaries({
      baby_id: 'test',
      page: 1,
      limit: 1
    })
    
    if (result.success || result.code === 400) {
      console.log('✅ dairy云对象: 修复成功！')
      results.dairy = true
    } else if (result.code === 401) {
      console.log('❌ dairy云对象: 认证失败')
      results.issues.push('dairy云对象在本地调试环境认证失败')
      results.solutions.push('需要修复dairy云对象的本地调试环境认证逻辑')
    }
  } catch (error) {
    console.log('❌ dairy云对象调用失败:', error.message)
    if (error.message.includes('用户未登录')) {
      results.issues.push('dairy云对象认证逻辑有问题')
      results.solutions.push('修复dairy云对象的getClientInfo认证逻辑')
    }
  }
  
  // 4. 生成综合报告
  console.log('='.repeat(60))
  console.log('📊 综合验证结果:')
  console.log(`👶 baby-manager: ${results.babyManager ? '✅ 正常' : '❌ 异常'}`)
  console.log(`📊 growth-manager: ${results.growthManager ? '✅ 正常' : '❌ 异常'}`)
  console.log(`☁️ dairy云对象: ${results.dairy ? '✅ 正常' : '❌ 异常'}`)
  
  results.overallSuccess = results.babyManager && results.growthManager && results.dairy
  
  if (results.issues.length > 0) {
    console.log('\n🚨 发现的问题:')
    results.issues.forEach((issue, index) => {
      console.log(`   ${index + 1}. ${issue}`)
    })
  }
  
  if (results.solutions.length > 0) {
    console.log('\n💡 修复建议:')
    results.solutions.forEach((solution, index) => {
      console.log(`   ${index + 1}. ${solution}`)
    })
  }
  
  if (results.overallSuccess) {
    console.log('\n🎉 恭喜！所有认证问题已修复完成！')
  } else {
    console.log('\n⚠️ 仍有问题需要处理，请按照上述建议进行修复')
  }
  
  return results
}

// 为了兼容浏览器环境，也导出到window
if (typeof window !== 'undefined') {
  window.runCompleteAuthenticationFix = runCompleteAuthenticationFix
}