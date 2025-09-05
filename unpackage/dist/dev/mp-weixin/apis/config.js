"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const common_vendor = require("../common/vendor.js");
const common_config = require("../common/config.js");
async function fetchRemoteConfig() {
  return new Promise((resolve) => {
    common_vendor.tr.callFunction({
      name: "get-app-config",
      data: {},
      success: (res) => {
        const d = res && res.result && res.result.data;
        if (d && typeof d === "object")
          return resolve(d);
        resolve(null);
      },
      fail: () => resolve(null)
    });
  });
}
function applyRemoteConfig(remote) {
  if (!remote || typeof remote !== "object")
    return common_config.CONFIG;
  try {
    const merged = JSON.parse(JSON.stringify(common_config.CONFIG));
    if (typeof remote.shareImageCleanupDelayMs === "number")
      merged.shareImageCleanupDelayMs = remote.shareImageCleanupDelayMs;
    if (typeof remote.imageApiUrl === "string")
      merged.imageApiUrl = remote.imageApiUrl;
    if (typeof remote.imageApiPayloadMode === "string")
      merged.imageApiPayloadMode = remote.imageApiPayloadMode;
    if (typeof remote.enableImageApi === "boolean")
      merged.enableImageApi = remote.enableImageApi;
    if (remote.imageCardDefaults)
      merged.imageCardDefaults = Object.assign({}, merged.imageCardDefaults, remote.imageCardDefaults);
    merged.brand = Object.assign({}, merged.brand || {}, remote.brand || {});
    merged.debug = Object.assign({}, merged.debug || {}, remote.debug || {});
    return merged;
  } catch (e) {
    return common_config.CONFIG;
  }
}
async function loadAppConfig() {
  const remote = await fetchRemoteConfig();
  return applyRemoteConfig(remote);
}
exports.applyRemoteConfig = applyRemoteConfig;
exports.fetchRemoteConfig = fetchRemoteConfig;
exports.loadAppConfig = loadAppConfig;
//# sourceMappingURL=../../.sourcemap/mp-weixin/apis/config.js.map
