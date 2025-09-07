"use strict";
const common_vendor = require("../../common/vendor.js");
const apis_growth = require("../../apis/growth.js");
const common_utils = require("../../common/utils.js");
const common_mixins_uniAuthMixin = require("../../common/mixins/uni-auth-mixin.js");
const common_assets = require("../../common/assets.js");
const GrowthForm = () => "./components/growth-form.js";
const GrowthChart = () => "./components/growth-chart.js";
const _sfc_main = {
  name: "GrowthPage",
  mixins: [common_mixins_uniAuthMixin.authMixin],
  components: {
    GrowthForm,
    GrowthChart
  },
  data() {
    return {
      recordTypes: [],
      records: [],
      chartView: "line",
      // 'line' or 'bar'
      sortOrder: "desc",
      // 'asc' or 'desc'
      loading: false
    };
  },
  computed: {
    sortedRecords() {
      return [...this.records].sort((a, b) => {
        const dateA = new Date(a.record_date);
        const dateB = new Date(b.record_date);
        return this.sortOrder === "desc" ? dateB - dateA : dateA - dateB;
      });
    }
  },
  onLoad() {
    this.loadRecordTypes();
  },
  onShow() {
    if (this.isUserAuthenticated()) {
      this.loadGrowthRecords();
    }
  },
  methods: {
    // 认证成功回调
    async onAuthSuccess() {
      common_vendor.index.__f__("log", "at pages/growth/growth.vue:127", "✅ 成长页面认证成功，加载数据");
      await this.loadGrowthRecords();
    },
    // 加载成长记录类型
    async loadRecordTypes() {
      if (this.loading)
        return;
      this.loading = true;
      try {
        const result = await apis_growth.growthAPI.getRecordTypes();
        if (result.success) {
          this.recordTypes = result.data.types || [];
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/growth/growth.vue:141", "加载记录类型失败:", error);
        common_vendor.index.showToast({
          title: "加载记录类型失败",
          icon: "none"
        });
      } finally {
        this.loading = false;
      }
    },
    // 加载成长记录数据
    async loadGrowthRecords() {
      if (this.loading)
        return;
      this.loading = true;
      try {
        if (!this.isUserAuthenticated()) {
          common_vendor.index.__f__("log", "at pages/growth/growth.vue:159", "⚠️ 用户未认证，跳过加载成长记录");
          return;
        }
        const babyId = await common_utils.getCurrentBabyId();
        const result = await apis_growth.growthAPI.getGrowthRecords({
          baby_id: babyId,
          page: 1,
          limit: 100
        });
        if (result.success) {
          this.records = result.data.list || [];
          common_vendor.index.__f__("log", "at pages/growth/growth.vue:172", "✅ 成长记录数据加载成功，数量:", this.records.length);
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/growth/growth.vue:175", "加载成长记录失败:", error);
        if (!error.message || !error.message.includes("用户未登录")) {
          common_vendor.index.showToast({
            title: "加载成长记录失败",
            icon: "none"
          });
        }
      } finally {
        this.loading = false;
      }
    },
    async saveRecord(recordData) {
      try {
        const isAuthenticated = await this.ensureLoggedIn("请先登录后再添加成长记录");
        if (!isAuthenticated) {
          return;
        }
        common_vendor.index.showLoading({ title: "保存中..." });
        const babyId = await common_utils.getCurrentBabyId();
        const result = await apis_growth.growthAPI.createGrowthRecord({
          baby_id: babyId,
          records: recordData.records,
          record_date: recordData.date
        });
        common_vendor.index.hideLoading();
        if (result.success) {
          common_vendor.index.showToast({
            title: "保存成功",
            icon: "success"
          });
          this.loadGrowthRecords();
        }
      } catch (error) {
        common_vendor.index.hideLoading();
        common_vendor.index.__f__("error", "at pages/growth/growth.vue:217", "保存成长记录失败:", error);
        if (!error.message || !error.message.includes("用户未登录")) {
          common_vendor.index.showToast({
            title: "保存失败",
            icon: "none"
          });
        }
      }
    },
    toggleChartView() {
      this.chartView = this.chartView === "line" ? "bar" : "line";
    },
    toggleSortOrder() {
      this.sortOrder = this.sortOrder === "desc" ? "asc" : "desc";
    },
    showRecordMenu(record, index) {
      common_vendor.index.showActionSheet({
        itemList: ["查看详情", "编辑", "删除"],
        success: (res) => {
          const actionIndex = res.tapIndex;
          if (actionIndex === 0) {
            this.viewRecord(record);
          } else if (actionIndex === 1) {
            this.editRecord(record);
          } else if (actionIndex === 2) {
            this.deleteRecord(record);
          }
        }
      });
    },
    viewRecord(record) {
      common_vendor.index.showModal({
        title: "记录详情",
        content: `日期：${this.formatDate(record.record_date)}
${Object.entries(record.records).map(([key, value]) => `${this.getTypeLabelByKey(key)}: ${value}${this.getTypeUnitByKey(key)}`).join("\n")}`,
        showCancel: false
      });
    },
    editRecord(record) {
      common_vendor.index.showToast({
        title: "编辑功能开发中",
        icon: "none"
      });
    },
    async deleteRecord(record) {
      common_vendor.index.showModal({
        title: "确认删除",
        content: "确定要删除这条记录吗？",
        success: async (res) => {
          if (res.confirm) {
            try {
              common_vendor.index.showLoading({ title: "删除中..." });
              const result = await apis_growth.growthAPI.deleteGrowthRecord({
                record_id: record._id
              });
              if (result.success) {
                common_vendor.index.showToast({ title: "删除成功", icon: "success" });
                this.loadGrowthRecords();
              }
            } catch (error) {
              common_vendor.index.__f__("error", "at pages/growth/growth.vue:285", "删除成长记录失败:", error);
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
    formatDate(dateStr, format = "yyyy.MM.dd") {
      const date = new Date(dateStr);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      if (format === "yyyy.MM.dd") {
        return `${year}.${month}.${day}`;
      }
      return `${year}-${month}-${day}`;
    },
    getTypeLabelByKey(key) {
      const type = this.recordTypes.find((t) => t.key === key);
      return type ? type.label : key;
    },
    getTypeUnitByKey(key) {
      const type = this.recordTypes.find((t) => t.key === key);
      return type ? type.unit : "";
    },
    getMetricEmoji(key) {
      const emojiMap = {
        height: "📏",
        weight: "⚖️",
        head_circumference: "🎯",
        teeth: "🦷"
      };
      return emojiMap[key] || "📊";
    },
    formatTime(dateStr) {
      const date = new Date(dateStr);
      return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
    },
    getMetricColor(key) {
      const colorMap = {
        height: "#A9A4FF",
        // 紫色
        weight: "#84D9FF",
        // 蓝色
        head_circumference: "#FFC48C",
        // 橙色
        teeth: "#94E0A7"
        // 绿色
      };
      return colorMap[key] || "#cccccc";
    },
    gotoHistoryCalendar() {
      common_vendor.index.showToast({
        title: "日历视图开发中",
        icon: "none"
      });
    }
  }
};
if (!Array) {
  const _easycom_uni_icons2 = common_vendor.resolveComponent("uni-icons");
  const _component_growth_form = common_vendor.resolveComponent("growth-form");
  const _component_growth_chart = common_vendor.resolveComponent("growth-chart");
  (_easycom_uni_icons2 + _component_growth_form + _component_growth_chart)();
}
const _easycom_uni_icons = () => "../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";
if (!Math) {
  _easycom_uni_icons();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.p({
      type: "plus",
      size: "20",
      color: "#fff"
    }),
    b: common_vendor.o($options.saveRecord),
    c: common_vendor.p({
      ["record-types"]: $data.recordTypes
    }),
    d: common_vendor.p({
      type: "paperplane",
      size: "20",
      color: "#fff"
    }),
    e: common_vendor.p({
      records: $data.records,
      ["record-types"]: $data.recordTypes,
      ["view-type"]: $data.chartView
    }),
    f: common_vendor.p({
      type: "list",
      size: "20",
      color: "#fff"
    }),
    g: common_vendor.p({
      type: "calendar",
      size: "20",
      color: "#666"
    }),
    h: common_vendor.o((...args) => $options.gotoHistoryCalendar && $options.gotoHistoryCalendar(...args)),
    i: $data.records.length === 0
  }, $data.records.length === 0 ? {
    j: common_assets._imports_0
  } : {
    k: common_vendor.f($options.sortedRecords, (record, index, i0) => {
      return {
        a: common_vendor.t($options.formatDate(record.record_date, "yyyy.MM.dd")),
        b: common_vendor.t($options.formatTime(record.record_date)),
        c: common_vendor.f(record.records, (value, key, i1) => {
          return {
            a: $options.getMetricColor(key),
            b: common_vendor.t(value),
            c: common_vendor.t($options.getTypeUnitByKey(key)),
            d: common_vendor.t($options.getTypeLabelByKey(key)),
            e: key
          };
        }),
        d: record._id,
        e: common_vendor.o(($event) => $options.viewRecord(record), record._id),
        f: common_vendor.o(($event) => $options.showRecordMenu(record, index), record._id)
      };
    })
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-2b0049fa"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/growth/growth.js.map
