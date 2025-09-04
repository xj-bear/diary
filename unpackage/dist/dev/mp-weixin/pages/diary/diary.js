"use strict";
const common_vendor = require("../../common/vendor.js");
const mock_mockData = require("../../mock/mock-data.js");
const DiaryList = () => "./components/diary-list.js";
const QuoteInput = () => "./components/quote-input.js";
const QuoteList = () => "./components/quote-list.js";
const FabButton = () => "../../components/fab-button.js";
const _sfc_main = {
  name: "DiaryPage",
  components: {
    DiaryList,
    QuoteInput,
    QuoteList,
    FabButton
  },
  data() {
    return {
      activeTab: "diary",
      diaries: [],
      quotes: []
    };
  },
  onLoad() {
    this.loadMockData();
  },
  methods: {
    goHome() {
      common_vendor.index.navigateTo({
        url: "/pages/home/home"
      });
    },
    switchTab(tab) {
      this.activeTab = tab;
    },
    loadMockData() {
      this.diaries = mock_mockData.mockDiaries;
      this.quotes = mock_mockData.mockQuotes;
    },
    createDiary() {
      common_vendor.index.navigateTo({
        url: "/pages/diary/create-diary"
      });
    },
    editDiary(diary) {
      common_vendor.index.navigateTo({
        url: `/pages/diary/edit-diary?id=${diary._id}`
      });
    },
    deleteDiary(diary) {
      common_vendor.index.showModal({
        title: "确认删除",
        content: "确定要删除这条日记吗？",
        success: (res) => {
          if (res.confirm) {
            const index = this.diaries.findIndex((item) => item._id === diary._id);
            if (index > -1) {
              this.diaries.splice(index, 1);
              common_vendor.index.showToast({
                title: "删除成功",
                icon: "success"
              });
            }
          }
        }
      });
    },
    aiSummary(diary) {
      common_vendor.index.showToast({
        title: "AI总结功能开发中",
        icon: "none"
      });
    },
    addQuote(quote) {
      this.quotes.unshift({
        _id: "quote_" + Date.now(),
        content: quote.content,
        image_url: quote.image_url,
        create_date: (/* @__PURE__ */ new Date()).toISOString()
      });
      common_vendor.index.showToast({
        title: "添加成功",
        icon: "success"
      });
    },
    editQuote(quote) {
    },
    deleteQuote(quote) {
      common_vendor.index.showModal({
        title: "确认删除",
        content: "确定要删除这条语录吗？",
        success: (res) => {
          if (res.confirm) {
            const index = this.quotes.findIndex((item) => item._id === quote._id);
            if (index > -1) {
              this.quotes.splice(index, 1);
              common_vendor.index.showToast({
                title: "删除成功",
                icon: "success"
              });
            }
          }
        }
      });
    }
  }
};
if (!Array) {
  const _easycom_uni_icons2 = common_vendor.resolveComponent("uni-icons");
  const _component_diary_list = common_vendor.resolveComponent("diary-list");
  const _component_quote_input = common_vendor.resolveComponent("quote-input");
  const _component_quote_list = common_vendor.resolveComponent("quote-list");
  const _component_fab_button = common_vendor.resolveComponent("fab-button");
  (_easycom_uni_icons2 + _component_diary_list + _component_quote_input + _component_quote_list + _component_fab_button)();
}
const _easycom_uni_icons = () => "../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";
if (!Math) {
  _easycom_uni_icons();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.p({
      type: "home",
      size: "24",
      color: "#fff"
    }),
    b: common_vendor.o((...args) => $options.goHome && $options.goHome(...args)),
    c: $data.activeTab === "diary" ? 1 : "",
    d: common_vendor.o(($event) => $options.switchTab("diary")),
    e: $data.activeTab === "quote" ? 1 : "",
    f: common_vendor.o(($event) => $options.switchTab("quote")),
    g: $data.activeTab === "diary"
  }, $data.activeTab === "diary" ? {
    h: common_vendor.o($options.editDiary),
    i: common_vendor.o($options.deleteDiary),
    j: common_vendor.o($options.aiSummary),
    k: common_vendor.p({
      diaries: $data.diaries
    })
  } : {}, {
    l: $data.activeTab === "quote"
  }, $data.activeTab === "quote" ? {
    m: common_vendor.o($options.addQuote),
    n: common_vendor.o($options.editQuote),
    o: common_vendor.o($options.deleteQuote),
    p: common_vendor.p({
      quotes: $data.quotes
    })
  } : {}, {
    q: $data.activeTab === "diary"
  }, $data.activeTab === "diary" ? {
    r: common_vendor.o($options.createDiary),
    s: common_vendor.p({
      icon: "plus"
    })
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-274033c8"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/diary/diary.js.map
