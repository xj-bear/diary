"use strict";
const common_vendor = require("../../../common/vendor.js");
const common_assets = require("../../../common/assets.js");
const _sfc_main = {
  name: "GrowthChart",
  props: {
    records: {
      type: Array,
      default: () => []
    },
    recordTypes: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      activeType: "height"
      // 默认显示身高
    };
  },
  computed: {
    availableTypes() {
      return this.recordTypes.filter(
        (type) => this.records.some((record) => record.records[type.key] !== void 0)
      );
    },
    chartData() {
      return this.records.filter((record) => record.records[this.activeType] !== void 0).map((record) => ({
        date: record.record_date,
        value: record.records[this.activeType]
      })).sort((a, b) => new Date(a.date) - new Date(b.date));
    },
    latestValue() {
      return this.chartData.length > 0 ? this.chartData[this.chartData.length - 1].value : 0;
    },
    growthValue() {
      if (this.chartData.length < 2)
        return 0;
      const first = this.chartData[0].value;
      const last = this.chartData[this.chartData.length - 1].value;
      return parseFloat((last - first).toFixed(1));
    },
    yAxisValues() {
      if (this.chartData.length === 0)
        return [];
      const values = this.chartData.map((d) => d.value);
      const min = Math.min(...values);
      const max = Math.max(...values);
      const range = max - min;
      const padding = range * 0.1;
      const minY = Math.max(0, min - padding);
      const maxY = max + padding;
      const step = (maxY - minY) / 4;
      return Array.from(
        { length: 5 },
        (_, i) => parseFloat((maxY - i * step).toFixed(1))
      );
    }
  },
  mounted() {
    if (this.availableTypes.length > 0) {
      this.activeType = this.availableTypes[0].key;
    }
  },
  methods: {
    switchChart(typeKey) {
      this.activeType = typeKey;
    },
    getCurrentTypeLabel() {
      const type = this.recordTypes.find((t) => t.key === this.activeType);
      return type ? type.label : "";
    },
    getCurrentTypeUnit() {
      const type = this.recordTypes.find((t) => t.key === this.activeType);
      return type ? type.unit : "";
    },
    getPointStyle(point, index) {
      const total = this.chartData.length;
      const xPercent = total > 1 ? index / (total - 1) * 100 : 50;
      const values = this.chartData.map((d) => d.value);
      const min = Math.min(...values);
      const max = Math.max(...values);
      const range = max - min || 1;
      const yPercent = range > 0 ? (point.value - min) / range * 80 + 10 : 50;
      return {
        left: `${xPercent}%`,
        bottom: `${yPercent}%`
      };
    },
    getSmoothLineStyle() {
      if (this.chartData.length < 2)
        return { display: "none" };
      const values = this.chartData.map((d) => d.value);
      const min = Math.min(...values);
      const max = Math.max(...values);
      const range = max - min || 1;
      let path = "";
      this.chartData.forEach((point, index) => {
        const xPercent = this.chartData.length > 1 ? index / (this.chartData.length - 1) * 100 : 50;
        const yPercent = range > 0 ? (point.value - min) / range * 80 + 10 : 50;
        const x = xPercent;
        const y = 100 - yPercent;
        if (index === 0) {
          path += `M ${x} ${y}`;
        } else {
          const prevX = this.chartData.length > 1 ? (index - 1) / (this.chartData.length - 1) * 100 : 50;
          const controlX = (prevX + x) / 2;
          path += ` Q ${controlX} ${y} ${x} ${y}`;
        }
      });
      return {
        background: `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='${path}' stroke='%236C5CE7' stroke-width='2' fill='none'/></svg>")`,
        backgroundSize: "100% 100%",
        backgroundRepeat: "no-repeat",
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: "none"
      };
    },
    formatXAxisDate(dateStr) {
      const date = new Date(dateStr);
      return `${date.getMonth() + 1}/${date.getDate()}`;
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $props.records.length === 0
  }, $props.records.length === 0 ? {
    b: common_assets._imports_0$3
  } : {
    c: common_vendor.f($options.availableTypes, (type, k0, i0) => {
      return {
        a: common_vendor.t(type.label),
        b: type.key,
        c: $data.activeType === type.key ? 1 : "",
        d: common_vendor.o(($event) => $options.switchChart(type.key), type.key)
      };
    }),
    d: common_vendor.t($options.getCurrentTypeLabel()),
    e: common_vendor.f($options.yAxisValues, (value, k0, i0) => {
      return {
        a: common_vendor.t(value),
        b: value
      };
    }),
    f: common_vendor.t($options.getCurrentTypeUnit()),
    g: common_vendor.s($options.getSmoothLineStyle()),
    h: common_vendor.f($options.chartData, (point, index, i0) => {
      return {
        a: common_vendor.t(point.value),
        b: index,
        c: common_vendor.s($options.getPointStyle(point, index))
      };
    }),
    i: common_vendor.f($options.chartData, (point, k0, i0) => {
      return {
        a: common_vendor.t($options.formatXAxisDate(point.date)),
        b: point.date
      };
    }),
    j: common_vendor.t($options.latestValue),
    k: common_vendor.t($options.getCurrentTypeUnit()),
    l: common_vendor.t($options.growthValue > 0 ? "+" : ""),
    m: common_vendor.t($options.growthValue),
    n: common_vendor.t($options.getCurrentTypeUnit()),
    o: $options.growthValue > 0 ? 1 : "",
    p: $options.growthValue < 0 ? 1 : "",
    q: common_vendor.t($options.chartData.length)
  });
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-34b16cda"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/growth/components/growth-chart.js.map
