"use strict";
const common_vendor = require("../../common/vendor.js");
const mock_mockData = require("../../mock/mock-data.js");
const GrowthForm = () => "./components/growth-form.js";
const GrowthChart = () => "./components/growth-chart.js";
const _sfc_main = {
  name: "GrowthPage",
  components: {
    GrowthForm,
    GrowthChart
  },
  data() {
    return {
      recordTypes: [],
      records: [],
      rightOptions: [
        {
          text: "修改",
          style: {
            backgroundColor: "#007aff",
            color: "#fff"
          }
        },
        {
          text: "删除",
          style: {
            backgroundColor: "#dd524d",
            color: "#fff"
          }
        }
      ]
    };
  },
  onLoad() {
    this.loadMockData();
  },
  methods: {
    goHome() {
      common_vendor.index.navigateTo({
        url: "/pages/home/home"
      });
    },
    loadMockData() {
      this.recordTypes = mock_mockData.mockGrowthTypes;
      this.records = mock_mockData.mockGrowthRecords.sort(
        (a, b) => new Date(b.record_date) - new Date(a.record_date)
      );
    },
    saveRecord(recordData) {
      const newRecord = {
        _id: "record_" + Date.now(),
        baby_id: "baby_001",
        user_id: "user_001",
        records: recordData.records,
        record_date: recordData.date
      };
      this.records.unshift(newRecord);
      this.records.sort(
        (a, b) => new Date(b.record_date) - new Date(a.record_date)
      );
      common_vendor.index.showToast({
        title: "保存成功",
        icon: "success"
      });
    },
    onSwipeClick(e) {
      const { index, content } = e;
      const record = this.records[content.index];
      if (index === 0) {
        this.editRecord(record);
      } else if (index === 1) {
        this.deleteRecord(record);
      }
    },
    editRecord(record) {
      common_vendor.index.showToast({
        title: "编辑功能开发中",
        icon: "none"
      });
    },
    deleteRecord(record) {
      common_vendor.index.showModal({
        title: "确认删除",
        content: "确定要删除这条记录吗？",
        success: (res) => {
          if (res.confirm) {
            const index = this.records.findIndex((item) => item._id === record._id);
            if (index > -1) {
              this.records.splice(index, 1);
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
    getTypeLabelByKey(key) {
      const type = this.recordTypes.find((t) => t.key === key);
      return type ? type.label : key;
    },
    getTypeUnitByKey(key) {
      const type = this.recordTypes.find((t) => t.key === key);
      return type ? type.unit : "";
    }
  }
};
if (!Array) {
  const _easycom_uni_icons2 = common_vendor.resolveComponent("uni-icons");
  const _component_growth_form = common_vendor.resolveComponent("growth-form");
  const _component_growth_chart = common_vendor.resolveComponent("growth-chart");
  const _component_uni_swipe_action_item = common_vendor.resolveComponent("uni-swipe-action-item");
  (_easycom_uni_icons2 + _component_growth_form + _component_growth_chart + _component_uni_swipe_action_item)();
}
const _easycom_uni_icons = () => "../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";
if (!Math) {
  _easycom_uni_icons();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.p({
      type: "home",
      size: "24",
      color: "#fff"
    }),
    b: common_vendor.o((...args) => $options.goHome && $options.goHome(...args)),
    c: common_vendor.o($options.saveRecord),
    d: common_vendor.p({
      ["record-types"]: $data.recordTypes
    }),
    e: common_vendor.p({
      records: $data.records,
      ["record-types"]: $data.recordTypes
    }),
    f: common_vendor.f($data.records, (record, k0, i0) => {
      return {
        a: common_vendor.t($options.formatDate(record.record_date)),
        b: common_vendor.f(record.records, (value, key, i1) => {
          return {
            a: common_vendor.t($options.getTypeLabelByKey(key)),
            b: common_vendor.t(value),
            c: common_vendor.t($options.getTypeUnitByKey(key)),
            d: key
          };
        }),
        c: record._id,
        d: common_vendor.o($options.onSwipeClick, record._id),
        e: "2b0049fa-3-" + i0
      };
    }),
    g: common_vendor.p({
      ["right-options"]: $data.rightOptions
    })
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-2b0049fa"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/growth/growth.js.map
