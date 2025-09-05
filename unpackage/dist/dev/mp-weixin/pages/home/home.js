"use strict";
const common_vendor = require("../../common/vendor.js");
const mock_mockData = require("../../mock/mock-data.js");
const _sfc_main = {
  name: "Homepage",
  data() {
    return {
      babyInfo: {},
      quickActions: [
        {
          id: "diary",
          title: "写日记",
          subtitle: "记录美好时光",
          icon: "compose",
          path: "/pages/diary/create-diary"
        },
        {
          id: "quote",
          title: "记语录",
          subtitle: "童言稚语",
          icon: "chat",
          path: "/pages/diary/diary?tab=quote"
        },
        {
          id: "growth",
          title: "成长记录",
          subtitle: "身高体重",
          icon: "trending-up",
          path: "/pages/growth/growth"
        },
        {
          id: "report",
          title: "AI报告",
          subtitle: "智能分析",
          icon: "staff",
          path: "/pages/ai-report/ai-report"
        }
      ],
      todayStats: {
        diaries: 2,
        quotes: 1,
        growth: 0
      },
      recentActivities: [
        {
          id: 1,
          title: "今天学会了新儿歌《小星星》",
          time: "2024-01-15T10:30:00.000Z",
          emoji: "🎵",
          type: "diary"
        },
        {
          id: 2,
          title: '"妈妈，我长大了要当太阳"',
          time: "2024-01-15T18:30:00.000Z",
          emoji: "☀️",
          type: "quote"
        },
        {
          id: 3,
          title: "身高测量：95.5cm",
          time: "2024-01-15T09:00:00.000Z",
          emoji: "📏",
          type: "growth"
        }
      ]
    };
  },
  onLoad() {
    const originalConsoleError = console.error;
    console.error = function(...args) {
      if (args[0] && args[0].toString().includes("switchTab")) {
        common_vendor.index.__f__("log", "at pages/home/home.vue:210", "=== switchTab Error Caught ===");
        common_vendor.index.__f__("log", "at pages/home/home.vue:211", "Error details:", args);
        console.trace("Error stack trace:");
      }
      originalConsoleError.apply(console, args);
    };
    this.loadData();
  },
  methods: {
    loadData() {
      this.babyInfo = { ...mock_mockData.mockBabyInfo };
      this.calculateTodayStats();
    },
    calculateTodayStats() {
      (/* @__PURE__ */ new Date()).toDateString();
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
      if (diff < 6e4)
        return "刚刚";
      if (diff < 36e5)
        return `${Math.floor(diff / 6e4)}分钟前`;
      if (diff < 864e5)
        return `${Math.floor(diff / 36e5)}小时前`;
      return `${Math.floor(diff / 864e5)}天前`;
    },
    getDefaultAvatar() {
      return this.babyInfo.gender === "male" ? "/static/images/boy.svg" : "/static/images/girl.svg";
    },
    navigateToAction(action) {
      if (!action || !action.path) {
        common_vendor.index.__f__("error", "at pages/home/home.vue:280", "Invalid action:", action);
        return;
      }
      const path = action.path;
      const tabBarPaths = [
        "/pages/diary/diary",
        "/pages/growth/growth",
        "/pages/ai-report/ai-report",
        "/pages/profile/profile"
      ];
      const basePath = path.split("?")[0];
      if (tabBarPaths.includes(basePath)) {
        if (path.includes("?")) {
          const params = new URLSearchParams(path.split("?")[1]);
          const tab = params.get("tab");
          if (tab) {
            common_vendor.index.setStorageSync("diary_active_tab", tab);
            common_vendor.index.switchTab({
              url: basePath
            });
          } else {
            common_vendor.index.switchTab({
              url: basePath
            });
          }
        } else {
          common_vendor.index.switchTab({
            url: path
          });
        }
      } else {
        common_vendor.index.navigateTo({
          url: path
        });
      }
    },
    viewActivity(activity) {
      switch (activity.type) {
        case "diary":
          common_vendor.index.switchTab({ url: "/pages/diary/diary" });
          break;
        case "quote":
          common_vendor.index.switchTab({ url: "/pages/diary/diary" });
          break;
        case "growth":
          common_vendor.index.switchTab({ url: "/pages/growth/growth" });
          break;
      }
    },
    navigateToStat(type) {
      if (type === "diaries" || type === "quotes") {
        common_vendor.index.switchTab({
          url: "/pages/diary/diary"
        });
      } else if (type === "growth") {
        common_vendor.index.switchTab({
          url: "/pages/growth/growth"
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
    a: !$data.babyInfo.avatar
  }, !$data.babyInfo.avatar ? {
    b: $options.getDefaultAvatar()
  } : {
    c: $data.babyInfo.avatar
  }, {
    d: common_vendor.t($options.getGreeting()),
    e: common_vendor.t($data.babyInfo.nickname || "小宝贝"),
    f: common_vendor.t($options.formatAge($data.babyInfo.dob)),
    g: common_vendor.p({
      type: "star-filled",
      size: "20",
      color: "#FFB800"
    }),
    h: common_vendor.f($data.quickActions, (action, k0, i0) => {
      return {
        a: "07e72d3c-1-" + i0,
        b: common_vendor.p({
          type: action.icon,
          size: "32",
          color: "#fff"
        }),
        c: common_vendor.t(action.title),
        d: common_vendor.t(action.subtitle),
        e: action.id,
        f: common_vendor.n(`action-${action.id}`),
        g: common_vendor.o(($event) => $options.navigateToAction(action), action.id)
      };
    }),
    i: common_vendor.p({
      type: "calendar",
      size: "20",
      color: "#FF6B6B"
    }),
    j: common_vendor.t($data.todayStats.diaries),
    k: common_vendor.o(($event) => $options.navigateToStat("diaries")),
    l: common_vendor.t($data.todayStats.quotes),
    m: common_vendor.o(($event) => $options.navigateToStat("quotes")),
    n: common_vendor.t($data.todayStats.growth),
    o: common_vendor.o(($event) => $options.navigateToStat("growth")),
    p: common_vendor.p({
      type: "clock",
      size: "20",
      color: "#4ECDC4"
    }),
    q: common_vendor.f($data.recentActivities, (activity, k0, i0) => {
      return {
        a: common_vendor.t(activity.emoji),
        b: common_vendor.t(activity.title),
        c: common_vendor.t($options.formatTime(activity.time)),
        d: "07e72d3c-4-" + i0,
        e: activity.id,
        f: common_vendor.o(($event) => $options.viewActivity(activity), activity.id)
      };
    }),
    r: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#ccc"
    }),
    s: common_vendor.p({
      type: "arrowright",
      size: "20",
      color: "#fff"
    }),
    t: common_vendor.o((...args) => $options.enterMainApp && $options.enterMainApp(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-07e72d3c"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/home/home.js.map
