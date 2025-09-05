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
      actionMenuItems: ["修改", "删除", "AI总结"]
    };
  },
  methods: {
    showActionMenu(diary, index) {
      common_vendor.index.showActionSheet({
        itemList: this.actionMenuItems,
        success: (res) => {
          const actionIndex = res.tapIndex;
          if (actionIndex === 0) {
            this.$emit("edit", diary);
          } else if (actionIndex === 1) {
            this.$emit("delete", diary);
          } else if (actionIndex === 2) {
            this.$emit("ai-summary", diary);
          }
        }
      });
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
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $props.diaries.length === 0
  }, $props.diaries.length === 0 ? {
    b: common_assets._imports_0$1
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
        i: diary._id,
        j: common_vendor.o(($event) => $options.viewDiary(diary), diary._id),
        k: common_vendor.o(($event) => $options.showActionMenu(diary, index), diary._id)
      });
    })
  });
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-42c2f42e"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/diary/components/diary-list.js.map
