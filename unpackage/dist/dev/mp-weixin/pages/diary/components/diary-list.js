"use strict";
const common_vendor = require("../../../common/vendor.js");
const common_assets = require("../../../common/assets.js");
const _sfc_main = {
  name: "DiaryList",
  props: {
    diaries: {
      type: Array,
      default: () => []
    }
  },
  methods: {
    viewDiary(diary) {
      common_vendor.index.navigateTo({
        url: `/pages/diary/edit-diary?id=${diary._id}&readonly=true`
      });
    },
    previewImage(current, urls) {
      common_vendor.index.previewImage({
        current,
        urls
      });
    },
    formatDate(dateStr) {
      const date = new Date(dateStr);
      const month = date.getMonth() + 1;
      const day = date.getDate();
      return `${month}月${day}日`;
    },
    formatTime(dateStr) {
      const date = new Date(dateStr);
      return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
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
    a: $props.diaries.length === 0
  }, $props.diaries.length === 0 ? {
    b: common_assets._imports_0
  } : {
    c: common_vendor.f($props.diaries, (diary, index, i0) => {
      return common_vendor.e({
        a: common_vendor.t($options.formatDate(diary.create_date)),
        b: common_vendor.t($options.formatTime(diary.create_date)),
        c: common_vendor.t(diary.content),
        d: diary.image_urls && diary.image_urls.length > 0
      }, diary.image_urls && diary.image_urls.length > 0 ? {
        e: common_vendor.f(diary.image_urls, (url, imgIndex, i1) => {
          return {
            a: imgIndex,
            b: url,
            c: common_vendor.o(($event) => $options.previewImage(url, diary.image_urls), imgIndex)
          };
        })
      } : {}, {
        f: common_vendor.o(($event) => $options.viewDiary(diary), diary._id),
        g: "42c2f42e-0-" + i0,
        h: common_vendor.o(($event) => _ctx.$emit("edit", diary), diary._id),
        i: "42c2f42e-1-" + i0,
        j: common_vendor.o(($event) => _ctx.$emit("delete", diary), diary._id),
        k: "42c2f42e-2-" + i0,
        l: common_vendor.o(($event) => _ctx.$emit("ai-summary", diary), diary._id),
        m: diary._id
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
    }),
    f: common_vendor.p({
      type: "magic",
      size: "20",
      color: "#666"
    })
  });
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-42c2f42e"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/diary/components/diary-list.js.map
