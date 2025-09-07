"use strict";
const apis_uniApiManager = require("./uni-api-manager.js");
const growthAPI = {
  /**
   * 获取成长记录类型
   * @returns {Promise<object>} 记录类型列表
   */
  async getRecordTypes() {
    return await apis_uniApiManager.callCloudFunction("growth-manager", "getRecordTypes");
  },
  /**
   * 获取成长记录列表
   * @param {object} params 查询参数
   * @param {string} params.baby_id 宝贝ID
   * @param {string} params.start_date 开始日期
   * @param {string} params.end_date 结束日期
   * @param {number} params.page 页码
   * @param {number} params.limit 每页数量
   * @returns {Promise<object>} 成长记录列表
   */
  async getGrowthRecords(params) {
    return await apis_uniApiManager.callCloudFunction("growth-manager", "getGrowthRecords", params);
  },
  /**
   * 创建/更新成长记录
   * @param {object} params 记录数据
   * @param {string} params.baby_id 宝贝ID
   * @param {object} params.records 记录数据对象
   * @param {string} params.record_date 记录日期
   * @returns {Promise<object>} 创建结果
   */
  async createGrowthRecord(params) {
    return await apis_uniApiManager.callCloudFunction("growth-manager", "createGrowthRecord", params);
  },
  /**
   * 删除成长记录
   * @param {object} params 删除参数
   * @param {string} params.record_id 记录ID
   * @returns {Promise<object>} 删除结果
   */
  async deleteGrowthRecord(params) {
    return await apis_uniApiManager.callCloudFunction("growth-manager", "deleteGrowthRecord", params);
  },
  /**
   * 获取成长趋势数据
   * @param {object} params 趋势参数
   * @param {string} params.baby_id 宝贝ID
   * @param {string} params.record_type 记录类型
   * @param {string} params.period 时间周期 week/month/quarter/year
   * @returns {Promise<object>} 趋势数据
   */
  async getGrowthTrends(params) {
    return await apis_uniApiManager.callCloudFunction("growth-manager", "getGrowthTrends", params);
  }
};
exports.growthAPI = growthAPI;
//# sourceMappingURL=../../.sourcemap/mp-weixin/apis/growth.js.map
