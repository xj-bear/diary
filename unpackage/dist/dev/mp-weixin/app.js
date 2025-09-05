"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const common_vendor = require("./common/vendor.js");
const uni_modules_uniIdPages_init = require("./uni_modules/uni-id-pages/init.js");
if (!Math) {
  "./pages/home/home.js";
  "./pages/diary/diary.js";
  "./pages/growth/growth.js";
  "./pages/ai-report/ai-report.js";
  "./pages/profile/profile.js";
  "./pages/diary/create-diary.js";
  "./pages/diary/edit-diary.js";
  "./pages/profile/baby-info.js";
  "./pages/profile/invite-family.js";
  "./pages/profile/family-management.js";
  "./pages/profile/settings.js";
  "./pages/common/about.js";
  "./pages/ai-report/report-detail.js";
  "./pages/index/index.js";
  "./uni_modules/uni-id-pages/pages/userinfo/deactivate/deactivate.js";
  "./uni_modules/uni-id-pages/pages/userinfo/userinfo.js";
  "./uni_modules/uni-id-pages/pages/userinfo/bind-mobile/bind-mobile.js";
  "./uni_modules/uni-id-pages/pages/login/login-withoutpwd.js";
  "./uni_modules/uni-id-pages/pages/login/login-withpwd.js";
  "./uni_modules/uni-id-pages/pages/login/login-smscode.js";
  "./uni_modules/uni-id-pages/pages/register/register.js";
  "./uni_modules/uni-id-pages/pages/register/register-by-email.js";
  "./uni_modules/uni-id-pages/pages/retrieve/retrieve.js";
  "./uni_modules/uni-id-pages/pages/retrieve/retrieve-by-email.js";
  "./uni_modules/uni-id-pages/pages/common/webview/webview.js";
  "./uni_modules/uni-id-pages/pages/userinfo/change_pwd/change_pwd.js";
  "./uni_modules/uni-id-pages/pages/userinfo/set-pwd/set-pwd.js";
  "./uni_modules/uni-id-pages/pages/userinfo/realname-verify/realname-verify.js";
}
const _sfc_main = {
  onLaunch: async function() {
    common_vendor.index.__f__("log", "at App.vue:5", "App Launch");
    await uni_modules_uniIdPages_init.uniIdPageInit();
    try {
      const { loadAppConfig } = await "./apis/config.js";
      const remoteConfig = await loadAppConfig();
      const { CONFIG } = await "./common/config.js";
      Object.assign(CONFIG, remoteConfig);
      common_vendor.index.__f__("log", "at App.vue:12", "App Config Loaded", CONFIG);
    } catch (e) {
      common_vendor.index.__f__("warn", "at App.vue:14", "Load remote config failed, use local fallback");
    }
  },
  onShow: function() {
    common_vendor.index.__f__("log", "at App.vue:18", "App Show");
  },
  onHide: function() {
    common_vendor.index.__f__("log", "at App.vue:21", "App Hide");
  }
};
function createApp() {
  const app = common_vendor.createSSRApp(_sfc_main);
  return {
    app
  };
}
createApp().app.mount("#app");
exports.createApp = createApp;
//# sourceMappingURL=../.sourcemap/mp-weixin/app.js.map
