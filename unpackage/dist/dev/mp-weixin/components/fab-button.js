"use strict";
const common_vendor = require("../common/vendor.js");
const _sfc_main = {
  name: "FabButton",
  props: {
    icon: {
      type: String,
      default: "plus"
    },
    iconSize: {
      type: [String, Number],
      default: 24
    },
    iconColor: {
      type: String,
      default: "#fff"
    },
    visible: {
      type: Boolean,
      default: true
    },
    backgroundColor: {
      type: String,
      default: "#3cc51f"
    }
  },
  methods: {
    handleClick() {
      this.$emit("click");
    }
  }
};
if (!Array) {
  const _easycom_uni_icons2 = common_vendor.resolveComponent("uni-icons");
  _easycom_uni_icons2();
}
const _easycom_uni_icons = () => "../uni_modules/uni-icons/components/uni-icons/uni-icons.js";
if (!Math) {
  _easycom_uni_icons();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.p({
      type: $props.icon,
      size: $props.iconSize,
      color: $props.iconColor
    }),
    b: $props.visible ? 1 : "",
    c: common_vendor.o((...args) => $options.handleClick && $options.handleClick(...args))
  };
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-c41381d4"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../.sourcemap/mp-weixin/components/fab-button.js.map
