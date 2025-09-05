"use strict";
const common_vendor = require("../../common/vendor.js");
const mock_mockData = require("../../mock/mock-data.js");
const _sfc_main = {
  name: "BabyInfo",
  data() {
    return {
      formData: {
        nickname: "",
        gender: "",
        dob: "",
        kindergarten_date: "",
        hobbies: [],
        avatar: ""
      },
      originalData: {},
      newHobby: "",
      genderOptions: ["男", "女"],
      genderValues: ["male", "female"],
      today: ""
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
    this.loadData();
    if (options.field) {
      common_vendor.index.__f__("log", "at pages/profile/baby-info.vue:159", "编辑字段:", options.field);
    }
  },
  methods: {
    initToday() {
      const today = /* @__PURE__ */ new Date();
      this.today = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    },
    loadData() {
      this.formData = { ...mock_mockData.mockBabyInfo };
      this.originalData = { ...mock_mockData.mockBabyInfo };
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
          common_vendor.index.__f__("error", "at pages/profile/baby-info.vue:183", "选择头像失败:", err);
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
    saveInfo() {
      if (!this.canSave) {
        common_vendor.index.showToast({
          title: "请输入宝贝昵称",
          icon: "none"
        });
        return;
      }
      common_vendor.index.__f__("log", "at pages/profile/baby-info.vue:265", "保存宝贝信息:", this.formData);
      common_vendor.index.showToast({
        title: "保存成功",
        icon: "success",
        success: () => {
          setTimeout(() => {
            common_vendor.index.navigateBack();
          }, 1500);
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
