"use strict";
const common_vendor = require("../common/vendor.js");
async function handleAuthError() {
  common_vendor.index.__f__("log", "at apis/common.js:7", "🔑 处理认证错误，清除登录状态");
  try {
    const keysToRemove = [
      "uni_id_token",
      "uni_id_token_expired",
      "userInfo",
      "uniIdToken",
      "uni-id-pages-userInfo"
    ];
    keysToRemove.forEach((key) => {
      try {
        common_vendor.index.removeStorageSync(key);
      } catch (error) {
        common_vendor.index.__f__("error", "at apis/common.js:23", `清除存储失败: ${key}`, error);
      }
    });
    common_vendor.index.showModal({
      title: "登录已过期",
      content: "请重新登录后继续操作",
      showCancel: false,
      confirmText: "去登录",
      success: () => {
        common_vendor.index.reLaunch({
          url: "/uni_modules/uni-id-pages/pages/login/login-withoutpwd"
        });
      }
    });
  } catch (error) {
    common_vendor.index.__f__("error", "at apis/common.js:40", "处理认证错误失败:", error);
  }
}
async function callCloudFunction(functionName, action, data = {}) {
  try {
    common_vendor.index.__f__("log", "at apis/common.js:53", `🔄 调用云函数: ${functionName}/${action}`, data);
    const result = await common_vendor.tr.callFunction({
      name: functionName,
      data: { action, data }
    });
    common_vendor.index.__f__("log", "at apis/common.js:60", `📝 云函数返回: ${functionName}/${action}`, result.result);
    if (result.result && result.result.success) {
      return result.result;
    } else {
      const errorMsg = result.result && result.result.message || "操作失败";
      if (result.result && result.result.code === 401) {
        common_vendor.index.__f__("error", "at apis/common.js:69", "❌ 认证失败:", errorMsg);
        await handleAuthError();
        throw new Error("用户未登录");
      }
      common_vendor.index.showToast({ title: errorMsg, icon: "none" });
      throw new Error(errorMsg);
    }
  } catch (error) {
    common_vendor.index.__f__("error", "at apis/common.js:78", `callCloudFunction error [${functionName}/${action}]:`, error);
    if (error.message && (error.message.includes("用户未登录") || error.message.includes("TOKEN_INVALID") || error.message.includes("INVALID_TOKEN"))) {
      await handleAuthError();
    } else if (error.code === "TOKEN_INVALID" || error.code === "INVALID_TOKEN") {
      await handleAuthError();
    } else if (error.message && error.message !== "用户未登录") {
      common_vendor.index.showToast({ title: error.message, icon: "none" });
    }
    throw error;
  }
}
async function callCloudObject(objectName, method, params = {}) {
  common_vendor.index.__f__("log", "at apis/common.js:105", `[API调用] ${objectName}.${method}`, params);
  try {
    const cloudObject = common_vendor.tr.importObject(objectName);
    const result = await cloudObject[method](params);
    common_vendor.index.__f__("log", "at apis/common.js:111", `[API结果] ${objectName}.${method}:`, result);
    if (result && result.success) {
      return result;
    } else {
      const errorMsg = (result == null ? void 0 : result.message) || "操作失败";
      common_vendor.index.__f__("error", "at apis/common.js:118", `[API错误] ${objectName}.${method}:`, result);
      if ((result == null ? void 0 : result.code) === 401) {
        common_vendor.index.showModal({
          title: "登录已过期",
          content: "请重新登录后继续操作",
          showCancel: false,
          success: () => {
            common_vendor.index.navigateTo({
              url: "/uni_modules/uni-id-pages/pages/login/login-withoutpwd"
            });
          }
        });
      } else if ((result == null ? void 0 : result.code) === 403) {
        common_vendor.index.showToast({
          title: "无权限操作",
          icon: "none"
        });
      } else {
        common_vendor.index.showToast({
          title: errorMsg,
          icon: "none"
        });
      }
      throw new Error(errorMsg);
    }
  } catch (error) {
    common_vendor.index.__f__("error", "at apis/common.js:147", `[API异常] ${objectName}.${method}:`, error);
    if (error.message && error.message.includes("网络")) {
      common_vendor.index.showToast({
        title: "网络连接失败，请检查网络",
        icon: "none"
      });
    } else if (error.message && (error.message.includes("TOKEN_INVALID") || error.message.includes("用户未登录"))) {
      common_vendor.index.showModal({
        title: "登录已过期",
        content: "请重新登录后继续操作",
        showCancel: false,
        success: () => {
          common_vendor.index.navigateTo({
            url: "/uni_modules/uni-id-pages/pages/login/login-withoutpwd"
          });
        }
      });
    }
    throw error;
  }
}
exports.callCloudFunction = callCloudFunction;
exports.callCloudObject = callCloudObject;
//# sourceMappingURL=../../.sourcemap/mp-weixin/apis/common.js.map
