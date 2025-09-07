"use strict";
const common_vendor = require("../vendor.js");
const uni_modules_uniIdPages_common_store = require("../../uni_modules/uni-id-pages/common/store.js");
const authMixin = {
  data() {
    return {
      // 认证状态标记
      authCheckInProgress: false
    };
  },
  computed: {
    // 基于 uni-id-pages 的登录状态
    isLoggedIn() {
      return uni_modules_uniIdPages_common_store.store.hasLogin && this.getUserInfo() && Object.keys(this.getUserInfo()).length > 0;
    },
    // 获取用户信息
    userInfo() {
      return this.getUserInfo();
    }
  },
  onLoad() {
    this.checkAuthenticationRequired();
  },
  onShow() {
    this.recheckAuthentication();
  },
  methods: {
    /**
     * 获取用户信息（基于 uni-id-pages）
     */
    getUserInfo() {
      return uni_modules_uniIdPages_common_store.store.userInfo || {};
    },
    /**
     * 检查用户是否已认证
     */
    isUserAuthenticated() {
      const userInfo = this.getUserInfo();
      const hasLogin = uni_modules_uniIdPages_common_store.store.hasLogin;
      const tokenValid = this.isTokenValid();
      common_vendor.index.__f__("log", "at common/mixins/uni-auth-mixin.js:64", "🔍 认证状态检查:", {
        hasLogin,
        hasUserInfo: Object.keys(userInfo).length > 0,
        tokenValid
      });
      return hasLogin && Object.keys(userInfo).length > 0 && tokenValid;
    },
    /**
     * 检查 token 是否有效
     */
    isTokenValid() {
      try {
        const currentUserInfo = common_vendor.tr.getCurrentUserInfo();
        const tokenExpired = currentUserInfo.tokenExpired;
        const now = Date.now();
        return tokenExpired && tokenExpired > now;
      } catch (error) {
        common_vendor.index.__f__("log", "at common/mixins/uni-auth-mixin.js:84", "⚠️ Token检查失败:", error);
        return false;
      }
    },
    /**
     * 页面加载时的认证检查
     */
    async checkAuthenticationRequired() {
      if (this.authCheckInProgress)
        return;
      this.authCheckInProgress = true;
      common_vendor.index.__f__("log", "at common/mixins/uni-auth-mixin.js:96", "📄 页面加载 - 执行认证检查");
      try {
        if (!this.isUserAuthenticated()) {
          common_vendor.index.__f__("log", "at common/mixins/uni-auth-mixin.js:100", "🔐 用户未认证，跳转到登录页面");
          this.redirectToLogin();
        } else {
          common_vendor.index.__f__("log", "at common/mixins/uni-auth-mixin.js:103", "✅ 页面认证检查通过");
          if (typeof this.onAuthSuccess === "function") {
            await this.onAuthSuccess();
          }
        }
      } finally {
        this.authCheckInProgress = false;
      }
    },
    /**
     * 页面显示时重新检查认证
     */
    recheckAuthentication() {
      if (this.authCheckInProgress) {
        common_vendor.index.__f__("log", "at common/mixins/uni-auth-mixin.js:119", "⏳ 认证检查进行中，跳过重复检查");
        return;
      }
      common_vendor.index.__f__("log", "at common/mixins/uni-auth-mixin.js:123", "👁️ 页面显示 - 重新检查认证状态");
      if (!this.isUserAuthenticated()) {
        common_vendor.index.__f__("log", "at common/mixins/uni-auth-mixin.js:126", "🔐 认证状态失效，重新认证");
        this.checkAuthenticationRequired();
      } else if (typeof this.onAuthSuccess === "function") {
        this.onAuthSuccess();
      }
    },
    /**
     * 确保用户已登录，如果未登录则显示提示并跳转
     * @param {string} message 提示信息
     * @returns {Promise<boolean>} 是否已登录
     */
    async ensureLoggedIn(message = "请先登录后再继续操作") {
      if (this.isUserAuthenticated()) {
        return true;
      }
      common_vendor.index.__f__("log", "at common/mixins/uni-auth-mixin.js:144", "🚫 用户未登录，显示登录提示");
      return new Promise((resolve) => {
        common_vendor.index.showModal({
          title: "未登录",
          content: message,
          success: (res) => {
            if (res.confirm) {
              this.redirectToLogin();
            }
            resolve(false);
          }
        });
      });
    },
    /**
     * 跳转到登录页面
     */
    redirectToLogin() {
      common_vendor.index.__f__("log", "at common/mixins/uni-auth-mixin.js:164", "🔄 跳转到登录页面");
      common_vendor.index.navigateTo({
        url: "/uni_modules/uni-id-pages/pages/login/login-withoutpwd"
      });
    },
    /**
     * 登出功能
     */
    async logout() {
      try {
        common_vendor.index.__f__("log", "at common/mixins/uni-auth-mixin.js:175", "🚪 执行登出");
        const { mutations } = await "../../uni_modules/uni-id-pages/common/store.js";
        await mutations.logout();
      } catch (error) {
        common_vendor.index.__f__("error", "at common/mixins/uni-auth-mixin.js:179", "❌ 登出失败:", error);
        common_vendor.index.removeStorageSync("uni_id_token");
        common_vendor.index.removeStorageSync("uni-id-pages-userInfo");
        this.redirectToLogin();
      }
    },
    /**
     * 监听登录成功事件
     */
    listenLoginSuccess() {
      common_vendor.index.$on("uni-id-pages-login-success", async () => {
        common_vendor.index.__f__("log", "at common/mixins/uni-auth-mixin.js:193", "🎉 接收到登录成功事件");
        await new Promise((resolve) => setTimeout(resolve, 500));
        try {
          const token = common_vendor.index.getStorageSync("uni_id_token");
          if (token) {
            common_vendor.index.setStorageSync("unicloud_token", token);
            const tokenExpired = common_vendor.index.getStorageSync("uni_id_token_expired");
            if (tokenExpired) {
              common_vendor.index.setStorageSync("unicloud_token_expired", tokenExpired);
            }
            common_vendor.index.__f__("log", "at common/mixins/uni-auth-mixin.js:207", "✅ 登录成功后token同步完成");
          }
        } catch (error) {
          common_vendor.index.__f__("log", "at common/mixins/uni-auth-mixin.js:210", "⚠️ Token同步失败:", error);
        }
        this.checkAuthenticationRequired();
      });
    },
    /**
     * 监听登出事件  
     */
    listenLogout() {
      common_vendor.index.$on("uni-id-pages-logout", () => {
        common_vendor.index.__f__("log", "at common/mixins/uni-auth-mixin.js:223", "👋 接收到登出事件");
        if (typeof this.onLogout === "function") {
          this.onLogout();
        }
      });
    }
  },
  created() {
    this.listenLoginSuccess();
    this.listenLogout();
  },
  destroyed() {
    common_vendor.index.$off("uni-id-pages-login-success");
    common_vendor.index.$off("uni-id-pages-logout");
  }
};
exports.authMixin = authMixin;
//# sourceMappingURL=../../../.sourcemap/mp-weixin/common/mixins/uni-auth-mixin.js.map
