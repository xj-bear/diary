"use strict";
const common_vendor = require("../../common/vendor.js");
const mock_mockData = require("../../mock/mock-data.js");
const common_assets = require("../../common/assets.js");
const _sfc_main = {
  name: "ReportDetail",
  data() {
    return {
      loading: true,
      reportId: "",
      report: null
    };
  },
  onLoad(options) {
    this.reportId = options.id;
    this.loadReport();
  },
  methods: {
    loadReport() {
      this.loading = true;
      setTimeout(() => {
        const report = mock_mockData.mockAiReports.find((r) => r._id === this.reportId);
        if (report) {
          this.report = report;
        } else {
          common_vendor.index.showToast({
            title: "报告不存在",
            icon: "error"
          });
        }
        this.loading = false;
      }, 500);
    },
    formatMarkdownContent(content) {
      return content.replace(/^# /gm, "📊 ").replace(/^## /gm, "📋 ").replace(/\*\*(.*?)\*\*/g, "$1").replace(/- /g, "• ");
    },
    formatDate(dateStr) {
      const date = new Date(dateStr);
      return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
    },
    formatDateRange(startDate, endDate) {
      return `${this.formatDate(startDate)} 至 ${this.formatDate(endDate)}`;
    },
    shareReport() {
      common_vendor.index.showShareMenu({
        withShareTicket: true
      });
    },
    downloadReport() {
      common_vendor.index.showToast({
        title: "保存功能开发中",
        icon: "none"
      });
    }
  },
  onShareAppMessage() {
    return {
      title: this.report ? this.report.title : "成长报告",
      path: `/pages/ai-report/report-detail?id=${this.reportId}`,
      imageUrl: "/static/images/dairy.svg"
    };
  },
  onShareTimeline() {
    return {
      title: this.report ? this.report.title : "成长报告",
      query: `id=${this.reportId}`,
      imageUrl: "/static/images/dairy.svg"
    };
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
  } : $data.report ? common_vendor.e({
    d: common_vendor.t($data.report.title),
    e: common_vendor.p({
      type: "calendar",
      size: "16",
      color: "#999"
    }),
    f: common_vendor.t($options.formatDate($data.report.create_date)),
    g: $data.report.start_date && $data.report.end_date
  }, $data.report.start_date && $data.report.end_date ? {
    h: common_vendor.p({
      type: "loop",
      size: "16",
      color: "#999"
    }),
    i: common_vendor.t($options.formatDateRange($data.report.start_date, $data.report.end_date))
  } : {}, {
    j: common_vendor.t($data.report.report_type === "manual" ? "手动生成" : "系统推送"),
    k: $data.report.report_type === "manual" ? 1 : "",
    l: common_vendor.t($options.formatMarkdownContent($data.report.content)),
    m: common_vendor.p({
      type: "redo",
      size: "20",
      color: "#3cc51f"
    }),
    n: common_vendor.o((...args) => $options.shareReport && $options.shareReport(...args)),
    o: common_vendor.p({
      type: "download",
      size: "20",
      color: "#666"
    }),
    p: common_vendor.o((...args) => $options.downloadReport && $options.downloadReport(...args))
  }) : {
    q: common_assets._imports_0,
    r: common_vendor.o((...args) => $options.loadReport && $options.loadReport(...args))
  }, {
    c: $data.report
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-28aa9bb1"]]);
_sfc_main.__runtimeHooks = 6;
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/ai-report/report-detail.js.map
