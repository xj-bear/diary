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
    endDate() {
      const today = /* @__PURE__ */ new Date();
      return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    },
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
if (!Array) {
  const _easycom_uni_icons2 = common_vendor.resolveComponent("uni-icons");
  _easycom_uni_icons2();
}
const _easycom_uni_icons = () => "../../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";
if (!Math) {
  _easycom_uni_icons();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: $data.formData.height,
    b: common_vendor.o(common_vendor.m(($event) => $data.formData.height = $event.detail.value, {
      number: true
    })),
    c: $data.formData.weight,
    d: common_vendor.o(common_vendor.m(($event) => $data.formData.weight = $event.detail.value, {
      number: true
    })),
    e: common_vendor.t($data.recordDate || "请选择日期"),
    f: common_vendor.p({
      type: "calendar",
      size: "20",
      color: "#888"
    }),
    g: $data.recordDate,
    h: common_vendor.o((...args) => $options.onRecordDateChange && $options.onRecordDateChange(...args)),
    i: $options.endDate,
    j: !$options.canSave,
    k: common_vendor.o((...args) => $options.saveRecord && $options.saveRecord(...args))
  };
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-cda18803"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/growth/components/growth-form.js.map
