"use strict";
const common_vendor = require("../../common/vendor.js");
const mock_mockData = require("../../mock/mock-data.js");
const common_assets = require("../../common/assets.js");
const _sfc_main = {
  data() {
    return {
      familyMembers: []
    };
  },
  onLoad() {
    this.loadFamilyMembers();
  },
  methods: {
    loadFamilyMembers() {
      this.familyMembers = mock_mockData.mockFamilyMembers;
    },
    inviteMember() {
      common_vendor.index.navigateTo({
        url: "/pages/profile/invite-family"
      });
    },
    showMemberMenu(member) {
      common_vendor.index.showActionSheet({
        itemList: ["设为管理员", "移出家庭"],
        success: (res) => {
          if (res.tapIndex === 0) {
            this.setAdmin(member);
          } else if (res.tapIndex === 1) {
            this.removeMember(member);
          }
        }
      });
    },
    setAdmin(member) {
      common_vendor.index.showToast({
        title: `已将 ${member.nickname} 设为管理员`,
        icon: "none"
      });
    },
    removeMember(member) {
      common_vendor.index.showModal({
        title: "确认移出",
        content: `确定要将 ${member.nickname} 移出家庭吗？`,
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.showToast({
              title: `${member.nickname} 已被移出`,
              icon: "none"
            });
            this.familyMembers = this.familyMembers.filter((m) => m.id !== member.id);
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
  return common_vendor.e({
    a: $data.familyMembers.length === 0
  }, $data.familyMembers.length === 0 ? {
    b: common_assets._imports_0
  } : {
    c: common_vendor.f($data.familyMembers, (member, k0, i0) => {
      return {
        a: member.avatar,
        b: common_vendor.t(member.nickname),
        c: common_vendor.t(member.relationship),
        d: common_vendor.t(member.role === "admin" ? "管理员" : "成员"),
        e: member.role === "admin" ? 1 : "",
        f: "ad1f9b40-0-" + i0,
        g: common_vendor.o(($event) => $options.showMemberMenu(member), member.id),
        h: member.id
      };
    }),
    d: common_vendor.p({
      type: "more-filled",
      size: "24",
      color: "#999"
    })
  }, {
    e: common_vendor.p({
      type: "personadd",
      size: "20",
      color: "#fff"
    }),
    f: common_vendor.o((...args) => $options.inviteMember && $options.inviteMember(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-ad1f9b40"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/profile/family-management.js.map
