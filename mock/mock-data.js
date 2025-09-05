// 芝麻日记前端Mock数据
// 已清空测试数据，准备使用真实API调用

// 宝贝信息Mock数据 - 已清空
export const mockBabyInfo = null

export const mockFamilyMembers = []

// 日记列表Mock数据 - 已清空
export const mockDiaries = []

// 经典语录Mock数据 - 已清空
export const mockQuotes = []

// 成长记录类型Mock数据 - 保留基础类型定义
export const mockGrowthTypes = [
  {
    _id: 'type_001',
    key: 'height',
    label: '身高',
    unit: 'cm',
    input_type: 'number',
    sort_order: 1
  },
  {
    _id: 'type_002',
    key: 'weight', 
    label: '体重',
    unit: 'kg',
    input_type: 'number',
    sort_order: 2
  }
]

// 成长记录Mock数据 - 已清空
export const mockGrowthRecords = []

// AI报告Mock数据 - 已清空
export const mockAiReports = []

// 用户信息Mock数据 - 已清空
export const mockUserInfo = null

// 系统设置Mock数据 - 保留基础配置
export const mockSystemSettings = {
  lsky_pro_endpoint: '',
  lsky_pro_token: '',
  ai_enabled: false
}
