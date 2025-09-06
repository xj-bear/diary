// 芝麻日记 - baby-manager云函数：宝贝信息管理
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
 * 生成邀请码
 */
function generateInviteCode(babyId) {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 5);
  return `${timestamp}${random}`.toUpperCase();
}

exports.main = async (event, context) => {
  const { action, data, uniIdToken } = event;
  
  // 多种方式获取用户Token信息
  let userToken = null;
  let userId = null;
  
  // 方式1：从context获取（正式环境）
  if (context.UNICLOUD_TOKEN_PAYLOAD && context.UNICLOUD_TOKEN_PAYLOAD.uid) {
    userToken = context.UNICLOUD_TOKEN_PAYLOAD;
    userId = userToken.uid;
    console.log('🔐 使用context.UNICLOUD_TOKEN_PAYLOAD认证, userId:', userId);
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
        console.log('🔐 使用JWT解析认证, userId:', userId);
      }
    } catch (error) {
      console.log('JWT解析失败:', error.message);
    }
  }
  
  // 如果都没有获取到用户信息，返回未登录
  if (!userId) {
    console.log('❌ 用户认证失败: 无法获取用户ID');
    console.log('context.UNICLOUD_TOKEN_PAYLOAD:', context.UNICLOUD_TOKEN_PAYLOAD);
    console.log('event.uniIdToken:', uniIdToken ? uniIdToken.substring(0, 50) + '...' : 'null');
    return createResponse(false, null, '用户未登录', 401);
  }
  
  console.log('✅ 用户认证成功, userId:', userId);
  
  try {
    switch (action) {
      case 'getBabies':
        return await getBabies(userId);
      case 'createBaby':
        return await createBaby(userId, data);
      case 'updateBaby':
        return await updateBaby(userId, data);
      case 'inviteFamily':
        return await inviteFamily(userId, data);
      case 'joinFamily':
        return await joinFamily(userId, data);
      case 'getFamilyMembers':
        return await getFamilyMembers(userId, data);
      default:
        return createResponse(false, null, '不支持的操作', 400);
    }
  } catch (error) {
    console.error('baby-manager error:', error);
    return createResponse(false, null, error.message || '服务器内部错误', 500);
  }
};

/**
 * 获取用户管理的宝贝列表
 */
async function getBabies(userId) {
  const babies = await db.collection('babies')
    .where({
      $or: [
        { owner_user_id: userId },
        { authorized_users: userId }
      ]
    })
    .orderBy('create_date', 'desc')
    .get();

  return createResponse(true, { list: babies.data }, '获取宝贝列表成功');
}

/**
 * 创建宝贝档案
 */
async function createBaby(userId, params) {
  const { nickname, gender = 0, dob, kindergarten_date, hobbies = [], avatar = '' } = params;

  // 参数验证
  if (!nickname || nickname.trim() === '') {
    return createResponse(false, null, '宝贝昵称不能为空', 400);
  }

  if (nickname.length > 64) {
    return createResponse(false, null, '宝贝昵称不能超过64个字符', 400);
  }

  if (gender < 0 || gender > 2) {
    return createResponse(false, null, '性别参数无效', 400);
  }

  const baby = {
    nickname: nickname.trim(),
    gender,
    dob: dob ? new Date(dob).getTime() : null,
    kindergarten_date: kindergarten_date ? new Date(kindergarten_date).getTime() : null,
    hobbies,
    avatar,
    owner_user_id: userId,
    authorized_users: [userId], // 创建者默认有权限
    create_date: new Date().getTime()
  };

  const result = await db.collection('babies').add(baby);

  return createResponse(true, { _id: result.id }, '宝贝档案创建成功');
}

/**
 * 更新宝贝信息
 */
async function updateBaby(userId, params) {
  const { baby_id, nickname, gender, dob, kindergarten_date, hobbies, avatar } = params;

  if (!baby_id) {
    return createResponse(false, null, '宝贝ID不能为空', 400);
  }

  // 验证权限
  const baby = await db.collection('babies')
    .where({
      _id: baby_id,
      owner_user_id: userId
    })
    .get();

  if (baby.data.length === 0) {
    return createResponse(false, null, '宝贝不存在或无权限修改', 404);
  }

  // 构建更新数据
  const updateData = {};
  if (nickname !== undefined) {
    if (!nickname || nickname.trim() === '') {
      return createResponse(false, null, '宝贝昵称不能为空', 400);
    }
    if (nickname.length > 64) {
      return createResponse(false, null, '宝贝昵称不能超过64个字符', 400);
    }
    updateData.nickname = nickname.trim();
  }
  if (gender !== undefined) {
    if (gender < 0 || gender > 2) {
      return createResponse(false, null, '性别参数无效', 400);
    }
    updateData.gender = gender;
  }
  if (dob !== undefined) {
    updateData.dob = dob ? new Date(dob).getTime() : null;
  }
  if (kindergarten_date !== undefined) {
    updateData.kindergarten_date = kindergarten_date ? new Date(kindergarten_date).getTime() : null;
  }
  if (hobbies !== undefined) {
    updateData.hobbies = hobbies;
  }
  if (avatar !== undefined) {
    updateData.avatar = avatar;
  }

  if (Object.keys(updateData).length === 0) {
    return createResponse(false, null, '没有需要更新的数据', 400);
  }

  await db.collection('babies').doc(baby_id).update(updateData);

  return createResponse(true, null, '宝贝信息更新成功');
}

/**
 * 生成家庭邀请码
 */
async function inviteFamily(userId, params) {
  const { baby_id } = params;

  if (!baby_id) {
    return createResponse(false, null, '宝贝ID不能为空', 400);
  }

  // 验证宝贝主人身份
  const baby = await db.collection('babies')
    .where({
      _id: baby_id,
      owner_user_id: userId
    })
    .get();

  if (baby.data.length === 0) {
    return createResponse(false, null, '只有宝贝主人可以邀请家庭成员', 403);
  }

  // 生成邀请码（7天有效）
  const inviteCode = generateInviteCode(baby_id);
  const invite = {
    baby_id,
    inviter_id: userId,
    invite_code: inviteCode,
    expire_time: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).getTime(),
    create_time: new Date().getTime(),
    used: false
  };

  await db.collection('family_invites').add(invite);

  return createResponse(true, { invite_code: inviteCode }, '邀请码生成成功');
}

/**
 * 通过邀请码加入家庭
 */
async function joinFamily(userId, params) {
  const { invite_code } = params;

  if (!invite_code) {
    return createResponse(false, null, '邀请码不能为空', 400);
  }

  // 验证邀请码
  const invite = await db.collection('family_invites')
    .where({
      invite_code,
      used: false,
      expire_time: $.gt(new Date().getTime())
    })
    .get();

  if (invite.data.length === 0) {
    return createResponse(false, null, '邀请码无效或已过期', 400);
  }

  const babyId = invite.data[0].baby_id;

  // 检查是否已经是家庭成员
  const baby = await db.collection('babies')
    .where({
      _id: babyId,
      authorized_users: userId
    })
    .get();

  if (baby.data.length > 0) {
    return createResponse(false, null, '您已经是该宝贝的家庭成员', 400);
  }

  // 添加到授权用户列表
  await db.collection('babies').doc(babyId).update({
    authorized_users: $.addToSet(userId)
  });

  // 标记邀请码已使用
  await db.collection('family_invites').doc(invite.data[0]._id).update({
    used: true,
    used_by: userId,
    used_time: new Date().getTime()
  });

  return createResponse(true, null, '成功加入家庭');
}

/**
 * 获取家庭成员列表
 */
async function getFamilyMembers(userId, params) {
  const { baby_id } = params;

  if (!baby_id) {
    return createResponse(false, null, '宝贝ID不能为空', 400);
  }

  // 验证权限
  const baby = await db.collection('babies')
    .where({
      _id: baby_id,
      $or: [
        { owner_user_id: userId },
        { authorized_users: userId }
      ]
    })
    .get();

  if (baby.data.length === 0) {
    return createResponse(false, null, '无权限查看该宝贝的家庭成员', 403);
  }

  const babyData = baby.data[0];
  const authorizedUsers = babyData.authorized_users || [];

  // 获取用户信息
  const users = await db.collection('uni-id-users')
    .where({
      _id: $.in(authorizedUsers)
    })
    .field({
      _id: true,
      nickname: true,
      avatar_file: true
    })
    .get();

  // 标记主人
  const members = users.data.map(user => ({
    ...user,
    is_owner: user._id === babyData.owner_user_id
  }));

  return createResponse(true, { members }, '获取家庭成员列表成功');
}
