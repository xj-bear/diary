"use strict";
const common_vendor = require("../../common/vendor.js");
const mock_mockData = require("../../mock/mock-data.js");
const _sfc_main = {
  name: "Homepage",
  data() {
    return {
      babyInfo: {},
      quickActions: [{
        id: "diary",
        title: "写日记",
        subtitle: "记录美好时光",
        icon: "/static/tabbar/diary-active.png",
        // 使用设计稿中的图标
        color: "#D4F7E8",
        path: "/pages/diary/create-diary"
      }, {
        id: "quote",
        title: "记语录",
        subtitle: "童言稚语",
        icon: "/static/tabbar/growth-active.png",
        // 借用图标
        color: "#E0F3FF",
        path: "/pages/diary/diary?tab=quote"
      }, {
        id: "growth",
        title: "成长记录",
        subtitle: "身高体重",
        icon: "/static/tabbar/ai-report-active.png",
        // 借用图标
        color: "#FFF6D1",
        path: "/pages/growth/growth"
      }, {
        id: "report",
        title: "AI报告",
        subtitle: "智能分析",
        icon: "/static/tabbar/profile-active.png",
        // 借用图标
        color: "#F0EAFE",
        path: "/pages/ai-report/ai-report"
      }],
      todayStats: {
        diaries: 2,
        quotes: 1,
        growth: 0
      },
      recentActivities: [{
        id: 1,
        title: "今天学会了新儿歌《小星星》",
        time: "2024-01-15T10:30:00.000Z",
        icon: "/static/tabbar/diary.png",
        bgColor: "#FFF0E1",
        type: "diary"
      }, {
        id: 2,
        title: "“妈妈，我长大了要当太阳”",
        time: "2024-01-15T18:30:00.000Z",
        icon: "/static/tabbar/growth.png",
        bgColor: "#E0F3FF",
        type: "quote"
      }, {
        id: 3,
        title: "身高测量：95.5cm",
        time: "2024-01-15T09:00:00.000Z",
        icon: "/static/tabbar/ai-report.png",
        bgColor: "#D4F7E8",
        type: "growth"
      }]
    };
  },
  onLoad() {
    this.loadData();
  },
  methods: {
    loadData() {
      this.babyInfo = {
        ...mock_mockData.mockBabyInfo
      };
    },
    getGreeting() {
      const hour = (/* @__PURE__ */ new Date()).getHours();
      if (hour < 6)
        return "夜深了";
      if (hour < 9)
        return "早上好";
      if (hour < 12)
        return "上午好";
      if (hour < 14)
        return "中午好";
      if (hour < 18)
        return "下午好";
      if (hour < 22)
        return "晚上好";
      return "夜深了";
    },
    formatAge(dob) {
      if (!dob)
        return "请设置出生日期";
      const birthDate = new Date(dob);
      const now = /* @__PURE__ */ new Date();
      let years = now.getFullYear() - birthDate.getFullYear();
      let months = now.getMonth() - birthDate.getMonth();
      if (months < 0) {
        years -= 1;
        months += 12;
      }
      if (years > 0) {
        return `${years}岁${months > 0 ? months + "个月" : ""}`;
      } else {
        return `${months}个月`;
      }
    },
    formatTime(timeStr) {
      const time = new Date(timeStr);
      const now = /* @__PURE__ */ new Date();
      const diff = now - time;
      const days = Math.floor(diff / 864e5);
      if (days > 0)
        return `${days}天前`;
      const hours = Math.floor(diff / 36e5);
      if (hours > 0)
        return `${hours}小时前`;
      const minutes = Math.floor(diff / 6e4);
      if (minutes > 0)
        return `${minutes}分钟前`;
      return "刚刚";
    },
    navigateToAction(action) {
      if (!action || !action.path) {
        common_vendor.index.__f__("error", "at pages/home/home.vue:214", "Invalid action:", action);
        return;
      }
      const path = action.path;
      const tabBarPaths = [
        "/pages/home/home",
        "/pages/diary/diary",
        "/pages/growth/growth",
        "/pages/ai-report/ai-report",
        "/pages/profile/profile"
      ];
      const basePath = path.split("?")[0];
      if (tabBarPaths.includes(basePath)) {
        if (path.includes("?tab=quote")) {
          common_vendor.index.setStorageSync("diary_active_tab", "quote");
        }
        common_vendor.index.switchTab({
          url: basePath
        });
      } else {
        common_vendor.index.navigateTo({
          url: path
        });
      }
    },
    viewActivity(activity) {
      const pageMap = {
        diary: "/pages/diary/diary",
        quote: "/pages/diary/diary",
        growth: "/pages/growth/growth"
      };
      if (pageMap[activity.type]) {
        common_vendor.index.switchTab({
          url: pageMap[activity.type]
        });
      }
    },
    enterMainApp() {
      common_vendor.index.switchTab({
        url: "/pages/diary/diary"
      });
    }
  }
};
if (!Array) {
  const _easycom_uni_icons2 = common_vendor.resolveComponent("uni-icons");
  _easycom_uni_icons2();
}
const _easycom_uni_icons = () => "../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";
if (!Math) {
  _easycom_uni_icons();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.t($options.getGreeting()),
    b: $data.babyInfo.avatar || "/static/images/default-avatar.png",
    c: common_vendor.t($data.babyInfo.nickname || "小芝麻"),
    d: common_vendor.t($options.formatAge($data.babyInfo.dob)),
    e: common_vendor.p({
      type: "star-filled",
      size: "20",
      color: "#FFC94D"
    }),
    f: common_vendor.f($data.quickActions, (action, k0, i0) => {
      return {
        a: common_vendor.t(action.title),
        b: common_vendor.t(action.subtitle),
        c: action.icon,
        d: action.id,
        e: action.color,
        f: common_vendor.o(($event) => $options.navigateToAction(action), action.id)
      };
    }),
    g: common_vendor.p({
      type: "calendar",
      size: "20",
      color: "#8C8C8C"
    }),
    h: common_vendor.t($data.todayStats.diaries),
    i: common_vendor.t($data.todayStats.quotes),
    j: common_vendor.t($data.todayStats.growth),
    k: common_vendor.p({
      type: "notification",
      size: "20",
      color: "#8C8C8C"
    }),
    l: $data.recentActivities.length === 0
  }, $data.recentActivities.length === 0 ? {} : {}, {
    m: common_vendor.f($data.recentActivities, (activity, k0, i0) => {
      return {
        a: activity.icon,
        b: activity.bgColor,
        c: common_vendor.t(activity.title),
        d: common_vendor.t($options.formatTime(activity.time)),
        e: activity.id,
        f: common_vendor.o(($event) => $options.viewActivity(activity), activity.id)
      };
    }),
    n: common_vendor.p({
      type: "arrowright",
      size: "20",
      color: "#fff"
    }),
    o: common_vendor.o((...args) => $options.enterMainApp && $options.enterMainApp(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-07e72d3c"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/home/home.js.map
