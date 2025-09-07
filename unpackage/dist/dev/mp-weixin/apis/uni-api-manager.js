"use strict";
const common_vendor = require("../common/vendor.js");
const uni_modules_uniIdPages_common_store = require("../uni_modules/uni-id-pages/common/store.js");
class UniApiManager {
  /**
   * 统一云函数调用
   * @param {string} functionName 云函数名称 
   * @param {string} action 操作名称
   * @param {object} data 请求数据
   * @param {object} options 调用选项
   * @returns {Promise<object>} 返回结果
   */
  static async callCloudFunction(functionName, action, data = {}, options = {}) {
    try {
      common_vendor.index.__f__("log", "at apis/uni-api-manager.js:33", `🔄 调用云函数: ${functionName}/${action}`, data);
      if (options.checkAuth !== false) {
        const authValid = this.checkAuthenticationStatus();
        if (!authValid) {
          common_vendor.index.__f__("log", "at apis/uni-api-manager.js:39", "❌ 预检查认证失败");
          this.handleAuthFailure("需要登录后才能进行此操作");
          throw new Error("用户未登录");
        }
      }
      const result = await common_vendor.tr.callFunction({
        name: functionName,
        data: { action, data }
      });
      common_vendor.index.__f__("log", "at apis/uni-api-manager.js:51", `📝 云函数返回: ${functionName}/${action}`, result.result);
      return this.handleResponse(result.result, `${functionName}/${action}`);
    } catch (error) {
      common_vendor.index.__f__("error", "at apis/uni-api-manager.js:55", `❌ 云函数调用异常: ${functionName}/${action}`, error);
      return this.handleError(error, `${functionName}/${action}`);
    }
  }
  /**
   * 统一云对象调用
   * @param {string} objectName 云对象名称
   * @param {string} method 方法名称
   * @param {object} params 请求参数
   * @param {object} options 调用选项
   * @returns {Promise<object>} 返回结果
   */
  static async callCloudObject(objectName, method, params = {}, options = {}) {
    try {
      common_vendor.index.__f__("log", "at apis/uni-api-manager.js:70", `🔄 调用云对象: ${objectName}.${method}`, params);
      if (options.checkAuth !== false) {
        const authValid = this.checkAuthenticationStatus();
        if (!authValid) {
          common_vendor.index.__f__("log", "at apis/uni-api-manager.js:76", "❌ 预检查认证失败");
          this.handleAuthFailure("需要登录后才能进行此操作");
          throw new Error("用户未登录");
        }
      }
      const cloudObject = common_vendor.tr.importObject(objectName);
      const result = await cloudObject[method](params);
      common_vendor.index.__f__("log", "at apis/uni-api-manager.js:86", `📝 云对象返回: ${objectName}.${method}`, result);
      return this.handleResponse(result, `${objectName}.${method}`);
    } catch (error) {
      common_vendor.index.__f__("error", "at apis/uni-api-manager.js:90", `❌ 云对象调用异常: ${objectName}.${method}`, error);
      return this.handleError(error, `${objectName}.${method}`);
    }
  }
  /**
   * 检查认证状态（基于 uni-id-pages）- 修复token同步问题
   * @returns {boolean} 是否已认证
   */
  static checkAuthenticationStatus() {
    try {
      if (!uni_modules_uniIdPages_common_store.store.hasLogin) {
        common_vendor.index.__f__("log", "at apis/uni-api-manager.js:103", "🔍 认证检查: store 显示未登录");
        return false;
      }
      const userInfo = uni_modules_uniIdPages_common_store.store.userInfo;
      if (!userInfo || Object.keys(userInfo).length === 0) {
        common_vendor.index.__f__("log", "at apis/uni-api-manager.js:110", "🔍 认证检查: 用户信息为空");
        return false;
      }
      let token = null;
      let tokenExpired = null;
      try {
        const currentUserInfo = common_vendor.tr.getCurrentUserInfo();
        token = currentUserInfo.token;
        tokenExpired = currentUserInfo.tokenExpired;
        if (token) {
          common_vendor.index.__f__("log", "at apis/uni-api-manager.js:124", "🔍 认证检查: 从uniCloud获取到token");
        }
      } catch (error) {
        common_vendor.index.__f__("log", "at apis/uni-api-manager.js:127", "⚠️ uniCloud.getCurrentUserInfo()失败:", error.message);
      }
      if (!token) {
        token = common_vendor.index.getStorageSync("uni_id_token");
        const expiredTime = common_vendor.index.getStorageSync("uni_id_token_expired");
        if (token) {
          tokenExpired = expiredTime;
          common_vendor.index.__f__("log", "at apis/uni-api-manager.js:136", "🔍 认证检查: 从uni存储获取到token");
        }
      }
      if (!token) {
        token = common_vendor.index.getStorageSync("unicloud_token");
        if (token) {
          common_vendor.index.__f__("log", "at apis/uni-api-manager.js:144", "🔍 认证检查: 从unicloud存储获取到token");
        }
      }
      if (!token) {
        common_vendor.index.__f__("log", "at apis/uni-api-manager.js:149", "❌ 认证检查: 所有方式都未获取到token");
        this.syncTokenWithUniId();
        return false;
      }
      if (tokenExpired && tokenExpired <= Date.now()) {
        common_vendor.index.__f__("log", "at apis/uni-api-manager.js:157", "🔍 认证检查: token 已过期");
        return false;
      }
      common_vendor.index.__f__("log", "at apis/uni-api-manager.js:161", "✅ 认证检查: token获取成功，状态有效");
      return true;
    } catch (error) {
      common_vendor.index.__f__("error", "at apis/uni-api-manager.js:165", "❌ 认证状态检查失败:", error);
      return false;
    }
  }
  /**
   * 同步token到uniCloud环境
   * @returns {Promise<boolean>} 是否同步成功
   */
  static async syncTokenWithUniId() {
    try {
      common_vendor.index.__f__("log", "at apis/uni-api-manager.js:176", "🔄 尝试同步token到uniCloud...");
      const token = common_vendor.index.getStorageSync("uni_id_token");
      const tokenExpired = common_vendor.index.getStorageSync("uni_id_token_expired");
      if (token) {
        common_vendor.index.setStorageSync("unicloud_token", token);
        if (tokenExpired) {
          common_vendor.index.setStorageSync("unicloud_token_expired", tokenExpired);
        }
        common_vendor.index.__f__("log", "at apis/uni-api-manager.js:188", "✅ Token同步成功");
        return true;
      }
      common_vendor.index.__f__("log", "at apis/uni-api-manager.js:192", "⚠️ 未找到可同步的token");
      return false;
    } catch (error) {
      common_vendor.index.__f__("error", "at apis/uni-api-manager.js:195", "❌ Token同步失败:", error);
      return false;
    }
  }
  /**
   * 统一响应处理
   * @param {object} result 响应结果
   * @param {string} apiName API名称（用于日志）
   * @returns {object} 处理后的结果
   */
  static handleResponse(result, apiName) {
    if (result && result.success === false && result.code === 401) {
      common_vendor.index.__f__("log", "at apis/uni-api-manager.js:209", `🚫 API认证失败: ${apiName}`, result);
      this.handleAuthFailure("登录状态已失效，请重新登录");
      throw new Error("认证失败");
    }
    if (result && result.success === false) {
      const errorMsg = result.message || "操作失败";
      common_vendor.index.__f__("log", "at apis/uni-api-manager.js:217", `⚠️ API业务错误: ${apiName}`, result);
      switch (result.code) {
        case 403:
          common_vendor.index.showToast({ title: "无权限操作", icon: "none" });
          break;
        case 404:
          common_vendor.index.showToast({ title: "资源不存在", icon: "none" });
          break;
        default:
          if (result.code !== 400) {
            common_vendor.index.showToast({ title: errorMsg, icon: "none" });
          }
      }
      throw new Error(errorMsg);
    }
    return result;
  }
  /**
   * 统一错误处理
   * @param {Error} error 错误对象
   * @param {string} apiName API名称（用于日志）
   * @throws {Error} 重新抛出处理后的错误
   */
  static handleError(error, apiName) {
    common_vendor.index.__f__("error", "at apis/uni-api-manager.js:246", `🚨 API调用错误: ${apiName}`, error);
    const authErrorKeywords = [
      "用户未登录",
      "TOKEN_INVALID",
      "INVALID_TOKEN",
      "TOKEN_EXPIRED",
      "认证失败",
      "unauthorized",
      "uni-id-token-expired",
      "uni-id-check-token-failed"
    ];
    const isAuthError = authErrorKeywords.some(
      (keyword) => error.message && error.message.toLowerCase().includes(keyword.toLowerCase())
    );
    if (isAuthError || error.code === "TOKEN_INVALID") {
      common_vendor.index.__f__("log", "at apis/uni-api-manager.js:265", `🔐 检测到认证错误: ${apiName}`);
      this.handleAuthFailure("登录状态已失效，请重新登录");
    } else if (error.message && error.message.includes("网络")) {
      common_vendor.index.showToast({
        title: "网络连接失败，请检查网络",
        icon: "none"
      });
    } else if (error.message && !error.message.includes("用户取消")) {
      common_vendor.index.showToast({
        title: error.message || "操作失败",
        icon: "none"
      });
    }
    throw error;
  }
  /**
   * 处理认证失败 - 增加token同步重试机制
   * @param {string} message 错误提示
   */
  static async handleAuthFailure(message = "登录状态已失效，请重新登录") {
    common_vendor.index.__f__("log", "at apis/uni-api-manager.js:289", "🚫 处理认证失败");
    const syncSuccess = await this.syncTokenWithUniId();
    if (syncSuccess) {
      common_vendor.index.__f__("log", "at apis/uni-api-manager.js:294", "✅ Token同步修复成功，重新检查认证状态");
      const authValid = this.checkAuthenticationStatus();
      if (authValid) {
        common_vendor.index.__f__("log", "at apis/uni-api-manager.js:297", "🎉 认证状态修复成功，无需重新登录");
        return;
      }
    }
    uni_modules_uniIdPages_common_store.mutations.setUserInfo({}, { cover: true });
    common_vendor.index.showModal({
      title: "认证失败",
      content: message,
      showCancel: false,
      success: () => {
        common_vendor.index.navigateTo({
          url: "/uni_modules/uni-id-pages/pages/login/login-withoutpwd"
        });
      }
    });
  }
  /**
   * 刷新 token
   * @returns {Promise<boolean>} 是否刷新成功
   */
  static async refreshToken() {
    try {
      common_vendor.index.__f__("log", "at apis/uni-api-manager.js:324", "🔄 尝试刷新 token");
      const uniIdCo = common_vendor.tr.importObject("uni-id-co");
      const result = await uniIdCo.refreshToken();
      if (result.errCode === 0) {
        common_vendor.index.__f__("log", "at apis/uni-api-manager.js:330", "✅ Token 刷新成功");
        return true;
      } else {
        common_vendor.index.__f__("log", "at apis/uni-api-manager.js:333", "❌ Token 刷新失败:", result.errMsg);
        this.handleAuthFailure("登录已过期，请重新登录");
        return false;
      }
    } catch (error) {
      common_vendor.index.__f__("error", "at apis/uni-api-manager.js:338", "❌ Token 刷新异常:", error);
      this.handleAuthFailure("登录已过期，请重新登录");
      return false;
    }
  }
}
async function callCloudFunction(functionName, action, data = {}) {
  return UniApiManager.callCloudFunction(functionName, action, data);
}
async function callCloudObject(objectName, method, params = {}) {
  return UniApiManager.callCloudObject(objectName, method, params);
}
exports.callCloudFunction = callCloudFunction;
exports.callCloudObject = callCloudObject;
//# sourceMappingURL=../../.sourcemap/mp-weixin/apis/uni-api-manager.js.map
