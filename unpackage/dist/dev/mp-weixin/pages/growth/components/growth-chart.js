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
      activeType: "height",
      // 默认显示身高
      activeTabIndex: 0
    };
  },
  computed: {
    tabsBgStyle() {
      const left = this.activeTabIndex * 100;
      return {
        transform: `translateX(${left}%)`
      };
    },
    availableTypes() {
      if (!this.recordTypes || !Array.isArray(this.recordTypes)) {
        return [];
      }
      return this.recordTypes.filter(
        (type) => this.records.some((record) => record.records && record.records[type.key] !== void 0)
      );
    },
    chartData() {
      if (!this.records || this.records.length === 0)
        return [];
      return this.records.filter((record) => record.records && record.records[this.activeType] !== void 0).map((record) => ({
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
  watch: {
    activeType(newType) {
      const index = this.availableTypes.findIndex((t) => t.key === newType);
      if (index !== -1) {
        this.activeTabIndex = index;
      }
    },
    availableTypes: {
      handler(newTypes) {
        if (newTypes.length > 0 && !newTypes.some((t) => t.key === this.activeType)) {
          this.activeType = newTypes[0].key;
          this.activeTabIndex = 0;
        }
      },
      immediate: true
    }
  },
  mounted() {
    if (this.availableTypes.length > 0) {
      const initialType = this.availableTypes[0].key;
      if (this.activeType !== initialType) {
        this.activeType = initialType;
      }
      this.activeTabIndex = this.availableTypes.findIndex((t) => t.key === this.activeType);
    }
  },
  methods: {
    switchChart(typeKey, index) {
      this.activeType = typeKey;
      this.activeTabIndex = index;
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
        return {
          display: "none"
        };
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
          const prevPoint = this.chartData[index - 1];
          const prevXPercent = this.chartData.length > 1 ? (index - 1) / (this.chartData.length - 1) * 100 : 50;
          const prevYPercent = range > 0 ? (prevPoint.value - min) / range * 80 + 10 : 50;
          const prevY = 100 - prevYPercent;
          const cp1x = prevXPercent + (x - prevXPercent) / 3;
          const cp1y = prevY;
          const cp2x = x - (x - prevXPercent) / 3;
          const cp2y = y;
          path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x} ${y}`;
        }
      });
      return {
        background: `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path d='${path}' stroke='%237B68EE' stroke-width='2' fill='none'/></svg>")`,
        backgroundSize: "100% 100%",
        backgroundRepeat: "no-repeat"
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
    b: common_assets._imports_0
  } : {
    c: common_vendor.s($options.tabsBgStyle),
    d: common_vendor.f($options.availableTypes, (type, index, i0) => {
      return {
        a: common_vendor.t(type.label),
        b: type.key,
        c: $data.activeType === type.key ? 1 : "",
        d: common_vendor.o(($event) => $options.switchChart(type.key, index), type.key)
      };
    }),
    e: common_vendor.t($options.getCurrentTypeLabel()),
    f: common_vendor.s($options.getSmoothLineStyle()),
    g: common_vendor.f($options.chartData, (point, index, i0) => {
      return {
        a: index,
        b: common_vendor.s($options.getPointStyle(point, index))
      };
    }),
    h: common_vendor.f($options.chartData, (point, k0, i0) => {
      return {
        a: common_vendor.t($options.formatXAxisDate(point.date)),
        b: point.date
      };
    }),
    i: common_vendor.t($options.latestValue),
    j: common_vendor.t($options.getCurrentTypeUnit()),
    k: common_vendor.t($options.growthValue >= 0 ? "+" : ""),
    l: common_vendor.t($options.growthValue),
    m: common_vendor.t($options.getCurrentTypeUnit()),
    n: $options.growthValue >= 0 ? 1 : "",
    o: $options.growthValue < 0 ? 1 : "",
    p: common_vendor.t($options.chartData.length)
  });
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-34b16cda"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/growth/components/growth-chart.js.map
