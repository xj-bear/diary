"use strict";
const common_vendor = require("../../../common/vendor.js");
const _sfc_main = {
  name: "QuoteInput",
  data() {
    return {
      content: "",
      images: []
    };
  },
  methods: {
    onBlur() {
    },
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
          common_vendor.index.__f__("error", "at pages/diary/components/quote-input.vue:77", "选择图片失败:", err);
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
    saveQuote() {
      if (!this.content.trim()) {
        common_vendor.index.showToast({
          title: "请输入语录内容",
          icon: "none"
        });
        return;
      }
      const quote = {
        content: this.content.trim(),
        image_urls: [...this.images]
      };
      this.$emit("add", quote);
      this.content = "";
      this.images = [];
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
    a: common_vendor.o((...args) => $options.onBlur && $options.onBlur(...args)),
    b: $data.content,
    c: common_vendor.o(($event) => $data.content = $event.detail.value),
    d: common_vendor.t($data.content.length),
    e: common_vendor.f($data.images, (image, index, i0) => {
      return {
        a: image,
        b: "52fbfa5d-0-" + i0,
        c: common_vendor.o(($event) => $options.removeImage(index), index),
        d: index
      };
    }),
    f: common_vendor.p({
      type: "clear",
      size: "16",
      color: "#fff"
    }),
    g: $data.images.length < 9
  }, $data.images.length < 9 ? {
    h: common_vendor.p({
      type: "camera",
      size: "32",
      color: "#999"
    }),
    i: common_vendor.o((...args) => $options.selectImages && $options.selectImages(...args))
  } : {}, {
    j: !$data.content.trim() && $data.images.length === 0,
    k: common_vendor.o((...args) => $options.saveQuote && $options.saveQuote(...args))
  });
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-52fbfa5d"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/diary/components/quote-input.js.map
