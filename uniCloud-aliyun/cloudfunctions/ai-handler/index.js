// 芝麻日记 - ai-handler云函数：AI报告生成
const axios = require('axios');
const db = uniCloud.database();
const $ = db.command;
const createConfig = require('uni-config-center');
const uniID = require('uni-id-common');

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

// 移除复杂的认证中间件，简化认证逻辑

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

/**
 * 收集日记数据
 */
async function collectDiaryData(babyId, startDate, endDate) {
  const result = await db.collection('diaries')
    .where({
      baby_id: babyId,
      deleted: 0,
      create_date: $.gte(new Date(startDate).getTime()).and($.lte(new Date(endDate).getTime()))
    })
    .orderBy('create_date', 'asc')
    .get();

  return result.data;
}

/**
 * 收集成长记录数据
 */
async function collectGrowthData(babyId, startDate, endDate) {
  const result = await db.collection('growth_records')
    .where({
      baby_id: babyId,
      record_date: $.gte(new Date(startDate).getTime()).and($.lte(new Date(endDate).getTime()))
    })
    .orderBy('record_date', 'asc')
    .get();

  return result.data;
}

/**
 * 收集语录数据
 */
async function collectQuoteData(babyId, startDate, endDate) {
  const result = await db.collection('quotes')
    .where({
      baby_id: babyId,
      create_date: $.gte(new Date(startDate).getTime()).and($.lte(new Date(endDate).getTime()))
    })
    .orderBy('create_date', 'asc')
    .get();

  return result.data;
}

/**
 * 调用AI服务生成报告
 */
async function callAIService(aiTask, data) {
  try {
    const { handler_type, handler_config } = aiTask;
    
    switch (handler_type) {
      case 'DIRECT_LLM':
        return await callDirectLLM(handler_config, data);
      case 'N8N':
        return await callN8NWorkflow(handler_config, data);
      case 'DIFY':
        return await callDifyWorkflow(handler_config, data);
      default:
        throw new Error(`不支持的AI处理器类型: ${handler_type}`);
    }
  } catch (error) {
    console.error('调用AI服务失败:', error);
    throw error;
  }
}

/**
 * 直接调用大语言模型
 */
async function callDirectLLM(config, data) {
  try {
    // 获取配置
    const appConfig = createConfig({ pluginId: 'app-config' });
    const settings = await appConfig.config();
    
    const apiKey = settings[config.api_key_field] || '';
    const apiUrl = config.api_url || '';
    
    if (!apiKey || !apiUrl) {
      throw new Error('AI服务配置不完整');
    }

    // 构建提示词
    const prompt = buildPrompt(config.prompt_template, data);
    
    // 调用AI API
    const response = await axios.post(apiUrl, {
      model: config.model || 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: config.system_prompt || '你是一个专业的儿童成长分析师' },
        { role: 'user', content: prompt }
      ],
      max_tokens: config.max_tokens || 2000,
      temperature: config.temperature || 0.7
    }, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 60000
    });

    if (response.data && response.data.choices && response.data.choices[0]) {
      return response.data.choices[0].message.content;
    } else {
      throw new Error('AI服务返回格式异常');
    }
  } catch (error) {
    console.error('调用直接LLM失败:', error);
    throw new Error('AI报告生成失败');
  }
}

/**
 * 调用N8N工作流
 */
async function callN8NWorkflow(config, data) {
  try {
    const response = await axios.post(config.webhook_url, {
      data,
      config
    }, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 120000 // 2分钟超时
    });

    return response.data.report || response.data;
  } catch (error) {
    console.error('调用N8N工作流失败:', error);
    throw new Error('AI工作流执行失败');
  }
}

/**
 * 调用Dify工作流
 */
async function callDifyWorkflow(config, data) {
  try {
    const response = await axios.post(config.api_url, {
      inputs: data,
      query: config.query || '',
      response_mode: 'blocking',
      user: 'diary-user'
    }, {
      headers: {
        'Authorization': `Bearer ${config.api_key}`,
        'Content-Type': 'application/json'
      },
      timeout: 120000
    });

    return response.data.answer || response.data.data;
  } catch (error) {
    console.error('调用Dify工作流失败:', error);
    throw new Error('Dify工作流执行失败');
  }
}

/**
 * 构建提示词
 */
function buildPrompt(template, data) {
  let prompt = template;
  
  // 替换数据占位符
  const { diaries, growthRecords, quotes, dateRange } = data;
  
  prompt = prompt.replace('{{START_DATE}}', new Date(dateRange.start_date).toLocaleDateString());
  prompt = prompt.replace('{{END_DATE}}', new Date(dateRange.end_date).toLocaleDateString());
  prompt = prompt.replace('{{DIARY_COUNT}}', diaries.length);
  prompt = prompt.replace('{{QUOTE_COUNT}}', quotes.length);
  prompt = prompt.replace('{{GROWTH_RECORD_COUNT}}', growthRecords.length);
  
  // 添加具体数据
  if (diaries.length > 0) {
    const diaryTexts = diaries.map((d, index) => 
      `${index + 1}. ${new Date(d.create_date).toLocaleDateString()}: ${d.content}`
    ).join('\n');
    prompt = prompt.replace('{{DIARY_DETAILS}}', diaryTexts);
  }
  
  if (quotes.length > 0) {
    const quoteTexts = quotes.map((q, index) => 
      `${index + 1}. ${new Date(q.create_date).toLocaleDateString()}: ${q.content}`
    ).join('\n');
    prompt = prompt.replace('{{QUOTE_DETAILS}}', quoteTexts);
  }
  
  if (growthRecords.length > 0) {
    const growthTexts = growthRecords.map((g, index) => {
      const recordText = Object.entries(g.records).map(([key, value]) => `${key}: ${value}`).join(', ');
      return `${index + 1}. ${new Date(g.record_date).toLocaleDateString()}: ${recordText}`;
    }).join('\n');
    prompt = prompt.replace('{{GROWTH_DETAILS}}', growthTexts);
  }
  
  return prompt;
}

/**
 * 生成AI报告
 */
async function generateReport(userId, params) {
  const { baby_id, report_type = 'growth_summary', start_date, end_date } = params;

  if (!baby_id) {
    return createResponse(false, null, '宝贝ID不能为空', 400);
  }

  if (!start_date || !end_date) {
    return createResponse(false, null, '开始日期和结束日期不能为空', 400);
  }

  // 验证权限
  const hasAccess = await validateBabyAccess(userId, baby_id);
  if (!hasAccess) {
    return createResponse(false, null, '无权限操作该宝贝信息', 403);
  }

  try {
    // 1. 收集相关数据
    const [diaries, growthRecords, quotes] = await Promise.all([
      collectDiaryData(baby_id, start_date, end_date),
      collectGrowthData(baby_id, start_date, end_date),
      collectQuoteData(baby_id, start_date, end_date)
    ]);

    // 2. 获取AI任务配置
    const aiTaskResult = await db.collection('ai_tasks')
      .where({ task_key: 'GROWTH_REPORT', enabled: 1 })
      .get();

    if (aiTaskResult.data.length === 0) {
      return createResponse(false, null, 'AI任务配置不存在', 500);
    }

    // 3. 调用AI服务生成报告
    const reportContent = await callAIService(aiTaskResult.data[0], {
      diaries, growthRecords, quotes,
      dateRange: { start_date, end_date }
    });

    // 4. 保存报告
    const report = {
      baby_id,
      title: `${new Date(start_date).toLocaleDateString()} - ${new Date(end_date).toLocaleDateString()} 成长报告`,
      content: reportContent,
      report_type,
      source: 'system',
      start_date: new Date(start_date).getTime(),
      end_date: new Date(end_date).getTime(),
      create_date: new Date().getTime()
    };

    const result = await db.collection('ai_reports').add(report);

    return createResponse(true, { _id: result.id }, 'AI报告生成成功');
  } catch (error) {
    console.error('生成AI报告失败:', error);
    return createResponse(false, null, error.message || 'AI报告生成失败', 500);
  }
}

/**
 * 获取AI报告列表
 */
async function getReports(userId, params) {
  const { baby_id, page = 1, limit = 10 } = params;

  if (!baby_id) {
    return createResponse(false, null, '宝贝ID不能为空', 400);
  }

  // 验证权限
  const hasAccess = await validateBabyAccess(userId, baby_id);
  if (!hasAccess) {
    return createResponse(false, null, '无权限操作该宝贝信息', 403);
  }

  const skip = (page - 1) * limit;
  const result = await db.collection('ai_reports')
    .where({ baby_id })
    .orderBy('create_date', 'desc')
    .skip(skip)
    .limit(limit)
    .get();

  // 获取总数
  const totalResult = await db.collection('ai_reports')
    .where({ baby_id })
    .count();

  return createResponse(true, {
    list: result.data,
    total: totalResult.total,
    page,
    limit,
    totalPages: Math.ceil(totalResult.total / limit)
  }, '获取AI报告列表成功');
}

/**
 * 获取AI报告详情
 */
async function getReportDetail(userId, params) {
  const { report_id } = params;

  if (!report_id) {
    return createResponse(false, null, '报告ID不能为空', 400);
  }

  const result = await db.collection('ai_reports')
    .doc(report_id)
    .get();

  if (result.data.length === 0) {
    return createResponse(false, null, '报告不存在', 404);
  }

  const report = result.data[0];

  // 验证权限
  const hasAccess = await validateBabyAccess(userId, report.baby_id);
  if (!hasAccess) {
    return createResponse(false, null, '无权限查看该报告', 403);
  }

  return createResponse(true, report, '获取报告详情成功');
}

/**
 * 删除AI报告
 */
async function deleteReport(userId, params) {
  const { report_id } = params;

  if (!report_id) {
    return createResponse(false, null, '报告ID不能为空', 400);
  }

  const result = await db.collection('ai_reports')
    .doc(report_id)
    .get();

  if (result.data.length === 0) {
    return createResponse(false, null, '报告不存在', 404);
  }

  const report = result.data[0];

  // 验证权限
  const hasAccess = await validateBabyAccess(userId, report.baby_id);
  if (!hasAccess) {
    return createResponse(false, null, '无权限删除该报告', 403);
  }

  await db.collection('ai_reports').doc(report_id).remove();

  return createResponse(true, null, 'AI报告删除成功');
}

exports.main = async (event, context) => {
  const { action, data } = event;
  
  try {
    // 🔧 修复认证逻辑：使用标准化的Token检查机制
    console.log('🔍 ai-handler认证检查开始...');
    
    // 方式1：检查context中的token payload
    let userId = null;
    if (context.UNICLOUD_TOKEN_PAYLOAD && context.UNICLOUD_TOKEN_PAYLOAD.uid) {
      userId = context.UNICLOUD_TOKEN_PAYLOAD.uid;
      console.log('✅ ai-handler从 context获取用户ID:', userId);
    } else {
      // 方式2：手动解析token（兼容性处理）
      try {
        const uniID = require('uni-id-common');
        const uniIdInstance = uniID.createInstance({ context });
        
        // 从clientInfo获取token
        const clientInfo = uniIdInstance.getClientInfo && uniIdInstance.getClientInfo() || {};
        const token = clientInfo.uniIdToken || clientInfo.token;
        
        if (token) {
          const checkResult = await uniIdInstance.checkToken(token);
          if (!checkResult.errCode && checkResult.uid) {
            userId = checkResult.uid;
            console.log('✅ ai-handler手动解析获取用户ID:', userId);
          }
        }
      } catch (parseError) {
        console.log('⚠️ ai-handler手动解析token失败:', parseError.message);
      }
    }
    
    if (!userId) {
      console.log('❌ ai-handler认证失败: 未获取到有效用户ID');
      return createResponse(false, null, '用户未登录', 401);
    }
    
    console.log('✅ ai-handler认证成功:', userId);
    
    switch (action) {
      case 'generateReport':
        return await generateReport(userId, data);
      case 'getReports':
        return await getReports(userId, data);
      case 'getReportDetail':
        return await getReportDetail(userId, data);
      case 'deleteReport':
        return await deleteReport(userId, data);
      default:
        return createResponse(false, null, '不支持的操作', 400);
    }
  } catch (error) {
    console.error('ai-handler error:', error);
    return createResponse(false, null, error.message || '服务器内部错误', 500);
  }
};
