"use strict";
const common_vendor = require("../../../common/vendor.js");
const common_assets = require("../../../common/assets.js");
const _sfc_main = {
  name: "QuoteList",
  props: {
    quotes: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      rightOptions: [
        {
          text: "修改",
          style: {
            backgroundColor: "#007aff",
            color: "#fff"
          }
        },
        {
          text: "删除",
          style: {
            backgroundColor: "#dd524d",
            color: "#fff"
          }
        }
      ]
    };
  },
  methods: {
    onSwipeClick(e, quote, index) {
      const { index: optionIndex } = e;
      if (optionIndex === 0) {
        this.$emit("edit", quote);
      } else if (optionIndex === 1) {
        this.$emit("delete", quote);
      }
    },
    previewImage(url) {
      common_vendor.index.previewImage({
        current: url,
        urls: [url]
      });
    },
    formatDate(dateStr) {
      const date = new Date(dateStr);
      const now = /* @__PURE__ */ new Date();
      if (date.toDateString() === now.toDateString()) {
        return "今天";
      }
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      if (date.toDateString() === yesterday.toDateString()) {
        return "昨天";
      }
      return `${date.getMonth() + 1}月${date.getDate()}日`;
    },
    formatTime(dateStr) {
      const date = new Date(dateStr);
      return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
    }
  }
};
if (!Array) {
  const _component_uni_swipe_action_item = common_vendor.resolveComponent("uni-swipe-action-item");
  const _component_uni_swipe_action = common_vendor.resolveComponent("uni-swipe-action");
  (_component_uni_swipe_action_item + _component_uni_swipe_action)();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $props.quotes.length === 0
  }, $props.quotes.length === 0 ? {
    b: common_assets._imports_0$3
  } : {
    c: common_vendor.f($props.quotes, (quote, index, i0) => {
      return common_vendor.e({
        a: common_vendor.t($options.formatDate(quote.create_date)),
        b: common_vendor.t($options.formatTime(quote.create_date)),
        c: common_vendor.t(quote.content),
        d: quote.image_url
      }, quote.image_url ? {
        e: quote.image_url,
        f: common_vendor.o(($event) => $options.previewImage(quote.image_url), quote._id)
      } : {}, {
        g: quote._id,
        h: common_vendor.o(($event) => $options.onSwipeClick($event, quote, index), quote._id),
        i: "753fde3f-1-" + i0 + ",753fde3f-0"
      });
    }),
    d: common_vendor.p({
      ["right-options"]: $data.rightOptions
    })
  });
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-753fde3f"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/diary/components/quote-list.js.map
