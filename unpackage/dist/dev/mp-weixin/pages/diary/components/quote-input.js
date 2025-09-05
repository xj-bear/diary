"use strict";
const common_vendor = require("../../../common/vendor.js");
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
      images: []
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
    onSubmit() {
      if (!this.content.trim()) {
        common_vendor.index.showToast({ title: "请输入语录内容", icon: "none" });
        return;
      }
      if (this.editing) {
        this.$emit("update", {
          _id: this.editingId,
          content: this.content.trim(),
          image_urls: [...this.images]
        });
      } else {
        this.$emit("add", {
          content: this.content.trim(),
          image_urls: [...this.images]
        });
      }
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
    h: common_vendor.t($props.editing ? "更新" : "保存"),
    i: !$data.content.trim(),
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
