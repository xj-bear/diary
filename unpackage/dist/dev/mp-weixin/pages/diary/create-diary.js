"use strict";
const common_vendor = require("../../common/vendor.js");
const apis_diary = require("../../apis/diary.js");
const common_utils = require("../../common/utils.js");
const common_mixins_uniAuthMixin = require("../../common/mixins/uni-auth-mixin.js");
const _sfc_main = {
  name: "CreateDiary",
  mixins: [common_mixins_uniAuthMixin.authMixin],
  data() {
    return {
      content: "",
      images: [],
      saving: false
    };
  },
  computed: {
    canSave() {
      return this.content.trim().length > 0 || this.images.length > 0;
    }
  },
  methods: {
    selectImages() {
      const remainCount = 9 - this.images.length;
      common_vendor.index.chooseImage({
        count: remainCount,
        sizeType: ["compressed"],
        sourceType: ["album", "camera"],
        success: (res) => {
          this.images.push(...res.tempFilePaths);
        },
        fail: (err) => {
          common_vendor.index.__f__("error", "at pages/diary/create-diary.vue:94", "选择图片失败:", err);
          common_vendor.index.showToast({
            title: "选择图片失败",
            icon: "none"
          });
        }
      });
    },
    removeImage(index) {
      this.images.splice(index, 1);
    },
    cancel() {
      if (this.content.trim() || this.images.length > 0) {
        common_vendor.index.showModal({
          title: "确认取消",
          content: "是否放弃当前编辑的内容？",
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
    async saveDiary() {
      if (!this.canSave) {
        common_vendor.index.showToast({
          title: "请输入日记内容或添加图片",
          icon: "none"
        });
        return;
      }
      if (this.saving)
        return;
      this.saving = true;
      common_vendor.index.showLoading({ title: "保存中..." });
      try {
        const isAuthenticated = await this.ensureLoggedIn("请先登录后再创建日记");
        if (!isAuthenticated) {
          common_vendor.index.hideLoading();
          return;
        }
        const babyId = await common_utils.getCurrentBabyId();
        const params = {
          baby_id: babyId,
          content: this.content.trim(),
          image_urls: this.images
        };
        const result = await apis_diary.diaryAPI.createDiary(params);
        common_vendor.index.hideLoading();
        if (result.success) {
          common_vendor.index.showToast({
            title: "保存成功",
            icon: "success"
          });
          setTimeout(() => {
            common_vendor.index.navigateBack();
          }, 1500);
        }
      } catch (error) {
        common_vendor.index.hideLoading();
        common_vendor.index.__f__("error", "at pages/diary/create-diary.vue:172", "保存日记失败:", error);
        common_vendor.index.showToast({
          title: error.message || "保存失败，请重试",
          icon: "none"
        });
      } finally {
        this.saving = false;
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
  return common_vendor.e({
    a: $data.content,
    b: common_vendor.o(($event) => $data.content = $event.detail.value),
    c: common_vendor.t($data.content.length),
    d: common_vendor.f($data.images, (image, index, i0) => {
      return {
        a: image,
        b: "ff3d2981-0-" + i0,
        c: common_vendor.o(($event) => $options.removeImage(index), index),
        d: index
      };
    }),
    e: common_vendor.p({
      type: "clear",
      size: "16",
      color: "#fff"
    }),
    f: $data.images.length < 9
  }, $data.images.length < 9 ? {
    g: common_vendor.p({
      type: "camera",
      size: "32",
      color: "#999"
    }),
    h: common_vendor.o((...args) => $options.selectImages && $options.selectImages(...args))
  } : {}, {
    i: common_vendor.o((...args) => $options.cancel && $options.cancel(...args)),
    j: common_vendor.t($data.saving ? "保存中..." : "保存"),
    k: !$options.canSave || $data.saving,
    l: common_vendor.o((...args) => $options.saveDiary && $options.saveDiary(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-ff3d2981"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/diary/create-diary.js.map
