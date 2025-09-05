"use strict";
const common_vendor = require("../../common/vendor.js");
const mock_mockData = require("../../mock/mock-data.js");
const apis_image = require("../../apis/image.js");
const common_config = require("../../common/config.js");
const common_assets = require("../../common/assets.js");
const SHARE_IMAGE_CLEANUP_DELAY_MS = common_config.CONFIG.shareImageCleanupDelayMs;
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
  onNavigationBarButtonTap(e) {
    if (e.index === 0) {
      this.shareReport();
    }
  },
  computed: {
    htmlContent() {
      if (!this.report || !this.report.content)
        return "";
      return this.markdownToHtml(this.report.content);
    }
  },
  methods: {
    back() {
      common_vendor.index.navigateBack();
    },
    loadReport() {
      this.loading = true;
      setTimeout(() => {
        const report = mock_mockData.mockAiReports.find((r) => r._id === this.reportId);
        if (report) {
          this.report = report;
          common_vendor.index.setNavigationBarTitle({
            title: "报告详情"
          });
        } else {
          common_vendor.index.showToast({
            title: "报告不存在",
            icon: "error"
          });
        }
        this.loading = false;
      }, 500);
    },
    markdownToHtml(md) {
      if (!md)
        return "";
      const lines = md.split(/\r?\n/);
      const htmlParts = [];
      let inUl = false;
      let inOl = false;
      const pushCloseLists = () => {
        if (inUl) {
          htmlParts.push("</ul>");
          inUl = false;
        }
        if (inOl) {
          htmlParts.push("</ol>");
          inOl = false;
        }
      };
      lines.forEach((rawLine) => {
        const line = rawLine.trim();
        if (!line) {
          pushCloseLists();
          return;
        }
        if (/^###\s+/.test(line)) {
          pushCloseLists();
          htmlParts.push(`<h3>${this.inlineMarkdown(line.replace(/^###\s+/, ""))}</h3>`);
          return;
        }
        if (/^##\s+/.test(line)) {
          pushCloseLists();
          htmlParts.push(`<h2>${this.inlineMarkdown(line.replace(/^##\s+/, ""))}</h2>`);
          return;
        }
        if (/^#\s+/.test(line)) {
          pushCloseLists();
          htmlParts.push(`<h1>${this.inlineMarkdown(line.replace(/^#\s+/, ""))}</h1>`);
          return;
        }
        if (/^\d+\.\s+/.test(line)) {
          if (!inOl) {
            pushCloseLists();
            htmlParts.push("<ol>");
            inOl = true;
          }
          const item = line.replace(/^\d+\.\s+/, "");
          htmlParts.push(`<li>${this.inlineMarkdown(item)}</li>`);
          return;
        }
        if (/^[-*]\s+/.test(line)) {
          if (!inUl) {
            pushCloseLists();
            htmlParts.push("<ul>");
            inUl = true;
          }
          const item = line.replace(/^[-*]\s+/, "");
          htmlParts.push(`<li>${this.inlineMarkdown(item)}</li>`);
          return;
        }
        pushCloseLists();
        htmlParts.push(`<p>${this.inlineMarkdown(line)}</p>`);
      });
      pushCloseLists();
      return htmlParts.join("\n");
    },
    inlineMarkdown(text) {
      if (!text)
        return "";
      let t = text;
      t = t.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
      t = t.replace(/!\[(.*?)\]\((.*?)\)/g, '<img alt="$1" src="$2"/>');
      t = t.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2">$1</a>');
      return t;
    },
    formatDate(dateStr) {
      const date = new Date(dateStr);
      return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
    },
    formatDateRange(startDate, endDate) {
      return `${this.formatDate(startDate)} 至 ${this.formatDate(endDate)}`;
    },
    shareReport() {
      common_vendor.index.showLoading({ title: "正在生成图片..." });
      const useApi = common_config.CONFIG && typeof common_config.CONFIG.enableImageApi === "boolean" ? common_config.CONFIG.enableImageApi : false;
      try {
        if (common_config.CONFIG && common_config.CONFIG.debug && common_config.CONFIG.debug.enableImageApiDebug)
          common_vendor.index.__f__("log", "at pages/ai-report/report-detail.vue:201", "[share] useApi=", useApi);
      } catch (e) {
      }
      const task = useApi ? this.generateImageBase64ByApi().then((base64) => this.base64ToTempFile(base64)) : this.generateLongImage();
      task.then((path) => new Promise((resolve) => {
        if (common_vendor.wx$1.showShareImageMenu) {
          common_vendor.wx$1.showShareImageMenu({ path, success: () => resolve(path), fail: () => resolve(path) });
        } else {
          common_vendor.index.showShareMenu({ withShareTicket: true, menus: ["shareAppMessage", "shareTimeline"] });
          resolve(null);
        }
      })).then(async (path) => {
        if (path) {
          await this.delay(SHARE_IMAGE_CLEANUP_DELAY_MS);
          this.safeDeleteFile(path);
        }
      }).catch(async () => {
        common_vendor.index.showToast({ title: "生成失败，使用本地生成", icon: "none" });
        const path = await this.generateLongImage().catch(() => null);
        if (path) {
          if (common_vendor.wx$1.showShareImageMenu) {
            common_vendor.wx$1.showShareImageMenu({ path });
            await this.delay(SHARE_IMAGE_CLEANUP_DELAY_MS);
            this.safeDeleteFile(path);
          } else {
            common_vendor.index.showShareMenu({ withShareTicket: true, menus: ["shareAppMessage", "shareTimeline"] });
          }
        }
      }).finally(() => {
        common_vendor.index.hideLoading();
      });
    },
    downloadReport() {
      common_vendor.index.showLoading({ title: "正在生成图片..." });
      const useApi = common_config.CONFIG && typeof common_config.CONFIG.enableImageApi === "boolean" ? common_config.CONFIG.enableImageApi : false;
      try {
        if (common_config.CONFIG && common_config.CONFIG.debug && common_config.CONFIG.debug.enableImageApiDebug)
          common_vendor.index.__f__("log", "at pages/ai-report/report-detail.vue:243", "[download] useApi=", useApi);
      } catch (e) {
      }
      const task = useApi ? this.generateImageBase64ByApi().then((base64) => this.base64ToTempFile(base64)) : this.generateLongImage();
      task.then((path) => new Promise((resolve) => {
        common_vendor.index.saveImageToPhotosAlbum({
          filePath: path,
          success: () => {
            common_vendor.index.showToast({ title: "已保存到相册", icon: "success" });
            resolve(path);
          },
          fail: (err) => {
            if (err.errMsg && err.errMsg.includes("auth deny")) {
              common_vendor.index.showModal({ title: "需要授权", content: "请允许保存到相册权限后重试", success: (res) => {
                if (res.confirm) {
                  common_vendor.index.openSetting({});
                }
              } });
            } else {
              this.showFriendlyError(err, "保存失败");
            }
            resolve(path);
          }
        });
      })).then((path) => {
        if (path)
          this.safeDeleteFile(path);
      }).catch(() => {
        return this.generateLongImage().then((path) => new Promise((resolve) => {
          common_vendor.index.saveImageToPhotosAlbum({ filePath: path, success: () => {
            common_vendor.index.showToast({ title: "已保存到相册", icon: "success" });
            resolve(path);
          }, fail: () => {
            common_vendor.index.showToast({ title: "保存失败", icon: "none" });
            resolve(path);
          } });
        })).then((path) => {
          if (path)
            this.safeDeleteFile(path);
        });
      }).finally(() => {
        common_vendor.index.hideLoading();
      });
    },
    generateLongImage() {
      return new Promise((resolve, reject) => {
        const sys = common_vendor.index.getSystemInfoSync();
        const dpr = Math.min(sys.pixelRatio || 1, 3);
        const pageWidth = sys.windowWidth;
        const padding = 24;
        const query = common_vendor.index.createSelectorQuery().in(this);
        query.select("#reportCanvas").fields({ node: true, size: true }).exec((res) => {
          const canvas = res && res[0] && res[0].node;
          if (!canvas) {
            reject(new Error("no canvas"));
            return;
          }
          const ctx = canvas.getContext("2d");
          const drawWidth = pageWidth;
          const width = drawWidth * dpr;
          const titleFont = 22;
          const metaFont = 14;
          const textFont = 16;
          canvas.width = width;
          canvas.height = 10;
          ctx.scale(dpr, dpr);
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, drawWidth, 10);
          ctx.fillStyle = "#333";
          ctx.font = `${titleFont}px sans-serif`;
          const titleLines = this.wrapText(ctx, this.report ? this.report.title : "", drawWidth - padding * 2);
          let y = 40;
          y += titleLines.length * (titleFont * 1.4);
          y += 10;
          ctx.font = `${metaFont}px sans-serif`;
          const meta1 = this.formatDate(this.report.create_date);
          const meta2 = this.report.start_date && this.report.end_date ? this.formatDateRange(this.report.start_date, this.report.end_date) : "";
          y += metaFont * 1.6;
          if (meta2)
            y += metaFont * 1.6;
          y += 24;
          ctx.font = `${textFont}px sans-serif`;
          const md = this.report && this.report.content ? this.report.content : "";
          const paragraphs = md.split(/\r?\n\r?\n/);
          let contentHeight = 0;
          paragraphs.forEach((p) => {
            let font = textFont;
            if (/^###\s+/.test(p))
              font = 18;
            else if (/^##\s+/.test(p))
              font = 20;
            else if (/^#\s+/.test(p))
              font = 22;
            ctx.font = `${font}px sans-serif`;
            const text = p.replace(/^#{1,3}\s+/, "");
            const lines = this.wrapText(ctx, text, drawWidth - padding * 2);
            contentHeight += lines.length * (font * 1.6) + 8;
          });
          const totalHeight = y + contentHeight + 40;
          canvas.height = totalHeight * dpr;
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.scale(dpr, dpr);
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, drawWidth, totalHeight);
          ctx.fillStyle = "#333";
          ctx.font = `${titleFont}px sans-serif`;
          let drawY = 40;
          titleLines.forEach((line) => {
            ctx.fillText(line, padding, drawY);
            drawY += titleFont * 1.4;
          });
          ctx.font = `${metaFont}px sans-serif`;
          ctx.fillStyle = "#888";
          ctx.fillText(meta1, padding, drawY + 10);
          drawY += metaFont * 1.6;
          if (meta2) {
            ctx.fillText(meta2, padding, drawY);
            drawY += metaFont * 1.6;
          }
          drawY += 24;
          ctx.fillStyle = "#333";
          const paragraphs2 = md.split(/\r?\n\r?\n/);
          paragraphs2.forEach((p) => {
            let font = textFont;
            if (/^###\s+/.test(p))
              font = 18;
            else if (/^##\s+/.test(p))
              font = 20;
            else if (/^#\s+/.test(p))
              font = 22;
            ctx.font = `${font}px sans-serif`;
            const text = p.replace(/^#{1,3}\s+/, "");
            const lines = this.wrapText(ctx, text, drawWidth - padding * 2);
            lines.forEach((line) => {
              ctx.fillText(line, padding, drawY);
              drawY += font * 1.6;
            });
            drawY += 8;
          });
          common_vendor.wx$1.canvasToTempFilePath({
            canvas,
            success: (r) => resolve(r.tempFilePath),
            fail: reject
          });
        });
      });
    },
    wrapText(ctx, text, maxWidth) {
      const words = text.split("");
      let line = "";
      const lines = [];
      for (let i = 0; i < words.length; i++) {
        const testLine = line + words[i];
        const m = ctx.measureText(testLine).width;
        if (m > maxWidth && i > 0) {
          lines.push(line);
          line = words[i];
        } else {
          line = testLine;
        }
      }
      if (line)
        lines.push(line);
      return lines;
    },
    generateImageBase64ByApi() {
      const dt = this.formatDate(this.report.create_date);
      const html = this.htmlContent || "";
      const textCountNum = (this.report.content || "").replace(/[#$*\[\]()]/g, "").length;
      const mode = common_config.CONFIG && common_config.CONFIG.imageApiPayloadMode ? common_config.CONFIG.imageApiPayloadMode : "simple";
      try {
        if (common_config.CONFIG && common_config.CONFIG.debug && common_config.CONFIG.debug.enableImageApiDebug)
          common_vendor.index.__f__("log", "at pages/ai-report/report-detail.vue:391", "[imageApi] build payload", { dt, title: this.report.title, textCountNum, mode });
      } catch (e) {
      }
      const payload = mode === "simple" ? { dt, htmlcontent: html, title: this.report.title } : apis_image.buildImageCardPayload({ date: dt, titleHtml: `<p>${this.report.title}</p>`, contentHtml: html, textCountNum });
      return apis_image.generateImageBase64(payload);
    },
    base64ToTempFile(base64) {
      return new Promise((resolve, reject) => {
        const fsm = common_vendor.wx$1.getFileSystemManager();
        const filePath = `${common_vendor.wx$1.env.USER_DATA_PATH}/report-${Date.now()}.png`;
        const data = (base64 || "").replace(/^data:image\/\w+;base64,/, "");
        fsm.writeFile({ filePath, data, encoding: "base64", success: () => resolve(filePath), fail: reject });
      });
    },
    safeDeleteFile(path) {
      try {
        common_vendor.wx$1.getFileSystemManager().unlink({ filePath: path, fail: () => {
        } });
      } catch (e) {
      }
    },
    delay(ms) {
      return new Promise((r) => setTimeout(r, ms));
    },
    showFriendlyError(err, fallback) {
      const msg = err && err.errMsg && err.errMsg.indexOf("request:fail") > -1 ? "网络异常，请稍后重试" : fallback || "发生错误，请稍后重试";
      common_vendor.index.showToast({ title: msg, icon: "none" });
    }
  },
  onShareAppMessage() {
    return {
      title: this.report ? this.report.title : "成长报告",
      path: `/pages/ai-report/report-detail?id=${this.reportId}`,
      imageUrl: "/static/logo.png"
    };
  },
  onShareTimeline() {
    return {
      title: this.report ? this.report.title : "成长报告",
      query: `id=${this.reportId}`,
      imageUrl: "/static/logo.png"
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
    l: $options.htmlContent
  }) : {
    m: common_assets._imports_0,
    n: common_vendor.o((...args) => $options.loadReport && $options.loadReport(...args))
  }, {
    c: $data.report,
    o: $data.report
  }, $data.report ? {
    p: common_vendor.p({
      type: "download",
      size: "20",
      color: "#7B68EE"
    }),
    q: common_vendor.o((...args) => $options.downloadReport && $options.downloadReport(...args)),
    r: common_vendor.p({
      type: "redo",
      size: "20",
      color: "#fff"
    }),
    s: common_vendor.o((...args) => $options.shareReport && $options.shareReport(...args))
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-28aa9bb1"]]);
_sfc_main.__runtimeHooks = 6;
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/ai-report/report-detail.js.map
