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
      quotes: [],
      editingQuote: null
    };
  },
  onLoad(options) {
    if (options && options.tab) {
      this.activeTab = options.tab;
    }
    this.loadMockData();
  },
  onShow() {
    const storedTab = common_vendor.index.getStorageSync("diary_active_tab");
    if (storedTab) {
      this.activeTab = storedTab;
      common_vendor.index.removeStorageSync("diary_active_tab");
    }
  },
  methods: {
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
        image_urls: quote.image_urls || [],
        create_date: (/* @__PURE__ */ new Date()).toISOString()
      });
      common_vendor.index.showToast({
        title: "添加成功",
        icon: "success"
      });
    },
    editQuote(quote) {
      this.editingQuote = { ...quote };
    },
    updateQuote(payload) {
      const idx = this.quotes.findIndex((i) => i._id === payload._id);
      if (idx > -1) {
        this.quotes.splice(idx, 1, {
          ...this.quotes[idx],
          content: payload.content,
          image_urls: payload.image_urls
        });
        this.editingQuote = null;
        common_vendor.index.showToast({ title: "更新成功", icon: "success" });
      }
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
  const _component_diary_list = common_vendor.resolveComponent("diary-list");
  const _component_quote_input = common_vendor.resolveComponent("quote-input");
  const _component_quote_list = common_vendor.resolveComponent("quote-list");
  const _component_fab_button = common_vendor.resolveComponent("fab-button");
  (_component_diary_list + _component_quote_input + _component_quote_list + _component_fab_button)();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  var _a, _b, _c;
  return common_vendor.e({
    a: $data.activeTab === "diary" ? 1 : "",
    b: common_vendor.o(($event) => $options.switchTab("diary")),
    c: $data.activeTab === "quote" ? 1 : "",
    d: common_vendor.o(($event) => $options.switchTab("quote")),
    e: $data.activeTab === "diary"
  }, $data.activeTab === "diary" ? {
    f: common_vendor.o($options.editDiary),
    g: common_vendor.o($options.deleteDiary),
    h: common_vendor.o($options.aiSummary),
    i: common_vendor.p({
      diaries: $data.diaries
    })
  } : {}, {
    j: $data.activeTab === "quote"
  }, $data.activeTab === "quote" ? {
    k: common_vendor.o($options.addQuote),
    l: common_vendor.o($options.updateQuote),
    m: common_vendor.p({
      editing: !!$data.editingQuote,
      ["editing-id"]: (_a = $data.editingQuote) == null ? void 0 : _a._id,
      ["value-content"]: ((_b = $data.editingQuote) == null ? void 0 : _b.content) || "",
      ["value-images"]: ((_c = $data.editingQuote) == null ? void 0 : _c.image_urls) || []
    }),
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
