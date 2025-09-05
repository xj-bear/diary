"use strict";
const common_vendor = require("../../common/vendor.js");
const mock_mockData = require("../../mock/mock-data.js");
const common_assets = require("../../common/assets.js");
const _sfc_main = {
  name: "AiReportPage",
  data() {
    return {
      reports: [],
      startDate: "",
      endDate: "",
      fullScreenDatePopup: true
    };
  },
  onLoad() {
    this.loadMockData();
  },
  methods: {
    showTopMenu() {
      common_vendor.index.showToast({
        title: "菜单功能开发中",
        icon: "none"
      });
    },
    loadMockData() {
      this.reports = mock_mockData.mockAiReports.sort(
        (a, b) => new Date(b.create_date) - new Date(a.create_date)
      );
    },
    showDatePicker() {
      this.$refs.datePopup.open();
    },
    closeDatePicker() {
      this.$refs.datePopup.close();
    },
    onStartDateChange(e) {
      this.startDate = e.detail.value;
    },
    onEndDateChange(e) {
      this.endDate = e.detail.value;
    },
    generateReport() {
      if (!this.startDate || !this.endDate) {
        common_vendor.index.showToast({
          title: "请选择完整的时间范围",
          icon: "none"
        });
        return;
      }
      if (new Date(this.startDate) > new Date(this.endDate)) {
        common_vendor.index.showToast({
          title: "开始日期不能晚于结束日期",
          icon: "none"
        });
        return;
      }
      this.closeDatePicker();
      this.$refs.loadingPopup.open();
      setTimeout(() => {
        const newReport = {
          _id: "report_" + Date.now(),
          title: `${this.formatDate(this.startDate)}至${this.formatDate(this.endDate)}成长报告`,
          content: "# 成长亮点\n\n本期小芝麻在各方面都有显著进步...",
          report_type: "manual",
          start_date: this.startDate,
          end_date: this.endDate,
          create_date: (/* @__PURE__ */ new Date()).toISOString()
        };
        this.reports.unshift(newReport);
        this.$refs.loadingPopup.close();
        common_vendor.index.showToast({
          title: "报告生成成功",
          icon: "success"
        });
        this.startDate = "";
        this.endDate = "";
      }, 2e3);
    },
    viewReport(report) {
      common_vendor.index.navigateTo({
        url: `/pages/ai-report/report-detail?id=${report._id}`
      });
    },
    showReportMenu(report) {
      common_vendor.index.showActionSheet({
        itemList: ["查看详情", "分享报告", "删除报告"],
        success: (res) => {
          const actionIndex = res.tapIndex;
          if (actionIndex === 0) {
            this.viewReport(report);
          } else if (actionIndex === 1) {
            this.shareReport(report);
          } else if (actionIndex === 2) {
            this.deleteReport(report);
          }
        }
      });
    },
    shareReport(report) {
      common_vendor.index.showShareMenu({
        withShareTicket: true
      });
    },
    deleteReport(report) {
      common_vendor.index.showModal({
        title: "确认删除",
        content: "确定要删除这份报告吗？删除后无法恢复。",
        success: (res) => {
          if (res.confirm) {
            const index = this.reports.findIndex((item) => item._id === report._id);
            if (index > -1) {
              this.reports.splice(index, 1);
              common_vendor.index.showToast({
                title: "删除成功",
                icon: "success"
              });
            }
          }
        }
      });
    },
    formatDate(dateStr) {
      const date = new Date(dateStr);
      return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")}`;
    },
    formatDateRange(startDate, endDate) {
      return `${this.formatDate(startDate)} - ${this.formatDate(endDate)}`;
    },
    getPreviewText(content) {
      const plainText = content.replace(/[#*\[\]()]/g, "").trim();
      return plainText.length > 50 ? plainText.substring(0, 50) + "..." : plainText;
    }
  }
};
if (!Array) {
  const _easycom_uni_icons2 = common_vendor.resolveComponent("uni-icons");
  const _easycom_uni_popup2 = common_vendor.resolveComponent("uni-popup");
  const _easycom_uni_load_more2 = common_vendor.resolveComponent("uni-load-more");
  (_easycom_uni_icons2 + _easycom_uni_popup2 + _easycom_uni_load_more2)();
}
const _easycom_uni_icons = () => "../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";
const _easycom_uni_popup = () => "../../uni_modules/uni-popup/components/uni-popup/uni-popup.js";
const _easycom_uni_load_more = () => "../../uni_modules/uni-load-more/components/uni-load-more/uni-load-more.js";
if (!Math) {
  (_easycom_uni_icons + _easycom_uni_popup + _easycom_uni_load_more)();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.p({
      type: "paperplane-filled",
      size: "20",
      color: "#fff"
    }),
    b: common_vendor.o((...args) => $options.showDatePicker && $options.showDatePicker(...args)),
    c: common_vendor.f($data.reports, (report, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(report.title),
        b: report.start_date && report.end_date
      }, report.start_date && report.end_date ? {
        c: common_vendor.t($options.formatDateRange(report.start_date, report.end_date))
      } : {}, {
        d: common_vendor.t($options.getPreviewText(report.content)),
        e: common_vendor.t(report.report_type === "manual" ? "手动" : "系统"),
        f: common_vendor.n(report.report_type),
        g: "9e269336-1-" + i0,
        h: report._id,
        i: common_vendor.o(($event) => $options.viewReport(report), report._id),
        j: common_vendor.o(($event) => $options.showReportMenu(report), report._id)
      });
    }),
    d: common_vendor.p({
      type: "right",
      size: "16",
      color: "#ccc"
    }),
    e: $data.reports.length === 0
  }, $data.reports.length === 0 ? {
    f: common_assets._imports_0
  } : {}, {
    g: common_vendor.o((...args) => $options.closeDatePicker && $options.closeDatePicker(...args)),
    h: common_vendor.t($data.startDate || "请选择"),
    i: $data.startDate,
    j: common_vendor.o((...args) => $options.onStartDateChange && $options.onStartDateChange(...args)),
    k: common_vendor.t($data.endDate || "请选择"),
    l: $data.endDate,
    m: common_vendor.o((...args) => $options.onEndDateChange && $options.onEndDateChange(...args)),
    n: !$data.startDate || !$data.endDate,
    o: common_vendor.o((...args) => $options.generateReport && $options.generateReport(...args)),
    p: $data.fullScreenDatePopup ? 1 : "",
    q: common_vendor.sr("datePopup", "9e269336-2"),
    r: common_vendor.p({
      type: "bottom",
      ["safe-area"]: false
    }),
    s: common_vendor.p({
      status: "loading"
    }),
    t: common_vendor.sr("loadingPopup", "9e269336-3"),
    v: common_vendor.p({
      type: "center"
    })
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-9e269336"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/ai-report/ai-report.js.map
