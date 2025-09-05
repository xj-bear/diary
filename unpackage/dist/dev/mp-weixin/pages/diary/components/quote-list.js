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
      actionMenuItems: ["查看详情", "编辑", "删除"]
    };
  },
  methods: {
    showQuoteMenu(quote, index) {
      common_vendor.index.showActionSheet({
        itemList: this.actionMenuItems,
        success: (res) => {
          const actionIndex = res.tapIndex;
          if (actionIndex === 0) {
            this.viewQuote(quote);
          } else if (actionIndex === 1) {
            this.$emit("edit", quote);
          } else if (actionIndex === 2) {
            this.$emit("delete", quote);
          }
        }
      });
    },
    viewQuote(quote) {
      common_vendor.index.showModal({
        title: "语录详情",
        content: `"${quote.content}"

时间：${this.formatDate(quote.create_date)} ${this.formatTime(quote.create_date)}`,
        showCancel: false
      });
    },
    previewImage(current, urls) {
      common_vendor.index.previewImage({
        current,
        urls: urls || [current]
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
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $props.quotes.length === 0
  }, $props.quotes.length === 0 ? {
    b: common_assets._imports_0$2
  } : {
    c: common_vendor.f($props.quotes, (quote, index, i0) => {
      return common_vendor.e({
        a: common_vendor.t($options.formatDate(quote.create_date)),
        b: common_vendor.t($options.formatTime(quote.create_date)),
        c: common_vendor.t(quote.content),
        d: quote.image_urls && quote.image_urls.length > 0
      }, quote.image_urls && quote.image_urls.length > 0 ? common_vendor.e({
        e: common_vendor.f(quote.image_urls.slice(0, 3), (url, imgIndex, i1) => {
          return {
            a: imgIndex,
            b: url,
            c: common_vendor.o(($event) => $options.previewImage(url, quote.image_urls), imgIndex)
          };
        }),
        f: quote.image_urls.length > 3
      }, quote.image_urls.length > 3 ? {
        g: common_vendor.t(quote.image_urls.length - 3)
      } : {}) : {}, {
        h: quote._id,
        i: common_vendor.o(($event) => $options.viewQuote(quote), quote._id),
        j: common_vendor.o(($event) => $options.showQuoteMenu(quote, index), quote._id)
      });
    })
  });
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-753fde3f"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/diary/components/quote-list.js.map
