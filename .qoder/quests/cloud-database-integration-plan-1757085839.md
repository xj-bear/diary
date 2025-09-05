根据您提供的文档和现有的数据库架构，我将为您规划详细的云数据库接入开发方案。基于已有的产品文档、数据库Schema和云函数架构，我将制定一个完整的开发计划。
芝麻日记 - 云数据库接入开发规划
基于已建立的数据库Schema和产品需求，本文档规划了五大核心功能模块的云数据库接入方案：日记管理、经典语录、成长记录、AI报告和宝贝信息管理。
1. 项目架构概览
1.1 云函数架构设计
mermaid
1.2 数据库关系模型
mermaid
2. 日记管理模块 (dairy 云对象)
2.1 接口设计
javascript
// dairy 云对象 - 主要接口
module.exports = {
  // 日记相关
  async getDiaries(params) {
    // 获取日记列表：baby_id, page, limit
  },
  async createDiary(params) {
    // 创建日记：baby_id, content, image_urls
  },
  async updateDiary(params) {
    // 更新日记：diary_id, content, image_urls
  },
  async deleteDiary(params) {
    // 软删除日记：diary_id
  },
  
  // 经典语录相关
  async getQuotes(params) {
    // 获取语录列表：baby_id, page, limit
  },
  async createQuote(params) {
    // 创建语录：baby_id, content, image_urls
  },
  async updateQuote(params) {
    // 更新语录：quote_id, content, image_urls
  },
  async deleteQuote(params) {
    // 删除语录：quote_id
  }
}
2.2 核心实现逻辑
日记创建示例：
javascript
async createDiary(params) {
  const { baby_id, content, image_urls = [] } = params;
  const user_id = this.getUniIdToken().uid;
  
  // 权限验证：检查用户是否有权限操作该宝贝
  await this.validateBabyAccess(baby_id, user_id);
  
  // 内容验证
  if (!content || content.trim() === '') {
    return { success: false, code: 400, message: '日记内容不能为空' };
  }
  
  const diary = {
    baby_id,
    user_id,
    content: content.trim(),
    image_urls,
    source: 'manual',
    create_date: new Date().getTime(),
    deleted: 0
  };
  
  const result = await db.collection('diaries').add(diary);
  return { success: true, data: { _id: result.id } };
}
语录创建示例：
javascript
async createQuote(params) {
  const { baby_id, content, image_urls = [] } = params;
  const user_id = this.getUniIdToken().uid;
  
  // 权限验证
  await this.validateBabyAccess(baby_id, user_id);
  
  // 200字限制验证
  if (!content || content.trim() === '' || content.length > 200) {
    return { success: false, code: 400, message: '语录内容不能为空且不超过200字' };
  }
  
  const quote = {
    baby_id,
    user_id,
    content: content.trim(),
    image_urls,
    create_date: new Date().getTime()
  };
  
  const result = await db.collection('quotes').add(quote);
  return { success: true, data: { _id: result.id } };
}
3. 成长记录模块 (growth-manager 云函数)
3.1 接口设计
javascript
// growth-manager 云函数接口
module.exports = {
  async getRecordTypes() {
    // 获取成长记录类型定义（身高、体重等）
  },
  async getGrowthRecords(params) {
    // 获取成长记录列表：baby_id, start_date, end_date
  },
  async createGrowthRecord(params) {
    // 创建/更新成长记录：baby_id, records{}, record_date
  },
  async deleteGrowthRecord(params) {
    // 删除成长记录：record_id
  },
  async getGrowthTrends(params) {
    // 获取成长趋势数据：baby_id, record_type, period
  }
}
3.2 关键实现
动态记录类型支持：
javascript
async getRecordTypes() {
  const types = await db.collection('growth_record_types')
    .where({ active: 1 })
    .orderBy('sort_order', 'asc')
    .get();
  return { success: true, data: types.data };
}

async createGrowthRecord(params) {
  const { baby_id, records, record_date } = params;
  const user_id = this.getUniIdToken().uid;
  
  // 权限验证
  await this.validateBabyAccess(baby_id, user_id);
  
  // 验证记录数据格式（根据growth_record_types）
  const validTypes = await this.getValidRecordTypes();
  for (const [key, value] of Object.entries(records)) {
    if (!validTypes.includes(key) || typeof value !== 'number' || value < 0) {
      return { success: false, code: 400, message: `无效的记录数据: ${key}` };
    }
  }
  
  // 检查同日期记录并合并
  const existing = await db.collection('growth_records')
    .where({ baby_id, record_date: new Date(record_date).getTime() })
    .get();
  
  if (existing.data.length > 0) {
    // 更新现有记录
    const recordId = existing.data[0]._id;
    await db.collection('growth_records').doc(recordId).update({
      records: { ...existing.data[0].records, ...records }
    });
    return { success: true, data: { _id: recordId }, message: '成长记录更新成功' };
  } else {
    // 创建新记录
    const record = {
      baby_id, user_id, records,
      record_date: new Date(record_date).getTime(),
      create_date: new Date().getTime()
    };
    const result = await db.collection('growth_records').add(record);
    return { success: true, data: { _id: result.id } };
  }
}
4. AI报告模块 (ai-handler 云函数)
4.1 接口设计
javascript
// ai-handler 云函数接口
module.exports = {
  async generateReport(params) {
    // 生成AI报告：baby_id, report_type, start_date, end_date
  },
  async getReports(params) {
    // 获取报告列表：baby_id, page, limit
  },
  async deleteReport(params) {
    // 删除报告：report_id
  },
  async getReportDetail(params) {
    // 获取报告详情：report_id
  }
}
4.2 AI集成流程
javascript
async generateReport(params) {
  const { baby_id, report_type = 'growth_summary', start_date, end_date } = params;
  
  try {
    // 1. 收集相关数据
    const [diaries, growthRecords, quotes] = await Promise.all([
      this.collectDiaryData(baby_id, start_date, end_date),
      this.collectGrowthData(baby_id, start_date, end_date),
      this.collectQuoteData(baby_id, start_date, end_date)
    ]);
    
    // 2. 获取AI任务配置
    const aiTask = await db.collection('ai_tasks')
      .where({ task_key: 'GROWTH_REPORT', enabled: 1 })
      .get();
    
    // 3. 根据handler_type调用相应AI服务
    const reportContent = await this.callAIService(aiTask.data[0], {
      diaries, growthRecords, quotes,
      dateRange: { start_date, end_date }
    });
    
    // 4. 保存报告
    const report = {
      baby_id,
      title: `${new Date(start_date).toLocaleDateString()} - ${new Date(end_date).toLocaleDateString()} 成长报告`,
      content: reportContent,
      report_type,
      start_date: new Date(start_date).getTime(),
      end_date: new Date(end_date).getTime(),
      create_date: new Date().getTime()
    };
    
    const result = await db.collection('ai_reports').add(report);
    return { success: true, data: { _id: result.id } };
    
  } catch (error) {
    return { success: false, code: 500, message: '报告生成失败' };
  }
}
5. 宝贝信息管理模块 (baby-manager 云函数)
5.1 接口设计
javascript
// baby-manager 云函数接口
module.exports = {
  async getBabies() {
    // 获取用户管理的宝贝列表
  },
  async createBaby(params) {
    // 创建宝贝档案：nickname, gender, dob, hobbies, avatar
  },
  async updateBaby(params) {
    // 更新宝贝信息：baby_id, ...updateFields
  },
  async inviteFamily(params) {
    // 生成家庭邀请码：baby_id
  },
  async joinFamily(params) {
    // 通过邀请码加入家庭：invite_code
  },
  async getFamilyMembers(params) {
    // 获取家庭成员列表：baby_id
  }
}
5.2 家庭共享实现
javascript
async inviteFamily(params) {
  const { baby_id } = params;
  const user_id = this.getUniIdToken().uid;
  
  // 验证宝贝主人身份
  const baby = await db.collection('babies').doc(baby_id).get();
  if (baby.data[0].owner_user_id !== user_id) {
    return { success: false, code: 403, message: '只有宝贝主人可以邀请家庭成员' };
  }
  
  // 生成邀请码（7天有效）
  const inviteCode = this.generateInviteCode(baby_id);
  const invite = {
    baby_id, inviter_id: user_id, invite_code: inviteCode,
    expire_time: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).getTime(),
    create_time: new Date().getTime(), used: false
  };
  
  await db.collection('family_invites').add(invite);
  return { success: true, data: { invite_code: inviteCode } };
}

async joinFamily(params) {
  const { invite_code } = params;
  const user_id = this.getUniIdToken().uid;
  
  // 验证邀请码
  const invite = await db.collection('family_invites')
    .where({
      invite_code, used: false,
      expire_time: db.command.gt(new Date().getTime())
    }).get();
  
  if (!invite.data.length) {
    return { success: false, code: 400, message: '邀请码无效或已过期' };
  }
  
  // 添加到授权用户列表
  const baby_id = invite.data[0].baby_id;
  await db.collection('babies').doc(baby_id).update({
    authorized_users: db.command.addToSet(user_id)
  });
  
  // 标记邀请码已使用
  await db.collection('family_invites').doc(invite.data[0]._id).update({
    used: true, used_by: user_id, used_time: new Date().getTime()
  });
  
  return { success: true, message: '成功加入家庭' };
}
6. 图片上传模块 (image-uploader 云函数)
6.1 兰空图床集成
javascript
// image-uploader 云函数
module.exports = {
  async uploadImages(params) {
    const { images, album = 'diary' } = params;
    
    try {
      // 获取兰空图床配置
      const lskyConfig = await this.getLskyConfig();
      
      // 并发上传多张图片
      const uploadPromises = images.map((imageData, index) => 
        this.uploadSingleImage(imageData, lskyConfig, `${album}_${Date.now()}_${index}`)
      );
      
      const results = await Promise.all(uploadPromises);
      const successUploads = results.filter(r => r.success);
      
      return {
        success: true,
        data: { image_urls: successUploads.map(r => r.url) },
        message: `成功上传 ${successUploads.length} 张图片`
      };
    } catch (error) {
      return { success: false, code: 500, message: '图片上传服务异常' };
    }
  }
}
7. 前端API调用层
7.1 API封装结构
apis/
├── diary.js          # 日记和语录相关API
├── growth.js         # 成长记录相关API
├── ai.js            # AI报告相关API
├── baby.js          # 宝贝信息相关API
├── image.js         # 图片上传相关API
└── common.js        # 通用API工具
7.2 统一调用封装
javascript
// apis/common.js - 统一云函数调用
export async function callCloudObject(objectName, method, params = {}) {
  try {
    const cloudObject = uniCloud.importObject(objectName);
    const result = await cloudObject[method](params);
    
    if (result.success) {
      return result;
    } else {
      uni.showToast({ title: result.message || '操作失败', icon: 'none' });
      throw new Error(result.message);
    }
  } catch (error) {
    // 权限错误处理
    if (error.code === 403) {
      uni.navigateTo({ url: '/uni_modules/uni-id-pages/pages/login/login-withoutpwd' });
    }
    throw error;
  }
}

// apis/diary.js - 日记API封装
import { callCloudObject } from './common.js';

export const diaryAPI = {
  async getDiaries(params) {
    return await callCloudObject('dairy', 'getDiaries', params);
  },
  async createDiary(params) {
    return await callCloudObject('dairy', 'createDiary', params);
  }
  // ... 其他接口
};
8. 开发计划
第一阶段：基础功能（2周）
Week 1: dairy云对象开发，日记CRUD功能实现
Week 2: baby-manager云函数开发，宝贝信息管理
第二阶段：成长记录（1.5周）
Week 3: growth-manager云函数开发，动态记录类型支持
Week 4前半: 成长趋势图表数据接口
第三阶段：AI功能（2周）
Week 4后半-Week 5: ai-handler云函数开发，AI服务集成
Week 6: AI报告生成与管理
第四阶段：图片上传（1周）
Week 7: image-uploader云函数开发，兰空图床集成
第五阶段：优化与测试（1周）
Week 8: 性能优化，错误处理，联调测试
9. 安全与性能
9.1 权限验证策略
所有操作前验证用户权限
宝贝数据访问基于authorized_users字段
数据所有权验证（用户只能操作自己创建的数据）
9.2 性能优化
数据库查询优化（合理使用索引）
分页查询实现
图片批量上传优化
适当的缓存策略
这个规划涵盖了您提到的五大核心功能模块，提供了详细的接口设计和实现方案。接下来可以按照开发计划逐步实施，并根据实际情况调整进度。