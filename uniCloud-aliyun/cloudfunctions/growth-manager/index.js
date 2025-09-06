// 芝麻日记 - growth-manager云函数：成长记录管理
const db = uniCloud.database();
const $ = db.command;

/**
 * 统一错误处理和响应格式
 */
function createResponse(success, data = null, message = '', code = 200) {
  return {
    success,
    code,
    message,
    data
  };
}

/**
 * 验证用户权限
 */
async function validateBabyAccess(userId, babyId) {
  const baby = await db.collection('babies')
    .where({
      _id: babyId,
      $or: [
        { owner_user_id: userId },
        { authorized_users: userId }
      ]
    })
    .get();

  return baby.data.length > 0;
}

exports.main = async (event, context) => {
  const { action, data, uniIdToken } = event;
  
  // 多种方式获取用户Token信息（兼容本地调试环境）
  let userToken = null;
  let userId = null;
  
  // 方式1：从context获取（正式环境）
  if (context.UNICLOUD_TOKEN_PAYLOAD && context.UNICLOUD_TOKEN_PAYLOAD.uid) {
    userToken = context.UNICLOUD_TOKEN_PAYLOAD;
    userId = userToken.uid;
    console.log('🔐 growth-manager: 使用context.UNICLOUD_TOKEN_PAYLOAD认证, userId:', userId);
  }
  // 方式2：从event获取（本地调试环境）
  else if (uniIdToken) {
    // 尝试解析JWT Token
    try {
      const jwt = require('jsonwebtoken');
      // 注意：这里应该使用正确的密钥，暂时跳过验证用于调试
      const decoded = jwt.decode(uniIdToken);
      if (decoded && decoded.uid) {
        userId = decoded.uid;
        userToken = decoded;
        console.log('🔐 growth-manager: 使用JWT解析认证, userId:', userId);
      }
    } catch (error) {
      console.log('JWT解析失败:', error.message);
    }
  }
  
  // 如果都没有获取到用户信息，返回未登录
  if (!userId) {
    console.log('❌ growth-manager: 用户认证失败，无法获取用户ID');
    console.log('context.UNICLOUD_TOKEN_PAYLOAD:', context.UNICLOUD_TOKEN_PAYLOAD);
    console.log('event.uniIdToken:', uniIdToken ? uniIdToken.substring(0, 50) + '...' : 'null');
    return createResponse(false, null, '用户未登录', 401);
  }
  
  console.log('✅ growth-manager: 用户认证成功, userId:', userId);
  
  try {
    switch (action) {
      case 'getRecordTypes':
        return await getRecordTypes();
      case 'getGrowthRecords':
        return await getGrowthRecords(userId, data);
      case 'createGrowthRecord':
        return await createGrowthRecord(userId, data);
      case 'deleteGrowthRecord':
        return await deleteGrowthRecord(userId, data);
      case 'getGrowthTrends':
        return await getGrowthTrends(userId, data);
      default:
        return createResponse(false, null, '不支持的操作', 400);
    }
  } catch (error) {
    console.error('growth-manager error:', error);
    return createResponse(false, null, error.message || '服务器内部错误', 500);
  }
};

/**
 * 获取成长记录类型定义
 */
async function getRecordTypes() {
  const types = await db.collection('growth_record_types')
    .where({ active: 1 })
    .orderBy('sort_order', 'asc')
    .get();

  return createResponse(true, { types: types.data }, '获取记录类型成功');
}

/**
 * 获取成长记录列表
 */
async function getGrowthRecords(userId, params) {
  const { baby_id, start_date, end_date, page = 1, limit = 20 } = params;

  if (!baby_id) {
    return createResponse(false, null, '宝贝ID不能为空', 400);
  }

  // 验证权限
  const hasAccess = await validateBabyAccess(userId, baby_id);
  if (!hasAccess) {
    return createResponse(false, null, '无权限操作该宝贝信息', 403);
  }

  // 构建查询条件
  const whereCondition = { baby_id };
  
  if (start_date || end_date) {
    whereCondition.record_date = {};
    if (start_date) {
      whereCondition.record_date[$.gte] = new Date(start_date).getTime();
    }
    if (end_date) {
      whereCondition.record_date[$.lte] = new Date(end_date).getTime();
    }
  }

  const skip = (page - 1) * limit;
  const result = await db.collection('growth_records')
    .where(whereCondition)
    .orderBy('record_date', 'desc')
    .skip(skip)
    .limit(limit)
    .get();

  // 获取总数
  const totalResult = await db.collection('growth_records')
    .where(whereCondition)
    .count();

  return createResponse(true, {
    list: result.data,
    total: totalResult.total,
    page,
    limit,
    totalPages: Math.ceil(totalResult.total / limit)
  }, '获取成长记录成功');
}

/**
 * 创建/更新成长记录
 */
async function createGrowthRecord(userId, params) {
  const { baby_id, records, record_date } = params;

  if (!baby_id) {
    return createResponse(false, null, '宝贝ID不能为空', 400);
  }

  if (!records || typeof records !== 'object') {
    return createResponse(false, null, '记录数据格式无效', 400);
  }

  if (!record_date) {
    return createResponse(false, null, '记录日期不能为空', 400);
  }

  // 验证权限
  const hasAccess = await validateBabyAccess(userId, baby_id);
  if (!hasAccess) {
    return createResponse(false, null, '无权限操作该宝贝信息', 403);
  }

  // 获取有效的记录类型
  const validTypes = await db.collection('growth_record_types')
    .where({ active: 1 })
    .get();

  const validTypeKeys = validTypes.data.map(type => type.key);

  // 验证记录数据格式
  for (const [key, value] of Object.entries(records)) {
    if (!validTypeKeys.includes(key)) {
      return createResponse(false, null, `无效的记录类型: ${key}`, 400);
    }
    if (typeof value !== 'number' || value < 0) {
      return createResponse(false, null, `无效的记录数据: ${key}`, 400);
    }
  }

  const recordTimestamp = new Date(record_date).getTime();

  // 检查同日期记录并合并
  const existingRecord = await db.collection('growth_records')
    .where({
      baby_id,
      record_date: recordTimestamp
    })
    .get();

  if (existingRecord.data.length > 0) {
    // 更新现有记录
    const recordId = existingRecord.data[0]._id;
    const mergedRecords = { ...existingRecord.data[0].records, ...records };
    
    await db.collection('growth_records').doc(recordId).update({
      records: mergedRecords
    });

    return createResponse(true, { _id: recordId }, '成长记录更新成功');
  } else {
    // 创建新记录
    const record = {
      baby_id,
      user_id: userId,
      records,
      record_date: recordTimestamp,
      create_date: new Date().getTime()
    };

    const result = await db.collection('growth_records').add(record);

    return createResponse(true, { _id: result.id }, '成长记录创建成功');
  }
}

/**
 * 删除成长记录
 */
async function deleteGrowthRecord(userId, params) {
  const { record_id } = params;

  if (!record_id) {
    return createResponse(false, null, '记录ID不能为空', 400);
  }

  // 查询记录是否存在且有权限
  const record = await db.collection('growth_records')
    .where({
      _id: record_id,
      user_id: userId
    })
    .get();

  if (record.data.length === 0) {
    return createResponse(false, null, '记录不存在或无权限删除', 404);
  }

  await db.collection('growth_records').doc(record_id).remove();

  return createResponse(true, null, '成长记录删除成功');
}

/**
 * 获取成长趋势数据
 */
async function getGrowthTrends(userId, params) {
  const { baby_id, record_type, period = 'month' } = params;

  if (!baby_id) {
    return createResponse(false, null, '宝贝ID不能为空', 400);
  }

  if (!record_type) {
    return createResponse(false, null, '记录类型不能为空', 400);
  }

  // 验证权限
  const hasAccess = await validateBabyAccess(userId, baby_id);
  if (!hasAccess) {
    return createResponse(false, null, '无权限操作该宝贝信息', 403);
  }

  // 计算时间范围
  const now = new Date();
  let startDate;
  
  switch (period) {
    case 'week':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case 'month':
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
    case 'quarter':
      startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      break;
    case 'year':
      startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      break;
    default:
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }

  // 查询趋势数据
  const records = await db.collection('growth_records')
    .where({
      baby_id,
      record_date: $.gte(startDate.getTime()),
      [`records.${record_type}`]: $.exists(true)
    })
    .orderBy('record_date', 'asc')
    .get();

  // 提取趋势数据
  const trends = records.data.map(record => ({
    date: record.record_date,
    value: record.records[record_type]
  }));

  return createResponse(true, { trends }, '获取成长趋势成功');
}
