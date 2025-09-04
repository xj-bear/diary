"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  name: "CreateDiary",
  data() {
    return {
      content: "",
      images: []
    };
  },
  computed: {
    canSave() {
      return this.content.trim().length > 0 || this.images.length > 0;
    }
  },
  methods: {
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
          common_vendor.index.__f__("error", "at pages/diary/create-diary.vue:108", "选择图片失败:", err);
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
    importFromChat() {
      common_vendor.index.showToast({
        title: "聊天记录导入功能开发中",
        icon: "none"
      });
    },
    cancel() {
      if (this.content.trim() || this.images.length > 0) {
        common_vendor.index.showModal({
          title: "确认取消",
          content: "是否放弃当前编辑的内容？",
          success: (res) => {
            if (res.confirm) {
              common_vendor.index.navigateBack();
            }
          }
        });
      } else {
        common_vendor.index.navigateBack();
      }
    },
    saveDiary() {
      if (!this.canSave) {
        common_vendor.index.showToast({
          title: "请输入日记内容或添加图片",
          icon: "none"
        });
        return;
      }
      const diary = {
        content: this.content.trim(),
        image_urls: [...this.images],
        source: "manual",
        create_date: (/* @__PURE__ */ new Date()).toISOString()
      };
      common_vendor.index.__f__("log", "at pages/diary/create-diary.vue:160", "保存日记:", diary);
      common_vendor.index.showToast({
        title: "保存成功",
        icon: "success",
        success: () => {
          setTimeout(() => {
            common_vendor.index.navigateBack();
          }, 1500);
        }
      });
    }
  }
};
if (!Array) {
  const _easycom_uni_icons2 = common_vendor.resolveComponent("uni-icons");
  _easycom_uni_icons2();
}
const _easycom_uni_icons = () => "../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";
if (!Math) {
  _easycom_uni_icons();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.p({
      type: "arrowleft",
      size: "24",
      color: "#fff"
    }),
    b: common_vendor.o((...args) => $options.cancel && $options.cancel(...args)),
    c: $data.content,
    d: common_vendor.o(($event) => $data.content = $event.detail.value),
    e: common_vendor.t($data.content.length),
    f: common_vendor.f($data.images, (image, index, i0) => {
      return {
        a: image,
        b: "ff3d2981-1-" + i0,
        c: common_vendor.o(($event) => $options.removeImage(index), index),
        d: index
      };
    }),
    g: common_vendor.p({
      type: "clear",
      size: "16",
      color: "#fff"
    }),
    h: $data.images.length < 9
  }, $data.images.length < 9 ? {
    i: common_vendor.p({
      type: "camera",
      size: "32",
      color: "#999"
    }),
    j: common_vendor.o((...args) => $options.selectImages && $options.selectImages(...args))
  } : {}, {
    k: common_vendor.p({
      type: "chat",
      size: "20",
      color: "#4ECDC4"
    }),
    l: common_vendor.o((...args) => $options.importFromChat && $options.importFromChat(...args)),
    m: common_vendor.o((...args) => $options.cancel && $options.cancel(...args)),
    n: !$options.canSave,
    o: common_vendor.o((...args) => $options.saveDiary && $options.saveDiary(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-ff3d2981"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/diary/create-diary.js.map
