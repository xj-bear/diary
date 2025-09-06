"use strict";
const common_vendor = require("../../common/vendor.js");
const apis_diary = require("../../apis/diary.js");
const common_utils = require("../../common/utils.js");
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
      editingQuote: null,
      loading: false
    };
  },
  onLoad(options) {
    if (options && options.tab) {
      this.activeTab = options.tab;
    }
    this.loadDiariesData();
    this.loadQuotesData();
  },
  onShow() {
    const storedTab = common_vendor.index.getStorageSync("diary_active_tab");
    if (storedTab) {
      this.activeTab = storedTab;
      common_vendor.index.removeStorageSync("diary_active_tab");
    }
    this.loadDiariesData();
    this.loadQuotesData();
  },
  methods: {
    switchTab(tab) {
      this.activeTab = tab;
    },
    async loadDiariesData() {
      if (this.loading)
        return;
      this.loading = true;
      try {
        const isLoggedIn = await common_utils.checkLoginStatus();
        if (!isLoggedIn) {
          return;
        }
        const babyId = await common_utils.getCurrentBabyId();
        const result = await apis_diary.diaryAPI.getDiaries({
          baby_id: babyId,
          page: 1,
          limit: 50
        });
        if (result.success) {
          this.diaries = result.data.list || [];
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/diary/diary.vue:105", "加载日记列表失败:", error);
        if (error.message && !error.message.includes("没有找到宝贝信息")) {
          common_vendor.index.showToast({
            title: "加载日记失败",
            icon: "none"
          });
        }
      } finally {
        this.loading = false;
      }
    },
    async loadQuotesData() {
      if (this.loading)
        return;
      this.loading = true;
      try {
        const isLoggedIn = await common_utils.checkLoginStatus();
        if (!isLoggedIn) {
          return;
        }
        const babyId = await common_utils.getCurrentBabyId();
        const result = await apis_diary.quoteAPI.getQuotes({
          baby_id: babyId,
          page: 1,
          limit: 50
        });
        if (result.success) {
          this.quotes = result.data.list || [];
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/diary/diary.vue:139", "加载语录列表失败:", error);
        if (error.message && !error.message.includes("没有找到宝贝信息")) {
          common_vendor.index.showToast({
            title: "加载语录失败",
            icon: "none"
          });
        }
      } finally {
        this.loading = false;
      }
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
    async deleteDiary(diary) {
      common_vendor.index.showModal({
        title: "确认删除",
        content: "确定要删除这条日记吗？",
        success: async (res) => {
          if (res.confirm) {
            try {
              common_vendor.index.showLoading({ title: "删除中..." });
              const result = await apis_diary.diaryAPI.deleteDiary({
                diary_id: diary._id
              });
              if (result.success) {
                common_vendor.index.showToast({ title: "删除成功", icon: "success" });
                this.loadDiariesData();
              }
            } catch (error) {
              common_vendor.index.__f__("error", "at pages/diary/diary.vue:178", "删除日记失败:", error);
              common_vendor.index.showToast({
                title: "删除失败",
                icon: "none"
              });
            } finally {
              common_vendor.index.hideLoading();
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
      this.loadQuotesData();
    },
    editQuote(quote) {
      this.editingQuote = { ...quote };
    },
    updateQuote(payload) {
      this.loadQuotesData();
      this.editingQuote = null;
    },
    async deleteQuote(quote) {
      common_vendor.index.showModal({
        title: "确认删除",
        content: "确定要删除这条语录吗？",
        success: async (res) => {
          if (res.confirm) {
            try {
              common_vendor.index.showLoading({ title: "删除中..." });
              const result = await apis_diary.quoteAPI.deleteQuote({
                quote_id: quote._id
              });
              if (result.success) {
                common_vendor.index.showToast({ title: "删除成功", icon: "success" });
                this.loadQuotesData();
              }
            } catch (error) {
              common_vendor.index.__f__("error", "at pages/diary/diary.vue:228", "删除语录失败:", error);
              common_vendor.index.showToast({
                title: "删除失败",
                icon: "none"
              });
            } finally {
              common_vendor.index.hideLoading();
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
