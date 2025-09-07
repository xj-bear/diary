"use strict";
const apis_uniApiManager = require("./uni-api-manager.js");
const babyAPI = {
  /**
   * 获取宝贝列表
   * @returns {Promise<object>} 宝贝列表
   */
  async getBabies() {
    return await apis_uniApiManager.callCloudFunction("baby-manager", "getBabies");
  },
  /**
   * 创建宝贝档案
   * @param {object} params 宝贝信息
   * @param {string} params.nickname 昵称
   * @param {number} params.gender 性别 0-未知 1-男 2-女
   * @param {string} params.dob 出生日期
   * @param {Array<string>} params.hobbies 兴趣爱好
   * @param {string} params.avatar 头像URL
   * @returns {Promise<object>} 创建结果
   */
  async createBaby(params) {
    return await apis_uniApiManager.callCloudFunction("baby-manager", "createBaby", params);
  },
  /**
   * 更新宝贝信息
   * @param {object} params 更新参数
   * @param {string} params.baby_id 宝贝ID
   * @param {string} params.nickname 昵称
   * @param {number} params.gender 性别
   * @param {string} params.dob 出生日期
   * @param {Array<string>} params.hobbies 兴趣爱好
   * @param {string} params.avatar 头像URL
   * @returns {Promise<object>} 更新结果
   */
  async updateBaby(params) {
    return await apis_uniApiManager.callCloudFunction("baby-manager", "updateBaby", params);
  },
  /**
   * 生成家庭邀请码
   * @param {object} params 邀请参数
   * @param {string} params.baby_id 宝贝ID
   * @returns {Promise<object>} 邀请码
   */
  async inviteFamily(params) {
    return await apis_uniApiManager.callCloudFunction("baby-manager", "inviteFamily", params);
  },
  /**
   * 加入家庭
   * @param {object} params 加入参数
   * @param {string} params.invite_code 邀请码
   * @returns {Promise<object>} 加入结果
   */
  async joinFamily(params) {
    return await apis_uniApiManager.callCloudFunction("baby-manager", "joinFamily", params);
  },
  /**
   * 获取家庭成员列表
   * @param {object} params 查询参数
   * @param {string} params.baby_id 宝贝ID
   * @returns {Promise<object>} 家庭成员列表
   */
  async getFamilyMembers(params) {
    return await apis_uniApiManager.callCloudFunction("baby-manager", "getFamilyMembers", params);
  }
};
exports.babyAPI = babyAPI;
//# sourceMappingURL=../../.sourcemap/mp-weixin/apis/baby.js.map
