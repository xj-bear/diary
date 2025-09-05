"use strict";
const common_vendor = require("../../common/vendor.js");
const mock_mockData = require("../../mock/mock-data.js");
const _sfc_main = {
  name: "EditDiary",
  data() {
    return {
      loading: true,
      readonly: false,
      diaryId: "",
      content: "",
      images: [],
      createDate: "",
      source: "manual",
      originalContent: "",
      originalImages: []
    };
  },
  computed: {
    canSave() {
      return this.content.trim().length > 0 || this.images.length > 0;
    }
  },
  onLoad(options) {
    this.diaryId = options.id;
    this.readonly = options.readonly === "true";
    this.loadDiary();
  },
  methods: {
    toggleEdit() {
      this.readonly = false;
    },
    loadDiary() {
      const diary = mock_mockData.mockDiaries.find((d) => d._id === this.diaryId);
      if (diary) {
        this.content = diary.content;
        this.images = [...diary.image_urls];
        this.createDate = diary.create_date;
        this.source = diary.source;
        this.originalContent = diary.content;
        this.originalImages = [...diary.image_urls];
      } else {
        common_vendor.index.showToast({
          title: "日记不存在",
          icon: "error",
          success: () => {
            common_vendor.index.navigateBack();
          }
        });
      }
      this.loading = false;
    },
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
          common_vendor.index.__f__("error", "at pages/diary/edit-diary.vue:153", "选择图片失败:", err);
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
    previewImage(current, index) {
      common_vendor.index.previewImage({
        current,
        urls: this.images
      });
    },
    cancel() {
      const hasChanges = this.content !== this.originalContent || JSON.stringify(this.images) !== JSON.stringify(this.originalImages);
      if (hasChanges) {
        common_vendor.index.showModal({
          title: "确认取消",
          content: "是否放弃当前修改的内容？",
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
      const updatedDiary = {
        _id: this.diaryId,
        content: this.content.trim(),
        image_urls: [...this.images],
        update_date: (/* @__PURE__ */ new Date()).toISOString()
      };
      common_vendor.index.__f__("log", "at pages/diary/edit-diary.vue:208", "更新日记:", updatedDiary);
      common_vendor.index.showToast({
        title: "保存成功",
        icon: "success",
        success: () => {
          setTimeout(() => {
            common_vendor.index.navigateBack();
          }, 1500);
        }
      });
    },
    formatDateTime(dateStr) {
      const date = new Date(dateStr);
      return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
    }
  }
};
if (!Array) {
  const _easycom_uni_load_more2 = common_vendor.resolveComponent("uni-load-more");
  const _easycom_uni_icons2 = common_vendor.resolveComponent("uni-icons");
  (_easycom_uni_load_more2 + _easycom_uni_icons2)();
}
const _easycom_uni_load_more = () => "../../uni_modules/uni-load-more/components/uni-load-more/uni-load-more.js";
const _easycom_uni_icons = () => "../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";
if (!Math) {
  (_easycom_uni_load_more + _easycom_uni_icons)();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.loading
  }, $data.loading ? {
    b: common_vendor.p({
      status: "loading"
    })
  } : common_vendor.e({
    c: !$data.readonly
  }, !$data.readonly ? {
    d: $data.content,
    e: common_vendor.o(($event) => $data.content = $event.detail.value)
  } : {
    f: common_vendor.t($data.content)
  }, {
    g: !$data.readonly
  }, !$data.readonly ? {
    h: common_vendor.t($data.content.length)
  } : {}, {
    i: $data.images.length > 0 || !$data.readonly
  }, $data.images.length > 0 || !$data.readonly ? common_vendor.e({
    j: common_vendor.f($data.images, (image, index, i0) => {
      return common_vendor.e({
        a: image
      }, !$data.readonly ? {
        b: "d3d8c9b1-1-" + i0,
        c: common_vendor.p({
          type: "clear",
          size: "16",
          color: "#fff"
        }),
        d: common_vendor.o(($event) => $options.removeImage(index), index)
      } : {}, {
        e: index,
        f: common_vendor.o(($event) => $options.previewImage(image, index), index)
      });
    }),
    k: !$data.readonly,
    l: !$data.readonly && $data.images.length < 9
  }, !$data.readonly && $data.images.length < 9 ? {
    m: common_vendor.p({
      type: "camera",
      size: "32",
      color: "#999"
    }),
    n: common_vendor.o((...args) => $options.selectImages && $options.selectImages(...args))
  } : {}) : {}, {
    o: common_vendor.t($options.formatDateTime($data.createDate)),
    p: common_vendor.t($data.source === "manual" ? "手动记录" : "自动导入"),
    q: $data.readonly
  }, $data.readonly ? {
    r: common_vendor.p({
      type: "compose",
      size: "18",
      color: "#FF6B6B"
    }),
    s: common_vendor.o((...args) => $options.toggleEdit && $options.toggleEdit(...args))
  } : {}), {
    t: !$data.readonly
  }, !$data.readonly ? {
    v: common_vendor.o((...args) => $options.cancel && $options.cancel(...args)),
    w: !$options.canSave,
    x: common_vendor.o((...args) => $options.saveDiary && $options.saveDiary(...args))
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-d3d8c9b1"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/diary/edit-diary.js.map
