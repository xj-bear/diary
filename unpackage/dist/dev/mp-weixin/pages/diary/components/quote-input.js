"use strict";
const common_vendor = require("../../../common/vendor.js");
const _sfc_main = {
  name: "QuoteInput",
  data() {
    return {
      content: "",
      imageUrl: ""
    };
  },
  methods: {
    onBlur() {
    },
    selectImage() {
      common_vendor.index.chooseImage({
        count: 1,
        sizeType: ["compressed"],
        sourceType: ["album", "camera"],
        success: (res) => {
          this.imageUrl = res.tempFilePaths[0];
        },
        fail: (err) => {
          common_vendor.index.__f__("error", "at pages/diary/components/quote-input.vue:65", "选择图片失败:", err);
          common_vendor.index.showToast({
            title: "选择图片失败",
            icon: "none"
          });
        }
      });
    },
    removeImage() {
      this.imageUrl = "";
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
        image_url: this.imageUrl
      };
      this.$emit("add", quote);
      this.content = "";
      this.imageUrl = "";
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
    d: $data.imageUrl
  }, $data.imageUrl ? {
    e: $data.imageUrl,
    f: common_vendor.p({
      type: "clear",
      size: "16",
      color: "#fff"
    }),
    g: common_vendor.o((...args) => $options.removeImage && $options.removeImage(...args))
  } : {
    h: common_vendor.p({
      type: "image",
      size: "20",
      color: "#3cc51f"
    }),
    i: common_vendor.o((...args) => $options.selectImage && $options.selectImage(...args))
  }, {
    j: !$data.content.trim(),
    k: common_vendor.o((...args) => $options.saveQuote && $options.saveQuote(...args)),
    l: common_vendor.t($data.content.length)
  });
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-52fbfa5d"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/diary/components/quote-input.js.map
