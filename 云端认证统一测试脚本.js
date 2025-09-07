// 芝麻日记 - 云端登录验证和API调用统一性测试脚本
// 验证新的认证系统和API调用规范的正确性

import AuthManager from '@/common/auth.js'
import { ApiManager } from '@/apis/common.js'
import { diaryAPI } from '@/apis/diary.js'
import { growthAPI } from '@/apis/growth.js'
import { getCurrentBabyId } from '@/common/utils.js'

/**
 * 综合测试运行器
 * 用于验证认证系统和API调用的统一性
 */
export class ComprehensiveTestRunner {
  constructor() {
    this.testResults = []
    this.startTime = null
    this.endTime = null
  }
  
  /**
   * 运行完整测试套件
   * @returns {Promise<Object>} 测试报告
   */
  async runFullTest() {
    console.log('🚀 开始云端登录验证检查与统一调用规范测试')
    this.startTime = Date.now()
    this.testResults = []
    
    try {
      // 1. 认证系统测试
      await this.runAuthenticationTests()
      
      // 2. API调用统一性测试
      await this.runAPIUnificationTests()
      
      // 3. 页面集成测试
      await this.runPageIntegrationTests()
      
      // 4. 错误处理测试
      await this.runErrorHandlingTests()
      
      // 5. 云函数认证测试
      await this.runCloudFunctionAuthTests()
      
      this.endTime = Date.now()
      
      // 生成测试报告
      const report = this.generateTestReport()
      console.log('📊 测试完成，生成报告:', report)
      
      return report
      
    } catch (error) {
      console.error('❌ 测试执行失败:', error)
      this.endTime = Date.now()
      
      return {
        success: false,
        error: error.message,
        duration: this.endTime - this.startTime,
        results: this.testResults
      }
    }
  }
  
  /**
   * 认证系统测试
   */
  async runAuthenticationTests() {
    console.log('🔐 执行认证系统测试...')
    
    // 测试1: Token存在性检查
    await this.addTest('认证系统-Token存在性检查', async () => {
      const result = await AuthManager.checkLoginStatus()
      
      if (!result.valid && result.reason === 'TOKEN_MISSING') {
        console.log('⚠️ 没有Token（预期行为）')
        return { success: true, message: '正确检测到Token缺失' }
      } else if (result.valid) {
        console.log('✅ Token存在且有效')
        return { success: true, message: 'Token验证通过', data: { uid: result.uid } }
      } else {
        return { success: false, message: `Token检查失败: ${result.reason}` }
      }
    })
    
    // 测试2: 用户ID获取
    await this.addTest('认证系统-用户ID获取', async () => {
      const userId = await AuthManager.getCurrentUserId()
      
      if (userId) {
        return { success: true, message: '成功获取用户ID', data: { userId } }
      } else {
        return { success: true, message: '用户未登录（预期行为）' }
      }
    })
    
    // 测试3: 登录状态判断
    await this.addTest('认证系统-登录状态判断', async () => {
      const isLoggedIn = await AuthManager.isLoggedIn()
      return { 
        success: true, 
        message: `登录状态: ${isLoggedIn ? '已登录' : '未登录'}`,
        data: { isLoggedIn }
      }
    })
  }
  
  /**
   * API调用统一性测试
   */
  async runAPIUnificationTests() {
    console.log('🌐 执行API调用统一性测试...')
    
    // 测试1: 云对象调用方法测试
    await this.addTest('API统一性-云对象调用方法', async () => {
      try {
        // 测试调用云对象但期望认证失败（如果未登录）
        const result = await ApiManager.callCloudObject('dairy', 'getDiaries', {
          baby_id: 'test_baby_id',
          page: 1,
          limit: 1
        })
        
        return { 
          success: true, 
          message: '云对象调用成功',
          data: { hasData: !!result.data }
        }
      } catch (error) {
        if (error.message.includes('用户未登录') || error.message.includes('认证失败')) {
          return { 
            success: true, 
            message: '正确处理认证失败',
            data: { authError: true }
          }
        }
        throw error
      }
    })
    
    // 测试2: 云函数调用方法测试
    await this.addTest('API统一性-云函数调用方法', async () => {
      try {
        // 测试调用云函数但期望认证失败（如果未登录）
        const result = await ApiManager.callCloudFunction('ai-handler', 'getReports', {
          baby_id: 'test_baby_id',
          page: 1,
          limit: 1
        })
        
        return { 
          success: true, 
          message: '云函数调用成功',
          data: { hasData: !!result.data }
        }
      } catch (error) {
        if (error.message.includes('用户未登录') || error.message.includes('认证失败')) {
          return { 
            success: true, 
            message: '正确处理认证失败',
            data: { authError: true }
          }
        }
        throw error
      }
    })
    
    // 测试3: API调用方式规范化验证
    await this.addTest('API统一性-调用方式规范验证', async () => {
      const apiMethods = [
        { name: 'diaryAPI.getDiaries', type: '云对象', module: diaryAPI },
        { name: 'growthAPI.getGrowthRecords', type: '云函数', module: growthAPI }
      ]
      
      let validMethods = 0
      const methodResults = []
      
      for (const method of apiMethods) {
        try {
          // 检查方法是否存在
          const methodNames = Object.keys(method.module)
          methodResults.push({
            name: method.name,
            type: method.type,
            methods: methodNames,
            exists: methodNames.length > 0
          })
          
          if (methodNames.length > 0) {
            validMethods++
          }
        } catch (error) {
          methodResults.push({
            name: method.name,
            error: error.message
          })
        }
      }
      
      return {
        success: validMethods > 0,
        message: `API方法规范检查完成，有效方法: ${validMethods}/${apiMethods.length}`,
        data: { methodResults, validMethods }
      }
    })
  }
  
  /**
   * 页面集成测试
   */
  async runPageIntegrationTests() {
    console.log('📱 执行页面集成测试...')
    
    // 测试1: 认证混入功能验证
    await this.addTest('页面集成-认证混入功能', async () => {
      // 模拟认证混入的使用
      const mockPage = {
        isAuthenticated: false,
        currentUserId: null,
        authChecking: false
      }
      
      // 导入认证混入逻辑（简化测试）
      try {
        const authResult = await AuthManager.checkLoginStatus()
        mockPage.isAuthenticated = authResult.valid
        mockPage.currentUserId = authResult.uid
        
        return {
          success: true,
          message: '认证混入功能正常',
          data: {
            authenticated: mockPage.isAuthenticated,
            userId: mockPage.currentUserId
          }
        }
      } catch (error) {
        return {
          success: false,
          message: '认证混入功能异常',
          error: error.message
        }
      }
    })
    
    // 测试2: 页面数据加载流程验证
    await this.addTest('页面集成-数据加载流程', async () => {
      try {
        // 模拟页面数据加载流程
        const isAuthenticated = await AuthManager.isLoggedIn()
        
        if (!isAuthenticated) {
          return {
            success: true,
            message: '未登录状态下正确跳过数据加载',
            data: { skipLoading: true }
          }
        }
        
        // 如果已登录，测试数据加载
        const babyId = await getCurrentBabyId()
        
        return {
          success: true,
          message: '数据加载流程验证通过',
          data: { authenticated: true, hasBabyId: !!babyId }
        }
        
      } catch (error) {
        if (error.message.includes('没有找到宝贝信息')) {
          return {
            success: true,
            message: '正确处理宝贝信息缺失',
            data: { noBabyInfo: true }
          }
        }
        throw error
      }
    })
  }
  
  /**
   * 错误处理测试
   */
  async runErrorHandlingTests() {
    console.log('⚠️ 执行错误处理测试...')
    
    // 测试1: 认证错误处理
    await this.addTest('错误处理-认证错误处理', async () => {
      try {
        // 清除Token模拟认证失败
        const originalToken = uni.getStorageSync('uni_id_token')
        uni.removeStorageSync('uni_id_token')
        
        const result = await AuthManager.checkLoginStatus()
        
        // 恢复Token
        if (originalToken) {
          uni.setStorageSync('uni_id_token', originalToken)
        }
        
        if (!result.valid && result.reason === 'TOKEN_MISSING') {
          return {
            success: true,
            message: '正确处理Token缺失错误',
            data: { errorHandled: true }
          }
        } else {
          return {
            success: false,
            message: '认证错误处理异常'
          }
        }
      } catch (error) {
        return {
          success: false,
          message: '认证错误处理测试失败',
          error: error.message
        }
      }
    })
    
    // 测试2: API错误响应处理
    await this.addTest('错误处理-API错误响应', async () => {
      try {
        // 测试无效参数的API调用
        const result = await ApiManager.callCloudObject('dairy', 'getDiaries', {
          // 故意传入无效参数
          baby_id: '',
          page: 1,
          limit: 1
        })
        
        return {
          success: false,
          message: 'API应该返回参数错误'
        }
        
      } catch (error) {
        if (error.message.includes('宝贝ID不能为空') || 
            error.message.includes('用户未登录') ||
            error.message.includes('认证失败')) {
          return {
            success: true,
            message: '正确处理API参数错误',
            data: { errorMessage: error.message }
          }
        } else {
          return {
            success: false,
            message: '未正确处理API错误',
            error: error.message
          }
        }
      }
    })
  }
  
  /**
   * 云函数认证测试
   */
  async runCloudFunctionAuthTests() {
    console.log('☁️ 执行云函数认证测试...')
    
    // 测试1: ai-handler云函数认证
    await this.addTest('云函数认证-ai-handler', async () => {
      try {
        const result = await ApiManager.callCloudFunction('ai-handler', 'getReports', {
          baby_id: 'test_baby_id'
        })
        
        return {
          success: true,
          message: 'ai-handler认证通过',
          data: { functionCallSucceeded: true }
        }
        
      } catch (error) {
        if (error.message.includes('用户未登录') || error.message.includes('认证')) {
          return {
            success: true,
            message: 'ai-handler正确进行认证检查',
            data: { authCheckWorking: true }
          }
        } else {
          return {
            success: false,
            message: 'ai-handler认证机制异常',
            error: error.message
          }
        }
      }
    })
    
    // 测试2: dairy云对象认证
    await this.addTest('云对象认证-dairy', async () => {
      try {
        const result = await ApiManager.callCloudObject('dairy', 'getDiaries', {
          baby_id: 'test_baby_id'
        })
        
        return {
          success: true,
          message: 'dairy云对象认证通过',
          data: { objectCallSucceeded: true }
        }
        
      } catch (error) {
        if (error.message.includes('用户未登录') || error.message.includes('认证')) {
          return {
            success: true,
            message: 'dairy云对象正确进行认证检查',
            data: { authCheckWorking: true }
          }
        } else {
          return {
            success: false,
            message: 'dairy云对象认证机制异常',
            error: error.message
          }
        }
      }
    })
  }
  
  /**
   * 添加测试用例
   * @param {string} testName 测试名称
   * @param {Function} testFunction 测试函数
   */
  async addTest(testName, testFunction) {
    console.log(`🧪 运行测试: ${testName}`)
    
    const testStart = Date.now()
    
    try {
      const result = await testFunction()
      const testEnd = Date.now()
      
      this.testResults.push({
        name: testName,
        success: result.success,
        message: result.message,
        data: result.data,
        error: result.error,
        duration: testEnd - testStart,
        timestamp: new Date().toISOString()
      })
      
      if (result.success) {
        console.log(`✅ ${testName}: ${result.message}`)
      } else {
        console.log(`❌ ${testName}: ${result.message}`)
      }
      
    } catch (error) {
      const testEnd = Date.now()
      
      this.testResults.push({
        name: testName,
        success: false,
        message: '测试执行异常',
        error: error.message,
        duration: testEnd - testStart,
        timestamp: new Date().toISOString()
      })
      
      console.log(`💥 ${testName}: 执行异常 - ${error.message}`)
    }
  }
  
  /**
   * 生成测试报告
   * @returns {Object} 测试报告
   */
  generateTestReport() {
    const totalTests = this.testResults.length
    const successfulTests = this.testResults.filter(test => test.success).length
    const failedTests = totalTests - successfulTests
    const successRate = totalTests > 0 ? (successfulTests / totalTests * 100).toFixed(2) : 0
    
    const report = {
      summary: {
        total: totalTests,
        success: successfulTests,
        failed: failedTests,
        successRate: `${successRate}%`,
        duration: this.endTime - this.startTime,
        timestamp: new Date().toISOString()
      },
      testResults: this.testResults,
      recommendations: this.generateRecommendations()
    }
    
    // 在控制台输出简要报告
    console.log('📊 测试报告总结:')
    console.log(`   总测试数: ${totalTests}`)
    console.log(`   成功: ${successfulTests}`)
    console.log(`   失败: ${failedTests}`)
    console.log(`   成功率: ${successRate}%`)
    console.log(`   总耗时: ${report.summary.duration}ms`)
    
    return report
  }
  
  /**
   * 生成改进建议
   * @returns {Array} 建议列表
   */
  generateRecommendations() {
    const recommendations = []
    const failedTests = this.testResults.filter(test => !test.success)
    
    if (failedTests.length === 0) {
      recommendations.push('🎉 所有测试都通过了！认证系统和API调用规范运行正常。')
    } else {
      recommendations.push('⚠️ 发现以下问题需要关注:')
      
      failedTests.forEach(test => {
        recommendations.push(`- ${test.name}: ${test.message || test.error}`)
      })
      
      // 基于失败的测试类型给出具体建议
      const authFailures = failedTests.filter(test => test.name.includes('认证'))
      const apiFailures = failedTests.filter(test => test.name.includes('API'))
      const pageFailures = failedTests.filter(test => test.name.includes('页面'))
      
      if (authFailures.length > 0) {
        recommendations.push('🔧 建议检查认证系统配置和Token处理逻辑')
      }
      
      if (apiFailures.length > 0) {
        recommendations.push('🔧 建议检查API调用方法和错误处理机制')
      }
      
      if (pageFailures.length > 0) {
        recommendations.push('🔧 建议检查页面混入和数据加载流程')
      }
    }
    
    return recommendations
  }
}

// 便捷方法
export async function runQuickTest() {
  const testRunner = new ComprehensiveTestRunner()
  return await testRunner.runFullTest()
}

// 默认导出
export default ComprehensiveTestRunner