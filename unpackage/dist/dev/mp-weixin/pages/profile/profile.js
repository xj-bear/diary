"use strict";
const common_vendor = require("../../common/vendor.js");
const mock_mockData = require("../../mock/mock-data.js");
const _sfc_main = {
  name: "ProfilePage",
  data() {
    return {
      babyInfo: {}
    };
  },
  onLoad() {
    this.loadMockData();
  },
  onShow() {
    this.loadMockData();
  },
  methods: {
    goHome() {
      common_vendor.index.switchTab({
        url: "/pages/home/home"
      });
    },
    loadMockData() {
      this.babyInfo = { ...mock_mockData.mockBabyInfo };
    },
    editBabyInfo() {
      common_vendor.index.navigateTo({
        url: "/pages/profile/baby-info"
      });
    },
    editField(field) {
      common_vendor.index.navigateTo({
        url: `/pages/profile/baby-info?field=${field}`
      });
    },
    formatAge(dob) {
      if (!dob)
        return "请设置出生日期";
      const birthDate = new Date(dob);
      const now = /* @__PURE__ */ new Date();
      let years = now.getFullYear() - birthDate.getFullYear();
      let months = now.getMonth() - birthDate.getMonth();
      if (months < 0) {
        years -= 1;
        months += 12;
      }
      if (years > 0) {
        return `${years}岁${months > 0 ? months + "个月" : ""}`;
      } else {
        return `${months}个月`;
      }
    },
    formatBirthDate(dob) {
      if (!dob)
        return "未设置";
      const date = new Date(dob);
      return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
    },
    formatKindergartenDate(date) {
      if (!date)
        return "未设置";
      const d = new Date(date);
      return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
    },
    formatHobbies(hobbies) {
      if (!hobbies || hobbies.length === 0)
        return "未设置";
      return hobbies.join("、");
    },
    inviteFamily() {
      common_vendor.index.showToast({
        title: "邀请家人功能开发中",
        icon: "none"
      });
    },
    manageFamily() {
      common_vendor.index.showToast({
        title: "关联管理功能开发中",
        icon: "none"
      });
    },
    goToUserInfo() {
      common_vendor.index.navigateTo({
        url: "/uni_modules/uni-id-pages/pages/userinfo/userinfo"
      });
    },
    openSettings() {
      common_vendor.index.showToast({
        title: "设置功能开发中",
        icon: "none"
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
    a: common_vendor.p({
      type: "home",
      size: "24",
      color: "#fff"
    }),
    b: common_vendor.o((...args) => $options.goHome && $options.goHome(...args)),
    c: !$data.babyInfo.avatar
  }, !$data.babyInfo.avatar ? {} : {
    d: $data.babyInfo.avatar
  }, {
    e: common_vendor.t($data.babyInfo.nickname || "请设置宝贝昵称"),
    f: common_vendor.t($options.formatAge($data.babyInfo.dob)),
    g: common_vendor.p({
      type: "compose",
      size: "20",
      color: "#fff"
    }),
    h: common_vendor.o((...args) => $options.editBabyInfo && $options.editBabyInfo(...args)),
    i: common_vendor.t($data.babyInfo.gender === "male" ? "男" : $data.babyInfo.gender === "female" ? "女" : "未设置"),
    j: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    k: common_vendor.o(($event) => $options.editField("gender")),
    l: common_vendor.t($options.formatBirthDate($data.babyInfo.dob)),
    m: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    n: common_vendor.o(($event) => $options.editField("dob")),
    o: common_vendor.t($options.formatKindergartenDate($data.babyInfo.kindergarten_date)),
    p: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    q: common_vendor.o(($event) => $options.editField("kindergarten_date")),
    r: common_vendor.t($options.formatHobbies($data.babyInfo.hobbies)),
    s: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    t: common_vendor.o(($event) => $options.editField("hobbies")),
    v: common_vendor.p({
      type: "person-add",
      size: "24",
      color: "#3cc51f"
    }),
    w: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    x: common_vendor.o((...args) => $options.inviteFamily && $options.inviteFamily(...args)),
    y: common_vendor.p({
      type: "contact",
      size: "24",
      color: "#3cc51f"
    }),
    z: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    A: common_vendor.o((...args) => $options.manageFamily && $options.manageFamily(...args)),
    B: common_vendor.p({
      type: "person",
      size: "24",
      color: "#3cc51f"
    }),
    C: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    D: common_vendor.o((...args) => $options.goToUserInfo && $options.goToUserInfo(...args)),
    E: common_vendor.p({
      type: "gear",
      size: "24",
      color: "#3cc51f"
    }),
    F: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    G: common_vendor.o((...args) => $options.openSettings && $options.openSettings(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-dd383ca2"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/profile/profile.js.map
