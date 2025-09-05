// 芝麻日记前端Mock数据
// 为前端开发提供测试数据，后续将替换为真实API调用

// 宝贝信息Mock数据
export const mockBabyInfo = {
  _id: 'baby_001',
  nickname: '小芝麻',
  gender: 'male', // male/female
  dob: '2022-03-15', // 出生日期
  kindergarten_date: '2024-09-01', // 入园日期
  hobbies: ['画画', '唱歌', '搭积木'], // 兴趣爱好
  avatar: '/static/images/baby-avatar.jpg'
}

export const mockFamilyMembers = [
  {
    id: 'user_001',
    nickname: '芝麻爸爸',
    relationship: '爸爸',
    avatar: '/static/images/default-avatar.png',
    role: 'admin'
  },
  {
    id: 'user_002',
    nickname: '芝麻妈妈',
    relationship: '妈妈',
    avatar: '/static/images/default-avatar.png',
    role: 'admin'
  },
  {
    id: 'user_003',
    nickname: '芝麻爷爷',
    relationship: '爷爷',
    avatar: '/static/images/default-avatar.png',
    role: 'member'
  },
  {
    id: 'user_004',
    nickname: '芝麻奶奶',
    relationship: '奶奶',
    avatar: '/static/images/default-avatar.png',
    role: 'member'
  }
];

// 日记列表Mock数据
export const mockDiaries = [
  {
    _id: 'diary_001',
    baby_id: 'baby_001',
    user_id: 'user_001',
    content: '今天小芝麻在幼儿园学会了新儿歌《小星星》，回家一直在唱，还要教我们一起唱。看到他这么开心，我们也很高兴。老师说他今天表现很好，主动帮助小朋友收拾玩具。',
    image_urls: [
      '/static/mock/diary1-1.jpg',
      '/static/mock/diary1-2.jpg'
    ],
    source: 'manual', // manual/auto
    create_date: '2024-01-15T10:30:00.000Z'
  },
  {
    _id: 'diary_002',
    baby_id: 'baby_001',
    user_id: 'user_001',
    content: '今天下雨，小芝麻在家里画画。他画了一个大太阳，说是要把雨云赶走。画得很认真，还给每个人都画了笑脸。',
    image_urls: [
      '/static/mock/diary2-1.jpg'
    ],
    source: 'manual',
    create_date: '2024-01-14T16:20:00.000Z'
  },
  {
    _id: 'diary_003',
    baby_id: 'baby_001',
    user_id: 'user_001',
    content: '幼儿园举办了亲子活动，小芝麻和爸爸一起完成了手工制作。他们做了一个小房子，芝麻说这是给小鸟住的。',
    image_urls: [
      '/static/mock/diary3-1.jpg',
      '/static/mock/diary3-2.jpg',
      '/static/mock/diary3-3.jpg'
    ],
    source: 'manual',
    create_date: '2024-01-12T14:45:00.000Z'
  }
]

// 经典语录Mock数据
export const mockQuotes = [
  {
    _id: 'quote_001',
    baby_id: 'baby_001',
    user_id: 'user_001',
    content: '妈妈，我长大了要当太阳，这样就可以让大家都暖暖的！',
    image_url: '/static/mock/quote1.jpg',
    create_date: '2024-01-15T18:30:00.000Z'
  },
  {
    _id: 'quote_002',
    baby_id: 'baby_001',
    user_id: 'user_001',
    content: '为什么月亮白天要睡觉呀？它是不是和我一样需要午睡？',
    image_url: null,
    create_date: '2024-01-13T12:15:00.000Z'
  },
  {
    _id: 'quote_003',
    baby_id: 'baby_001',
    user_id: 'user_001',
    content: '爸爸，你的胡子是不是小草呀？为什么会长在脸上？',
    image_url: '/static/mock/quote3.jpg',
    create_date: '2024-01-10T19:45:00.000Z'
  }
]

// 成长记录类型Mock数据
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
  },
]

// 成长记录Mock数据
export const mockGrowthRecords = [
  {
    _id: 'record_001',
    baby_id: 'baby_001',
    user_id: 'user_001',
    records: {
      height: 95.5,
      weight: 14.2
    },
    record_date: '2024-01-15T09:00:00.000Z'
  },
  {
    _id: 'record_002',
    baby_id: 'baby_001',
    user_id: 'user_001',
    records: {
      height: 94.8,
      weight: 13.9
    },
    record_date: '2024-01-01T09:00:00.000Z'
  },
  {
    _id: 'record_003',
    baby_id: 'baby_001',
    user_id: 'user_001',
    records: {
      height: 94.0,
      weight: 13.5
    },
    record_date: '2023-12-15T09:00:00.000Z'
  },
  {
    _id: 'record_004',
    baby_id: 'baby_001',
    user_id: 'user_001',
    records: {
      height: 93.2,
      weight: 13.1
    },
    record_date: '2023-12-01T09:00:00.000Z'
  }
]

// AI报告Mock数据
export const mockAiReports = [
  {
    _id: 'report_001',
    baby_id: 'baby_001',
    title: '2024年1月成长报告',
    content: `# 小芝麻的成长亮点

本月小芝麻在**社交能力**方面有显著提升，主要表现在：

## 社交发展
- 能够主动与小朋友分享玩具
- 学会了基本的礼貌用语"请"、"谢谢"
- 在集体活动中表现积极

## 语言能力  
- 词汇量明显增加，能说出完整句子
- 喜欢提问，对周围事物充满好奇
- 开始尝试讲述简单的故事

## 运动发展
从记录的身高体重数据来看：
- 身高增长0.7cm，发育正常
- 体重增加0.3kg，营养状况良好
- 大运动技能稳步提升

## 建议
1. 继续鼓励社交活动
2. 多进行亲子阅读
3. 保持均衡营养`,
    report_type: 'manual',
    start_date: '2024-01-01',
    end_date: '2024-01-31',
    create_date: '2024-02-01T10:00:00.000Z'
  },
  {
    _id: 'report_002',
    baby_id: 'baby_001',
    title: '第3周成长摘要',
    content: `# 本周成长摘要

## 突出表现
本周小芝麻在**创造力**方面表现突出：
- 独立完成了复杂的画作
- 在游戏中展现了丰富的想象力

## 需要关注
- 午睡时间有所减少
- 建议保持规律作息`,
    report_type: 'system',
    start_date: '2024-01-15',
    end_date: '2024-01-21',
    create_date: '2024-01-22T08:00:00.000Z'
  }
]

// 用户信息Mock数据
export const mockUserInfo = {
  _id: 'user_001',
  wx_openid: 'mock_openid_123',
  nickname: '芝麻妈妈',
  avatar: '/static/images/user-avatar.jpg'
}

// 系统设置Mock数据
export const mockSystemSettings = {
  lsky_pro_endpoint: '',
  lsky_pro_token: '',
  ai_enabled: true
}