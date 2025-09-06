"use strict";
const common_vendor = require("./vendor.js");
const apis_baby = require("../apis/baby.js");
async function getCurrentBabyId() {
  try {
    let babyId = common_vendor.index.getStorageSync("current_baby_id");
    if (babyId)
      return babyId;
    const result = await apis_baby.babyAPI.getBabies();
    if (result.success && result.data && result.data.list && result.data.list.length > 0) {
      babyId = result.data.list[0]._id;
      common_vendor.index.setStorageSync("current_baby_id", babyId);
      return babyId;
    }
    throw new Error("没有找到宝贝信息，请先创建宝贝档案");
  } catch (error) {
    common_vendor.index.__f__("error", "at common/utils.js:24", "获取宝贝ID失败:", error);
    throw error;
  }
}
async function checkLoginStatus() {
  try {
    const token = common_vendor.index.getStorageSync("uni_id_token");
    if (!token) {
      common_vendor.index.__f__("log", "at common/utils.js:38", "🔍 登录检查: Token不存在");
      return false;
    }
    const tokenExpired = common_vendor.index.getStorageSync("uni_id_token_expired");
    if (tokenExpired && Date.now() > tokenExpired) {
      common_vendor.index.__f__("log", "at common/utils.js:45", "🔍 登录检查: Token已过期");
      return false;
    }
    const tokenParts = token.split(".");
    if (tokenParts.length !== 3) {
      common_vendor.index.__f__("log", "at common/utils.js:52", "🔍 登录检查: Token格式无效");
      return false;
    }
    common_vendor.index.__f__("log", "at common/utils.js:56", "✅ 登录检查: 登录状态有效");
    return true;
  } catch (error) {
    common_vendor.index.__f__("error", "at common/utils.js:59", "❌ 登录检查失败:", error);
    return false;
  }
}
function showLoginPrompt(message = "请先登录后再继续操作") {
  common_vendor.index.showModal({
    title: "未登录",
    content: message,
    success: (res) => {
      if (res.confirm) {
        common_vendor.index.navigateTo({
          url: "/uni_modules/uni-id-pages/pages/login/login-withoutpwd"
        });
      }
    }
  });
}
async function runCompleteAuthenticationFix() {
  common_vendor.index.__f__("log", "at common/utils.js:143", "🔧 开始完整认证修复验证...");
  common_vendor.index.__f__("log", "at common/utils.js:144", "📋 根据最新部署日志分析:");
  common_vendor.index.__f__("log", "at common/utils.js:145", "  - growth-manager: 已重新部署，但仍返回401");
  common_vendor.index.__f__("log", "at common/utils.js:146", "  - baby-manager: 工作正常");
  common_vendor.index.__f__("log", "at common/utils.js:147", "  - 需要验证修复是否生效");
  common_vendor.index.__f__("log", "at common/utils.js:148", "=".repeat(60));
  const results = {
    babyManager: false,
    growthManager: false,
    dairy: false,
    overallSuccess: false,
    issues: [],
    solutions: []
  };
  common_vendor.index.__f__("log", "at common/utils.js:160", "1. 🧪 验证baby-manager状态...");
  try {
    const token = common_vendor.index.getStorageSync("uni_id_token");
    if (!token) {
      results.issues.push("缺少登录Token");
      results.solutions.push("请重新登录应用");
      return results;
    }
    const result = await common_vendor.tr.callFunction({
      name: "baby-manager",
      data: { action: "getBabies", data: {}, uniIdToken: token }
    });
    if (result.result.success) {
      common_vendor.index.__f__("log", "at common/utils.js:175", "✅ baby-manager: 工作正常");
      results.babyManager = true;
    } else {
      common_vendor.index.__f__("log", "at common/utils.js:178", "❌ baby-manager: 失败 -", result.result.message);
      results.issues.push("baby-manager认证失败");
    }
  } catch (error) {
    common_vendor.index.__f__("log", "at common/utils.js:182", "❌ baby-manager调用失败:", error.message);
    results.issues.push("baby-manager调用异常: " + error.message);
  }
  common_vendor.index.__f__("log", "at common/utils.js:187", "2. 🧪 验证growth-manager状态...");
  try {
    const token = common_vendor.index.getStorageSync("uni_id_token");
    const result = await common_vendor.tr.callFunction({
      name: "growth-manager",
      data: { action: "getRecordTypes", data: {}, uniIdToken: token }
    });
    if (result.result.success) {
      common_vendor.index.__f__("log", "at common/utils.js:196", "✅ growth-manager: 修复成功！");
      results.growthManager = true;
    } else if (result.result.code === 401) {
      common_vendor.index.__f__("log", "at common/utils.js:199", "❌ growth-manager: 认证失败，检查依赖安装");
      results.issues.push("growth-manager的jsonwebtoken依赖未安装");
      results.solutions.push("在HBuilderX中右键growth-manager文件夹 → 管理公共模块依赖 → 重新安装依赖");
    }
  } catch (error) {
    common_vendor.index.__f__("log", "at common/utils.js:204", "❌ growth-manager调用失败:", error.message);
    results.issues.push("growth-manager调用异常: " + error.message);
  }
  common_vendor.index.__f__("log", "at common/utils.js:209", "3. 🧪 验证dairy云对象状态...");
  try {
    const dairy = common_vendor.tr.importObject("dairy");
    const result = await dairy.getDiaries({
      baby_id: "test",
      page: 1,
      limit: 1
    });
    if (result.success || result.code === 400) {
      common_vendor.index.__f__("log", "at common/utils.js:219", "✅ dairy云对象: 修复成功！");
      results.dairy = true;
    } else if (result.code === 401) {
      common_vendor.index.__f__("log", "at common/utils.js:222", "❌ dairy云对象: 认证失败");
      results.issues.push("dairy云对象在本地调试环境认证失败");
      results.solutions.push("需要修复dairy云对象的本地调试环境认证逻辑");
    }
  } catch (error) {
    common_vendor.index.__f__("log", "at common/utils.js:227", "❌ dairy云对象调用失败:", error.message);
    if (error.message.includes("用户未登录")) {
      results.issues.push("dairy云对象认证逻辑有问题");
      results.solutions.push("修复dairy云对象的getClientInfo认证逻辑");
    }
  }
  common_vendor.index.__f__("log", "at common/utils.js:235", "=".repeat(60));
  common_vendor.index.__f__("log", "at common/utils.js:236", "📊 综合验证结果:");
  common_vendor.index.__f__("log", "at common/utils.js:237", `👶 baby-manager: ${results.babyManager ? "✅ 正常" : "❌ 异常"}`);
  common_vendor.index.__f__("log", "at common/utils.js:238", `📊 growth-manager: ${results.growthManager ? "✅ 正常" : "❌ 异常"}`);
  common_vendor.index.__f__("log", "at common/utils.js:239", `☁️ dairy云对象: ${results.dairy ? "✅ 正常" : "❌ 异常"}`);
  results.overallSuccess = results.babyManager && results.growthManager && results.dairy;
  if (results.issues.length > 0) {
    common_vendor.index.__f__("log", "at common/utils.js:244", "\n🚨 发现的问题:");
    results.issues.forEach((issue, index) => {
      common_vendor.index.__f__("log", "at common/utils.js:246", `   ${index + 1}. ${issue}`);
    });
  }
  if (results.solutions.length > 0) {
    common_vendor.index.__f__("log", "at common/utils.js:251", "\n💡 修复建议:");
    results.solutions.forEach((solution, index) => {
      common_vendor.index.__f__("log", "at common/utils.js:253", `   ${index + 1}. ${solution}`);
    });
  }
  if (results.overallSuccess) {
    common_vendor.index.__f__("log", "at common/utils.js:258", "\n🎉 恭喜！所有认证问题已修复完成！");
  } else {
    common_vendor.index.__f__("log", "at common/utils.js:260", "\n⚠️ 仍有问题需要处理，请按照上述建议进行修复");
  }
  return results;
}
if (typeof window !== "undefined") {
  window.runCompleteAuthenticationFix = runCompleteAuthenticationFix;
}
exports.checkLoginStatus = checkLoginStatus;
exports.getCurrentBabyId = getCurrentBabyId;
exports.showLoginPrompt = showLoginPrompt;
//# sourceMappingURL=../../.sourcemap/mp-weixin/common/utils.js.map
