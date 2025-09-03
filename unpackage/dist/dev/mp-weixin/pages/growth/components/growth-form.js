"use strict";
const common_vendor = require("../../../common/vendor.js");
const _sfc_main = {
  name: "GrowthForm",
  props: {
    recordTypes: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      formData: {},
      recordDate: ""
    };
  },
  computed: {
    canSave() {
      const hasValidData = Object.values(this.formData).some(
        (value) => value !== null && value !== void 0 && value !== ""
      );
      return hasValidData && this.recordDate;
    }
  },
  watch: {
    recordTypes: {
      handler(newTypes) {
        this.initFormData(newTypes);
      },
      immediate: true
    }
  },
  mounted() {
    const today = /* @__PURE__ */ new Date();
    this.recordDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  },
  methods: {
    initFormData(types) {
      const data = {};
      types.forEach((type) => {
        data[type.key] = "";
      });
      this.formData = data;
    },
    onDateChange(key, e) {
      this.formData[key] = e.detail.value;
    },
    onRecordDateChange(e) {
      this.recordDate = e.detail.value;
    },
    saveRecord() {
      if (!this.canSave) {
        common_vendor.index.showToast({
          title: "请填写记录数据",
          icon: "none"
        });
        return;
      }
      const records = {};
      Object.keys(this.formData).forEach((key) => {
        const value = this.formData[key];
        if (value !== null && value !== void 0 && value !== "") {
          const type = this.recordTypes.find((t) => t.key === key);
          if (type && type.input_type === "number") {
            records[key] = parseFloat(value);
          } else {
            records[key] = value;
          }
        }
      });
      if (Object.keys(records).length === 0) {
        common_vendor.index.showToast({
          title: "请至少填写一项数据",
          icon: "none"
        });
        return;
      }
      const recordData = {
        records,
        date: this.recordDate
      };
      this.$emit("save", recordData);
      this.initFormData(this.recordTypes);
      const today = /* @__PURE__ */ new Date();
      this.recordDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.f($props.recordTypes, (type, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(type.label),
        b: type.input_type === "number"
      }, type.input_type === "number" ? {
        c: `请输入${type.label}`,
        d: $data.formData[type.key],
        e: common_vendor.o(common_vendor.m(($event) => $data.formData[type.key] = $event.detail.value, {
          number: true
        }), type.key)
      } : type.input_type === "text" ? {
        g: `请输入${type.label}`,
        h: $data.formData[type.key],
        i: common_vendor.o(($event) => $data.formData[type.key] = $event.detail.value, type.key)
      } : type.input_type === "date" ? {
        k: common_vendor.t($data.formData[type.key] || `请选择${type.label}`),
        l: $data.formData[type.key],
        m: common_vendor.o(($event) => $options.onDateChange(type.key, $event), type.key)
      } : {}, {
        f: type.input_type === "text",
        j: type.input_type === "date",
        n: common_vendor.t(type.unit),
        o: type.key
      });
    }),
    b: common_vendor.t($data.recordDate || "请选择日期"),
    c: $data.recordDate,
    d: common_vendor.o((...args) => $options.onRecordDateChange && $options.onRecordDateChange(...args)),
    e: !$options.canSave,
    f: common_vendor.o((...args) => $options.saveRecord && $options.saveRecord(...args))
  };
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-cda18803"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/growth/components/growth-form.js.map
