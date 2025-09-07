"use strict";
const common_vendor = require("../../common/vendor.js");
const apis_baby = require("../../apis/baby.js");
require("../../common/utils.js");
const common_mixins_uniAuthMixin = require("../../common/mixins/uni-auth-mixin.js");
const _sfc_main = {
  name: "BabyInfo",
  mixins: [common_mixins_uniAuthMixin.authMixin],
  data() {
    return {
      formData: {
        nickname: "",
        gender: 0,
        // 0-未知 1-男 2-女
        dob: "",
        kindergarten_date: "",
        hobbies: [],
        avatar: ""
      },
      originalData: {},
      newHobby: "",
      genderOptions: ["未设置", "男", "女"],
      genderValues: [0, 1, 2],
      today: "",
      loading: false,
      babyId: null
    };
  },
  computed: {
    genderIndex() {
      return this.genderValues.indexOf(this.formData.gender);
    },
    canSave() {
      return this.formData.nickname.trim().length > 0;
    }
  },
  onLoad(options) {
    this.initToday();
    this.loadBabyData();
    if (options.field) {
      common_vendor.index.__f__("log", "at pages/profile/baby-info.vue:164", "编辑字段:", options.field);
    }
  },
  methods: {
    initToday() {
      const today = /* @__PURE__ */ new Date();
      this.today = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    },
    loadData() {
    },
    changeAvatar() {
      common_vendor.index.chooseImage({
        count: 1,
        sizeType: ["compressed"],
        sourceType: ["album", "camera"],
        success: (res) => {
          this.formData.avatar = res.tempFilePaths[0];
        },
        fail: (err) => {
          common_vendor.index.__f__("error", "at pages/profile/baby-info.vue:188", "选择头像失败:", err);
          common_vendor.index.showToast({
            title: "选择头像失败",
            icon: "none"
          });
        }
      });
    },
    onGenderChange(e) {
      const index = e.detail.value;
      this.formData.gender = this.genderValues[index];
    },
    onDobChange(e) {
      this.formData.dob = e.detail.value;
    },
    onKindergartenDateChange(e) {
      this.formData.kindergarten_date = e.detail.value;
    },
    addHobby() {
      const hobby = this.newHobby.trim();
      if (hobby && !this.formData.hobbies.includes(hobby)) {
        this.formData.hobbies.push(hobby);
        this.newHobby = "";
      } else if (this.formData.hobbies.includes(hobby)) {
        common_vendor.index.showToast({
          title: "该兴趣爱好已存在",
          icon: "none"
        });
      }
    },
    removeHobby(index) {
      this.formData.hobbies.splice(index, 1);
    },
    formatBirthDate(dob) {
      if (!dob)
        return "";
      const date = new Date(dob);
      return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
    },
    formatKindergartenDate(date) {
      if (!date)
        return "";
      const d = new Date(date);
      return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
    },
    getDefaultAvatar() {
      return this.formData.gender === "male" ? "/static/images/boy.svg" : "/static/images/girl.svg";
    },
    cancel() {
      const hasChanges = JSON.stringify(this.formData) !== JSON.stringify(this.originalData);
      if (hasChanges) {
        common_vendor.index.showModal({
          title: "确认取消",
          content: "是否放弃当前修改的内容？",
          success: (res) => {
            if (res.confirm) {
              common_vendor.index.navigateBack();
            }
          }
        });
      } else {
        common_vendor.index.navigateBack();
      }
    },
    async saveInfo() {
      if (!this.canSave) {
        common_vendor.index.showToast({
          title: "请输入宝贝昵称",
          icon: "none"
        });
        return;
      }
      if (this.loading)
        return;
      this.loading = true;
      common_vendor.index.showLoading({ title: "保存中..." });
      try {
        const isAuthenticated = await this.ensureLoggedIn("请先登录后再保存宝贝信息");
        if (!isAuthenticated) {
          common_vendor.index.hideLoading();
          return;
        }
        const saveData = {
          nickname: this.formData.nickname.trim(),
          gender: this.formData.gender,
          dob: this.formData.dob,
          hobbies: this.formData.hobbies,
          avatar: this.formData.avatar
        };
        let result;
        if (this.babyId) {
          saveData.baby_id = this.babyId;
          result = await apis_baby.babyAPI.updateBaby(saveData);
        } else {
          result = await apis_baby.babyAPI.createBaby(saveData);
          if (result.success) {
            this.babyId = result.data._id;
            common_vendor.index.setStorageSync("current_baby_id", this.babyId);
          }
        }
        common_vendor.index.hideLoading();
        if (result.success) {
          common_vendor.index.showToast({
            title: "保存成功",
            icon: "success"
          });
          this.originalData = JSON.parse(JSON.stringify(this.formData));
          setTimeout(() => {
            common_vendor.index.navigateBack();
          }, 1500);
        }
      } catch (error) {
        common_vendor.index.hideLoading();
        common_vendor.index.__f__("error", "at pages/profile/baby-info.vue:323", "保存宝贝信息失败:", error);
        common_vendor.index.showToast({
          title: error.message || "保存失败，请重试",
          icon: "none"
        });
      } finally {
        this.loading = false;
      }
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
    a: $data.formData.avatar || $options.getDefaultAvatar(),
    b: common_vendor.o((...args) => $options.changeAvatar && $options.changeAvatar(...args)),
    c: $data.formData.nickname,
    d: common_vendor.o(($event) => $data.formData.nickname = $event.detail.value),
    e: common_vendor.t($data.genderOptions[$options.genderIndex] || "请选择性别"),
    f: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    g: $options.genderIndex,
    h: $data.genderOptions,
    i: common_vendor.o((...args) => $options.onGenderChange && $options.onGenderChange(...args)),
    j: common_vendor.t($options.formatBirthDate($data.formData.dob) || "请选择出生日期"),
    k: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    l: $data.formData.dob,
    m: $data.today,
    n: common_vendor.o((...args) => $options.onDobChange && $options.onDobChange(...args)),
    o: common_vendor.t($options.formatKindergartenDate($data.formData.kindergarten_date) || "请选择入园日期"),
    p: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    q: $data.formData.kindergarten_date,
    r: $data.formData.dob,
    s: common_vendor.o((...args) => $options.onKindergartenDateChange && $options.onKindergartenDateChange(...args)),
    t: common_vendor.f($data.formData.hobbies, (hobby, index, i0) => {
      return {
        a: common_vendor.t(hobby),
        b: "00ac5b40-3-" + i0,
        c: common_vendor.o(($event) => $options.removeHobby(index), index),
        d: index
      };
    }),
    v: common_vendor.p({
      type: "clear",
      size: "12",
      color: "#999"
    }),
    w: common_vendor.o((...args) => $options.addHobby && $options.addHobby(...args)),
    x: $data.newHobby,
    y: common_vendor.o(($event) => $data.newHobby = $event.detail.value),
    z: common_vendor.o((...args) => $options.addHobby && $options.addHobby(...args)),
    A: common_vendor.o((...args) => $options.cancel && $options.cancel(...args)),
    B: !$options.canSave,
    C: common_vendor.o((...args) => $options.saveInfo && $options.saveInfo(...args))
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-00ac5b40"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/profile/baby-info.js.map
