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
  methods: {
    previewImage(current, urls) {
      common_vendor.index.previewImage({
        current,
        urls: urls || [current]
      });
    },
    formatDateTime(dateStr) {
      const date = new Date(dateStr);
      const month = date.getMonth() + 1;
      const day = date.getDate();
      const hours = String(date.getHours()).padStart(2, "0");
      const minutes = String(date.getMinutes()).padStart(2, "0");
      return `${month}月${day}日 ${hours}:${minutes}`;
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
    a: $props.quotes.length === 0
  }, $props.quotes.length === 0 ? {
    b: common_assets._imports_0
  } : {
    c: common_vendor.f($props.quotes, (quote, index, i0) => {
      return common_vendor.e({
        a: common_vendor.t(quote.content),
        b: quote.image_urls && quote.image_urls.length > 0
      }, quote.image_urls && quote.image_urls.length > 0 ? {
        c: common_vendor.f(quote.image_urls, (url, imgIndex, i1) => {
          return {
            a: imgIndex,
            b: url,
            c: common_vendor.o(($event) => $options.previewImage(url, quote.image_urls), imgIndex)
          };
        })
      } : {}, {
        d: common_vendor.t($options.formatDateTime(quote.create_date)),
        e: "753fde3f-0-" + i0,
        f: common_vendor.o(($event) => _ctx.$emit("edit", quote), quote._id),
        g: "753fde3f-1-" + i0,
        h: common_vendor.o(($event) => _ctx.$emit("delete", quote), quote._id),
        i: quote._id
      });
    }),
    d: common_vendor.p({
      type: "compose",
      size: "20",
      color: "#666"
    }),
    e: common_vendor.p({
      type: "trash",
      size: "20",
      color: "#666"
    })
  });
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-753fde3f"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/diary/components/quote-list.js.map
