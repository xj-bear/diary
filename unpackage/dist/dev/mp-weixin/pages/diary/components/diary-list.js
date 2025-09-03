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
        },
        {
          text: "AI总结",
          style: {
            backgroundColor: "#3cc51f",
            color: "#fff"
          }
        }
      ]
    };
  },
  methods: {
    onSwipeClick(e, diary, index) {
      const { index: optionIndex } = e;
      if (optionIndex === 0) {
        this.$emit("edit", diary);
      } else if (optionIndex === 1) {
        this.$emit("delete", diary);
      } else if (optionIndex === 2) {
        this.$emit("ai-summary", diary);
      }
    },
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
    a: $props.diaries.length === 0
  }, $props.diaries.length === 0 ? {
    b: common_assets._imports_0$2
  } : {
    c: common_vendor.f($props.diaries, (diary, index, i0) => {
      return common_vendor.e({
        a: common_vendor.t($options.formatDate(diary.create_date)),
        b: common_vendor.t(diary.content),
        c: diary.image_urls && diary.image_urls.length > 0
      }, diary.image_urls && diary.image_urls.length > 0 ? common_vendor.e({
        d: common_vendor.f(diary.image_urls.slice(0, 3), (url, imgIndex, i1) => {
          return {
            a: imgIndex,
            b: url,
            c: common_vendor.o(($event) => $options.previewImage(url, diary.image_urls), imgIndex)
          };
        }),
        e: diary.image_urls.length > 3
      }, diary.image_urls.length > 3 ? {
        f: common_vendor.t(diary.image_urls.length - 3)
      } : {}) : {}, {
        g: common_vendor.t(diary.source === "manual" ? "手动记录" : "自动导入"),
        h: common_vendor.t($options.formatTime(diary.create_date)),
        i: common_vendor.o(($event) => $options.viewDiary(diary), diary._id),
        j: diary._id,
        k: common_vendor.o(($event) => $options.onSwipeClick($event, diary, index), diary._id),
        l: "42c2f42e-1-" + i0 + ",42c2f42e-0"
      });
    }),
    d: common_vendor.p({
      ["right-options"]: $data.rightOptions
    })
  });
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-42c2f42e"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/diary/components/diary-list.js.map
