"use strict";
const common_vendor = require("../../../common/vendor.js");
const apis_diary = require("../../../apis/diary.js");
const common_utils = require("../../../common/utils.js");
const _sfc_main = {
  name: "QuoteInput",
  props: {
    editing: {
      type: Boolean,
      default: false
    },
    editingId: {
      type: String,
      default: ""
    },
    valueContent: {
      type: String,
      default: ""
    },
    valueImages: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      content: "",
      images: [],
      submitting: false
    };
  },
  watch: {
    editing: {
      immediate: true,
      handler(val) {
        if (val) {
          this.content = this.valueContent || "";
          this.images = [...this.valueImages || []];
        }
      }
    }
  },
  methods: {
    selectImages() {
      const remainCount = 9 - this.images.length;
      if (remainCount <= 0) {
        common_vendor.index.showToast({ title: "最多只能选择9张图片", icon: "none" });
        return;
      }
      common_vendor.index.chooseImage({
        count: remainCount,
        sizeType: ["compressed"],
        sourceType: ["album", "camera"],
        success: (res) => {
          this.images.push(...res.tempFilePaths);
        }
      });
    },
    removeImage(index) {
      this.images.splice(index, 1);
    },
    async onSubmit() {
      if (!this.content.trim()) {
        common_vendor.index.showToast({ title: "请输入语录内容", icon: "none" });
        return;
      }
      if (this.submitting)
        return;
      this.submitting = true;
      common_vendor.index.showLoading({ title: "保存中..." });
      try {
        const isLoggedIn = await common_utils.checkLoginStatus();
        if (!isLoggedIn) {
          common_vendor.index.hideLoading();
          common_utils.showLoginPrompt("请先登录后再添加语录");
          return;
        }
        const babyId = await common_utils.getCurrentBabyId();
        const params = {
          baby_id: babyId,
          content: this.content.trim(),
          image_urls: this.images
        };
        if (this.editing) {
          params.quote_id = this.editingId;
          const result = await apis_diary.quoteAPI.updateQuote(params);
          if (result.success) {
            this.$emit("update", {
              _id: this.editingId,
              content: this.content.trim(),
              image_urls: this.images,
              ...result.data
            });
            common_vendor.index.showToast({ title: "更新成功", icon: "success" });
          }
        } else {
          const result = await apis_diary.quoteAPI.createQuote(params);
          if (result.success) {
            this.$emit("add", {
              _id: result.data._id,
              content: this.content.trim(),
              image_urls: this.images,
              create_date: (/* @__PURE__ */ new Date()).getTime(),
              baby_id: babyId
            });
            common_vendor.index.showToast({ title: "保存成功", icon: "success" });
          }
        }
        this.content = "";
        this.images = [];
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/diary/components/quote-input.vue:171", "保存语录失败:", error);
        common_vendor.index.showToast({
          title: error.message || "保存失败",
          icon: "none"
        });
      } finally {
        common_vendor.index.hideLoading();
        this.submitting = false;
      }
    }
  }
};
if (!Array) {
  const _easycom_uni_icons2 = common_vendor.resolveComponent("uni-icons");
  _easycom_uni_icons2();
}
const _easycom_uni_icons = () => "../../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";
if (!Math) {
  _easycom_uni_icons();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.content,
    b: common_vendor.o(($event) => $data.content = $event.detail.value),
    c: common_vendor.p({
      type: "image",
      size: "24",
      color: "#666"
    }),
    d: $data.images.length > 0
  }, $data.images.length > 0 ? {
    e: common_vendor.t($data.images.length)
  } : {}, {
    f: common_vendor.o((...args) => $options.selectImages && $options.selectImages(...args)),
    g: common_vendor.t($data.content.length),
    h: common_vendor.t($data.submitting ? "保存中..." : $props.editing ? "更新" : "保存"),
    i: !$data.content.trim() || $data.submitting,
    j: common_vendor.o((...args) => $options.onSubmit && $options.onSubmit(...args)),
    k: $data.images.length > 0
  }, $data.images.length > 0 ? {
    l: common_vendor.f($data.images, (image, index, i0) => {
      return {
        a: image,
        b: "52fbfa5d-1-" + i0,
        c: common_vendor.o(($event) => $options.removeImage(index), index),
        d: index
      };
    }),
    m: common_vendor.p({
      type: "closeempty",
      size: "14",
      color: "#fff"
    })
  } : {});
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-52fbfa5d"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/diary/components/quote-input.js.map
