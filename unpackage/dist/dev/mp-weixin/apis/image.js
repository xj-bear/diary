"use strict";
const common_vendor = require("../common/vendor.js");
const common_config = require("../common/config.js");
require("../uni_modules/uni-id-pages/common/store.js");
const API_URL = common_config.CONFIG.imageApiUrl;
const IMAGE_CARD_DEFAULTS = common_config.CONFIG.imageCardDefaults;
function buildImageCardPayload({
  icon,
  date,
  titleHtml,
  contentHtml,
  textCountNum,
  qrCode,
  qrCodeTitle,
  qrCodeText,
  styleOverrides,
  formOverrides,
  switchOverrides,
  cardName,
  temp,
  language
} = {}) {
  const payload = JSON.parse(JSON.stringify(IMAGE_CARD_DEFAULTS));
  if (icon)
    payload.form.icon = icon;
  if (date)
    payload.form.date = date;
  if (titleHtml)
    payload.form.title = titleHtml;
  if (typeof textCountNum === "number")
    payload.form.textCountNum = textCountNum;
  if (qrCode)
    payload.form.qrCode = qrCode;
  if (qrCodeTitle)
    payload.form.qrCodeTitle = qrCodeTitle;
  if (qrCodeText)
    payload.form.qrCodeText = qrCodeText;
  payload.form.content = contentHtml || "";
  if (formOverrides && typeof formOverrides === "object")
    Object.assign(payload.form, formOverrides);
  if (styleOverrides && typeof styleOverrides === "object")
    Object.assign(payload.style, styleOverrides);
  if (switchOverrides && typeof switchOverrides === "object")
    Object.assign(payload.switchConfig, switchOverrides);
  if (typeof cardName === "string")
    payload.cardName = cardName;
  if (typeof temp === "string")
    payload.temp = temp;
  if (typeof language === "string")
    payload.language = language;
  return payload;
}
function generateImageBase64(payload) {
  return new Promise((resolve, reject) => {
    try {
      if (common_config.CONFIG && common_config.CONFIG.debug && common_config.CONFIG.debug.enableImageApiDebug)
        common_vendor.index.__f__("log", "at apis/image.js:42", "[imageApi] request", { url: API_URL, payload });
    } catch (e) {
    }
    common_vendor.index.request({
      url: API_URL,
      method: "POST",
      data: payload,
      header: { "content-type": "application/json" },
      success: (res) => {
        try {
          if (common_config.CONFIG && common_config.CONFIG.debug && common_config.CONFIG.debug.enableImageApiDebug)
            common_vendor.index.__f__("log", "at apis/image.js:49", "[imageApi] success", res);
        } catch (e) {
        }
        const d = res.data;
        if (typeof d === "string") {
          resolve(d);
          return;
        }
        if (d && typeof d === "object") {
          if (d.base64) {
            resolve(d.base64);
            return;
          }
          if (typeof d.data === "string") {
            resolve(d.data);
            return;
          }
        }
        reject(new Error("no base64"));
      },
      fail: (err) => {
        try {
          if (common_config.CONFIG && common_config.CONFIG.debug && common_config.CONFIG.debug.enableImageApiDebug)
            common_vendor.index.__f__("log", "at apis/image.js:58", "[imageApi] fail", err);
        } catch (e) {
        }
        reject(new Error("request fail"));
      }
    });
  });
}
exports.buildImageCardPayload = buildImageCardPayload;
exports.generateImageBase64 = generateImageBase64;
//# sourceMappingURL=../../.sourcemap/mp-weixin/apis/image.js.map
