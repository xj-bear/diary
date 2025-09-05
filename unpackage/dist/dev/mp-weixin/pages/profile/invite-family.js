"use strict";
const mock_mockData = require("../../mock/mock-data.js");
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  data() {
    return {
      babyInfo: {}
    };
  },
  onLoad() {
    this.babyInfo = { ...mock_mockData.mockBabyInfo };
  },
  onShareAppMessage() {
    const shareTitle = `${this.babyInfo.nickname}的家人邀请您一同记录宝贝的成长`;
    const sharePath = `/pages/home/home?invite_baby_id=${this.babyInfo.id || "mock_baby_id"}`;
    const shareImageUrl = this.babyInfo.avatar || "/static/images/default-avatar.png";
    return {
      title: shareTitle,
      path: sharePath,
      imageUrl: shareImageUrl
    };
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
      type: "staff-filled",
      size: "80",
      color: "#6f42c1"
    })
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-623b8eb4"]]);
_sfc_main.__runtimeHooks = 2;
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/profile/invite-family.js.map
