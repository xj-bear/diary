"use strict";
const apis_uniApiManager = require("./uni-api-manager.js");
const diaryAPI = {
  /**
   * 获取日记列表
   * @param {object} params 查询参数
   * @param {string} params.baby_id 宝贝ID
   * @param {number} params.page 页码
   * @param {number} params.limit 每页数量
   * @returns {Promise<object>} 日记列表
   */
  async getDiaries(params) {
    return await apis_uniApiManager.callCloudObject("dairy", "getDiaries", params);
  },
  /**
   * 创建日记
   * @param {object} params 日记数据
   * @param {string} params.baby_id 宝贝ID
   * @param {string} params.content 日记内容
   * @param {Array<string>} params.image_urls 图片URL数组
   * @returns {Promise<object>} 创建结果
   */
  async createDiary(params) {
    return await apis_uniApiManager.callCloudObject("dairy", "createDiary", params);
  },
  /**
   * 更新日记
   * @param {object} params 更新参数
   * @param {string} params.diary_id 日记ID
   * @param {string} params.content 日记内容
   * @param {Array<string>} params.image_urls 图片URL数组
   * @returns {Promise<object>} 更新结果
   */
  async updateDiary(params) {
    return await apis_uniApiManager.callCloudObject("dairy", "updateDiary", params);
  },
  /**
   * 删除日记
   * @param {object} params 删除参数
   * @param {string} params.diary_id 日记ID
   * @returns {Promise<object>} 删除结果
   */
  async deleteDiary(params) {
    return await apis_uniApiManager.callCloudObject("dairy", "deleteDiary", params);
  }
};
const quoteAPI = {
  /**
   * 获取语录列表
   * @param {object} params 查询参数
   * @param {string} params.baby_id 宝贝ID
   * @param {number} params.page 页码
   * @param {number} params.limit 每页数量
   * @returns {Promise<object>} 语录列表
   */
  async getQuotes(params) {
    return await apis_uniApiManager.callCloudObject("dairy", "getQuotes", params);
  },
  /**
   * 创建语录
   * @param {object} params 语录数据
   * @param {string} params.baby_id 宝贝ID
   * @param {string} params.content 语录内容
   * @param {Array<string>} params.image_urls 图片URL数组
   * @returns {Promise<object>} 创建结果
   */
  async createQuote(params) {
    return await apis_uniApiManager.callCloudObject("dairy", "createQuote", params);
  },
  /**
   * 更新语录
   * @param {object} params 更新参数
   * @param {string} params.quote_id 语录ID
   * @param {string} params.content 语录内容
   * @param {Array<string>} params.image_urls 图片URL数组
   * @returns {Promise<object>} 更新结果
   */
  async updateQuote(params) {
    return await apis_uniApiManager.callCloudObject("dairy", "updateQuote", params);
  },
  /**
   * 删除语录
   * @param {object} params 删除参数
   * @param {string} params.quote_id 语录ID
   * @returns {Promise<object>} 删除结果
   */
  async deleteQuote(params) {
    return await apis_uniApiManager.callCloudObject("dairy", "deleteQuote", params);
  }
};
exports.diaryAPI = diaryAPI;
exports.quoteAPI = quoteAPI;
//# sourceMappingURL=../../.sourcemap/mp-weixin/apis/diary.js.map
