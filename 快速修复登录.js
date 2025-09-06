// 芝麻日记 - 快速修复登录问题脚本
// 适用于"随便一操作就提示登录过期"的情况

console.log('🔧 开始快速修复登录问题...')

/**
 * 直接清除所有登录相关数据
 */
function quickFixLogin() {
  console.log('🗑️ 清除登录数据...')
  
  const keysToRemove = [
    'uni_id_token',
    'uni_id_token_expired', 
    'userInfo',
    'uniIdToken',
    'uni-id-pages-userInfo',
    'current_baby_id'
  ]
  
  let clearedCount = 0
  
  keysToRemove.forEach(key => {
    try {
      const existed = uni.getStorageSync(key)
      if (existed) {
        uni.removeStorageSync(key)
        console.log(`✅ 已清除: ${key}`)
        clearedCount++
      } else {
        console.log(`ℹ️ 跳过: ${key} (不存在)`)
      }
    } catch (error) {
      console.log(`❌ 清除失败: ${key}`, error)
    }
  })
  
  console.log(`🎉 清除完成！共清除 ${clearedCount} 项数据`)
  
  // 立即跳转到登录页面
  uni.showModal({
    title: '登录数据已清除',
    content: '即将跳转到登录页面，请重新登录',
    showCancel: false,
    confirmText: '去登录',
    success: () => {
      uni.reLaunch({
        url: '/uni_modules/uni-id-pages/pages/login/login-withoutpwd'
      })
    }
  })
}

// 立即执行修复
quickFixLogin()

console.log('💡 修复完成！请重新登录后再次尝试操作')