"use strict";
const common_vendor = require("../../common/vendor.js");
const apis_baby = require("../../apis/baby.js");
const common_mixins_uniAuthMixin = require("../../common/mixins/uni-auth-mixin.js");
const _sfc_main = {
  name: "ProfilePage",
  mixins: [common_mixins_uniAuthMixin.authMixin],
  data() {
    return {
      babyInfo: {}
    };
  },
  onLoad() {
  },
  onShow() {
    if (this.isUserAuthenticated()) {
      this.loadBabyData();
    }
  },
  methods: {
    // 认证成功回调
    async onAuthSuccess() {
      common_vendor.index.__f__("log", "at pages/profile/profile.vue:143", "✅ 个人资料页面认证成功，加载数据");
      await this.loadBabyData();
    },
    // 加载宝贝信息
    async loadBabyData() {
      try {
        if (!this.isUserAuthenticated()) {
          common_vendor.index.__f__("log", "at pages/profile/profile.vue:151", "⚠️ 用户未认证，跳过加载数据");
          return;
        }
        const result = await apis_baby.babyAPI.getBabies();
        if (result.success && result.data.list && result.data.list.length > 0) {
          this.babyInfo = result.data.list[0];
          common_vendor.index.setStorageSync("current_baby_id", this.babyInfo._id);
        } else {
          this.babyInfo = {};
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/profile/profile.vue:166", "加载宝贝信息失败:", error);
        if (!error.message || !error.message.includes("用户未登录")) {
          common_vendor.index.showToast({
            title: "加载宝贝信息失败",
            icon: "none"
          });
        }
      }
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
    getDefaultAvatar() {
      return this.babyInfo.gender === "male" ? "/static/images/boy.svg" : "/static/images/girl.svg";
    },
    inviteFamily() {
      common_vendor.index.navigateTo({
        url: "/pages/profile/invite-family"
      });
    },
    manageFamily() {
      common_vendor.index.navigateTo({
        url: "/pages/profile/family-management"
      });
    },
    goToUserInfo() {
      common_vendor.index.navigateTo({
        url: "/uni_modules/uni-id-pages/pages/userinfo/userinfo"
      });
    },
    openSettings() {
      common_vendor.index.navigateTo({
        url: "/pages/profile/settings"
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
      type: "more-filled",
      size: "24",
      color: "#fff"
    }),
    b: $data.babyInfo.avatar || $options.getDefaultAvatar(),
    c: common_vendor.p({
      type: "compose",
      size: "12",
      color: "#fff"
    }),
    d: common_vendor.t($data.babyInfo.nickname || "请设置宝贝昵称"),
    e: common_vendor.t($options.formatAge($data.babyInfo.dob)),
    f: common_vendor.o((...args) => $options.editBabyInfo && $options.editBabyInfo(...args)),
    g: common_vendor.t($data.babyInfo.gender === 1 ? "男" : $data.babyInfo.gender === 2 ? "女" : "未设置"),
    h: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    i: common_vendor.o(($event) => $options.editField("gender")),
    j: common_vendor.t($options.formatBirthDate($data.babyInfo.dob)),
    k: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    l: common_vendor.o(($event) => $options.editField("dob")),
    m: common_vendor.t($options.formatKindergartenDate($data.babyInfo.kindergarten_date)),
    n: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    o: common_vendor.o(($event) => $options.editField("kindergarten_date")),
    p: common_vendor.t($options.formatHobbies($data.babyInfo.hobbies)),
    q: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    r: common_vendor.o(($event) => $options.editField("hobbies")),
    s: common_vendor.p({
      type: "staff",
      size: "22",
      color: "#18b566"
    }),
    t: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    v: common_vendor.o((...args) => $options.inviteFamily && $options.inviteFamily(...args)),
    w: common_vendor.p({
      type: "shield",
      size: "22",
      color: "#2979ff"
    }),
    x: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    y: common_vendor.o((...args) => $options.manageFamily && $options.manageFamily(...args)),
    z: common_vendor.p({
      type: "person",
      size: "22",
      color: "#9a5ee2"
    }),
    A: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    B: common_vendor.o((...args) => $options.goToUserInfo && $options.goToUserInfo(...args)),
    C: common_vendor.p({
      type: "gear",
      size: "22",
      color: "#8799a3"
    }),
    D: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    E: common_vendor.o((...args) => $options.openSettings && $options.openSettings(...args))
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-dd383ca2"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/profile/profile.js.map
