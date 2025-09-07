"use strict";
const apis_uniApiManager = require("./uni-api-manager.js");
const aiAPI = {
  /**
   * 生成AI报告
   * @param {object} params 生成参数
   * @param {string} params.baby_id 宝贝ID
   * @param {string} params.report_type 报告类型
   * @param {string} params.start_date 开始日期
   * @param {string} params.end_date 结束日期
   * @returns {Promise<object>} 生成结果
   */
  async generateReport(params) {
    return await apis_uniApiManager.callCloudFunction("ai-handler", "generateReport", params);
  },
  /**
   * 生成AI报告（别名方法，保持向后兼容）
   */
  async generateAiReport(params) {
    return await this.generateReport(params);
  },
  /**
   * 获取AI报告列表
   * @param {object} params 查询参数
   * @param {string} params.baby_id 宝贝ID
   * @param {number} params.page 页码
   * @param {number} params.limit 每页数量
   * @returns {Promise<object>} 报告列表
   */
  async getReports(params) {
    return await apis_uniApiManager.callCloudFunction("ai-handler", "getReports", params);
  },
  /**
   * 获取AI报告列表（别名方法，保持向后兼容）
   */
  async getAiReports(params) {
    return await this.getReports(params);
  },
  /**
   * 获取AI报告详情
   * @param {object} params 查询参数
   * @param {string} params.report_id 报告ID
   * @returns {Promise<object>} 报告详情
   */
  async getReportDetail(params) {
    return await apis_uniApiManager.callCloudFunction("ai-handler", "getReportDetail", params);
  },
  /**
   * 删除AI报告
   * @param {object} params 删除参数
   * @param {string} params.report_id 报告ID
   * @returns {Promise<object>} 删除结果
   */
  async deleteReport(params) {
    return await apis_uniApiManager.callCloudFunction("ai-handler", "deleteReport", params);
  }
};
exports.aiAPI = aiAPI;
//# sourceMappingURL=../../.sourcemap/mp-weixin/apis/ai.js.map
