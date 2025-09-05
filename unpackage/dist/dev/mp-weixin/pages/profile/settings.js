"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  methods: {
    navigateTo(url) {
      common_vendor.index.navigateTo({ url });
    },
    showToast(title) {
      common_vendor.index.showToast({
        title,
        icon: "none"
      });
    },
    logout() {
      common_vendor.index.showModal({
        title: "确认退出",
        content: "您确定要退出登录吗？",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.__f__("log", "at pages/profile/settings.vue:52", "用户确认退出");
            common_vendor.index.showToast({
              title: "已退出登录",
              icon: "success"
            });
            setTimeout(() => {
              common_vendor.index.reLaunch({
                url: "/pages/home/home"
              });
            }, 1500);
          }
        }
      });
    }
  }
};
if (!Array) {
  const _easycom_uni_icons2 = common_vendor.resolveComponent("uni-icons");
  _easycom_uni_icons2();
}
const _easycom_uni_icons = () => "../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";
if (!Math) {
  _easycom_uni_icons();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    b: common_vendor.o(($event) => $options.navigateTo("/uni_modules/uni-id-pages/pages/userinfo/userinfo")),
    c: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    d: common_vendor.o(($event) => $options.navigateTo("/uni_modules/uni-id-pages/pages/userinfo/change_pwd/change_pwd")),
    e: common_vendor.o(($event) => $options.showToast("当前已是最新版本")),
    f: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    g: common_vendor.o(($event) => $options.navigateTo("/pages/common/about")),
    h: common_vendor.o((...args) => $options.logout && $options.logout(...args))
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-eeefe5cd"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/profile/settings.js.map
