芝麻日记数据库问题修复计划
问题分析总结
根据代码分析，发现问题的根本原因是：前端页面只实现了Mock功能，没有真正调用后端API。虽然后端云函数和API封装都已经完善，但前端页面没有集成这些API调用。
修复计划 - 分阶段实施
第一阶段：基础环境验证 (优先级：最高)
1.1 验证云函数部署状态
任务: 确保后端服务正常
操作:
bash
# 在HBuilderX中操作
1. 右键 uniCloud-aliyun/cloudfunctions/dairy → 上传部署
2. 右键 uniCloud-aliyun/cloudfunctions/baby-manager → 上传部署 
3. 检查云函数日志，确认没有部署错误
1.2 验证数据库初始化
任务: 确保数据库表结构正确
操作:
bash
# 在HBuilderX中操作
1. 右键 uniCloud-aliyun/database/db_init.json → 按配置创建表和添加数据
2. 右键 uniCloud-aliyun/database → 上传DB Schema
3. 在uniCloud控制台验证以下集合是否存在：
   - babies (宝贝信息)
   - diaries (日记)
   - quotes (语录)
   - users (用户信息)
1.3 测试用户登录状态
任务: 确保用户认证系统正常
检查点:
用户是否已登录
uni_id_token是否有效
是否有可用的宝贝信息
第二阶段：前端API集成 (优先级：高)
2.1 创建通用工具函数
文件: common/utils.js (新建)
功能: 提供获取当前宝贝ID等通用方法
javascript
// common/utils.js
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
    if (result.success && result.data && result.data.length > 0) {
      babyId = result.data[0]._id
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
    const token = uni.getStorageSync('uni_id_token')
    return !!token
  } catch (error) {
    return false
  }
}
2.2 修复日记创建页面
文件: pages/diary/create-diary.vue
修改内容:
javascript
// 在script部分添加导入
import { diaryAPI } from '@/apis/diary.js'
import { getCurrentBabyId, checkLoginStatus } from '@/common/utils.js'

// 修改saveDiary方法
async saveDiary() {
  if (!this.canSave) {
    uni.showToast({
      title: '请输入日记内容或添加图片',
      icon: 'none'
    })
    return
  }
  
  // 显示加载中
  uni.showLoading({ title: '保存中...' })
  
  try {
    // 检查登录状态
    const isLoggedIn = await checkLoginStatus()
    if (!isLoggedIn) {
      uni.hideLoading()
      uni.showModal({
        title: '未登录',
        content: '请先登录后再创建日记',
        success: (res) => {
          if (res.confirm) {
            uni.navigateTo({ 
              url: '/uni_modules/uni-id-pages/pages/login/login-withoutpwd' 
            })
          }
        }
      })
      return
    }
    
    // 获取当前宝贝ID
    const babyId = await getCurrentBabyId()
    
    // 调用API创建日记
    const params = {
      baby_id: babyId,
      content: this.content.trim(),
      image_urls: this.images
    }
    
    const result = await diaryAPI.createDiary(params)
    
    uni.hideLoading()
    
    if (result.success) {
      uni.showToast({
        title: '保存成功',
        icon: 'success'
      })
      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    }
  } catch (error) {
    uni.hideLoading()
    console.error('保存日记失败:', error)
    uni.showToast({
      title: error.message || '保存失败，请重试',
      icon: 'none'
    })
  }
}
2.3 修复语录输入组件
文件: pages/diary/components/quote-input.vue
修改内容:
javascript
// 在script部分添加导入
import { quoteAPI } from '@/apis/diary.js'
import { getCurrentBabyId } from '@/common/utils.js'

// 修改onSubmit方法
async onSubmit() {
  if (!this.content.trim()) {
    uni.showToast({ title: '请输入语录内容', icon: 'none' })
    return
  }
  
  uni.showLoading({ title: '保存中...' })
  
  try {
    // 获取当前宝贝ID
    const babyId = await getCurrentBabyId()
    
    const params = {
      baby_id: babyId,
      content: this.content.trim(),
      image_urls: this.images
    }
    
    if (this.editing) {
      // 更新语录
      params.quote_id = this.editingId
      const result = await quoteAPI.updateQuote(params)
      
      if (result.success) {
        this.$emit('update', {
          _id: this.editingId,
          content: this.content.trim(),
          image_urls: this.images,
          ...result.data
        })
        uni.showToast({ title: '更新成功', icon: 'success' })
      }
    } else {
      // 创建语录
      const result = await quoteAPI.createQuote(params)
      
      if (result.success) {
        this.$emit('add', {
          _id: result.data._id,
          content: this.content.trim(),
          image_urls: this.images,
          create_date: new Date().getTime(),
          baby_id: babyId
        })
        uni.showToast({ title: '保存成功', icon: 'success' })
      }
    }
    
    // 重置表单
    this.content = ''
    this.images = []
    
  } catch (error) {
    console.error('保存语录失败:', error)
    uni.showToast({
      title: error.message || '保存失败',
      icon: 'none'
    })
  } finally {
    uni.hideLoading()
  }
}
2.4 修复日记页面数据加载
文件: pages/diary/diary.vue
修改内容:
javascript
// 在script部分添加导入
import { diaryAPI, quoteAPI } from '@/apis/diary.js'
import { getCurrentBabyId } from '@/common/utils.js'

// 在data中初始化数据
data() {
  return {
    activeTab: 'diary',
    diaries: [],        // 清空Mock数据
    quotes: [],         // 清空Mock数据
    editingQuote: null,
    loading: false
  }
}

// 添加数据加载方法
methods: {
  async loadDiariesData() {
    if (this.loading) return
    this.loading = true
    
    try {
      const babyId = await getCurrentBabyId()
      const result = await diaryAPI.getDiaries({
        baby_id: babyId,
        page: 1,
        limit: 50
      })
      
      if (result.success) {
        this.diaries = result.data.list || []
      }
    } catch (error) {
      console.error('加载日记列表失败:', error)
      uni.showToast({
        title: '加载日记失败',
        icon: 'none'
      })
    } finally {
      this.loading = false
    }
  },
  
  async loadQuotesData() {
    if (this.loading) return
    this.loading = true
    
    try {
      const babyId = await getCurrentBabyId()
      const result = await quoteAPI.getQuotes({
        baby_id: babyId,
        page: 1,
        limit: 50
      })
      
      if (result.success) {
        this.quotes = result.data.list || []
      }
    } catch (error) {
      console.error('加载语录列表失败:', error)
      uni.showToast({
        title: '加载语录失败',
        icon: 'none'
      })
    } finally {
      this.loading = false
    }
  },
  
  // 修改addQuote方法
  addQuote(quote) {
    // 不再手动添加到数组，而是重新加载数据
    this.loadQuotesData()
  },
  
  // 修改updateQuote方法
  updateQuote(payload) {
    // 重新加载数据以确保同步
    this.loadQuotesData()
    this.editingQuote = null
  },
  
  // 修改deleteQuote方法
  async deleteQuote(quote) {
    uni.showModal({
      title: '确认删除',
      content: '确定要删除这条语录吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            uni.showLoading({ title: '删除中...' })
            const result = await quoteAPI.deleteQuote({
              quote_id: quote._id
            })
            
            if (result.success) {
              uni.showToast({ title: '删除成功', icon: 'success' })
              this.loadQuotesData() // 重新加载数据
            }
          } catch (error) {
            console.error('删除语录失败:', error)
            uni.showToast({
              title: '删除失败',
              icon: 'none'
            })
          } finally {
            uni.hideLoading()
          }
        }
      }
    })
  }
}

// 修改页面生命周期
onLoad(options) {
  // 处理tab参数
  if (options.tab) {
    this.activeTab = options.tab
  }
  
  // 加载数据
  this.loadDiariesData()
  this.loadQuotesData()
}

onShow() {
  // 页面显示时刷新数据
  this.loadDiariesData()
  this.loadQuotesData()
}
第三阶段：错误处理和用户体验优化 (优先级：中)
3.1 完善API错误处理
文件: apis/common.js
增强错误处理逻辑:
javascript
export async function callCloudObject(objectName, method, params = {}) {
  console.log(`[API调用] ${objectName}.${method}`, params)
  
  try {
    const cloudObject = uniCloud.importObject(objectName)
    const result = await cloudObject[method](params)
    
    console.log(`[API结果] ${objectName}.${method}:`, result)
    
    if (result && result.success) {
      return result
    } else {
      // 处理业务错误
      const errorMsg = result?.message || '操作失败'
      console.error(`[API错误] ${objectName}.${method}:`, result)
      
      // 根据错误码进行特殊处理
      if (result?.code === 401) {
        uni.showModal({
          title: '登录已过期',
          content: '请重新登录后继续操作',
          showCancel: false,
          success: () => {
            uni.navigateTo({ 
              url: '/uni_modules/uni-id-pages/pages/login/login-withoutpwd' 
            })
          }
        })
      } else if (result?.code === 403) {
        uni.showToast({ 
          title: '无权限操作', 
          icon: 'none' 
        })
      } else {
        uni.showToast({ 
          title: errorMsg, 
          icon: 'none' 
        })
      }
      
      throw new Error(errorMsg)
    }
  } catch (error) {
    console.error(`[API异常] ${objectName}.${method}:`, error)
    
    // 网络错误处理
    if (error.message.includes('网络')) {
      uni.showToast({
        title: '网络连接失败，请检查网络',
        icon: 'none'
      })
    }
    
    throw error
  }
}
3.2 添加加载状态和空状态处理
在相关页面添加loading状态和空数据提示。
第四阶段：测试验证 (优先级：中)
4.1 功能测试清单
 用户登录功能正常
 宝贝信息获取正常
 日记创建和保存成功
 语录创建和保存成功
 数据刷新显示正确
 编辑和删除功能正常
4.2 数据库验证
 在uniCloud控制台查看数据是否正确写入
 验证数据格式符合Schema要求
 检查权限控制是否生效
实施优先级
立即执行 (今天完成)
第一阶段：环境验证
第二阶段步骤2.1-2.2：创建工具函数和修复日记创建
明天完成
第二阶段步骤2.3-2.4：修复语录功能和数据加载
第三阶段：错误处理优化
后续完善
第四阶段：全面测试验证
风险控制
高风险点
用户未登录导致所有操作失败
没有宝贝信息导致无法创建内容
云函数未部署导致API调用失败
应对策略
每个步骤都先进行环境检查
添加详细的错误提示和用户引导
保留原有Mock数据作为兜底方案
成功标准
功能指标：日记和语录保存成功率100%，刷新后数据持久化
用户体验：操作流畅，错误提示清晰
数据一致性：前端显示与数据库完全同步
您觉得这个修复计划如何？我们可以按照这个计划逐步实施，从第一阶段的环境验证开始。