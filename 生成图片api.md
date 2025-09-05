# 生成图片使用post接口
## api地址为https://fireflycard-api.302ai.cn/api/saveImg，
## 请求方式为POST，请求参数为
```
{
  "form": {
    "icon": "https://img.u2u.fun/utools/2025-09/250905184604892_1757069164906.png",
    "date": "{dt}",
    "title": "<p>{title}</p>",
    "author": "<p><br></p>",
    "qrCodeTitle": "<p>芝麻成长日记</p>",
    "qrCodeText": "<p>每天记录芝麻的日常</p>",
    "qrCode": "https://blog.u2u.fun",
    "content": "<p>{htmlContent}</p>",
    "textCount": "字数",
    "pagination": "01",
    "textCountNum": 97
  },
  "style": {
    "align": "left",
    "backgroundName": "light-blue-color-13",
    "backShadow": "",
    "font": "DingTalk JinBuTi",
    "width": 600,
    "ratio": "",
    "height": 0,
    "fontScale": 1,
    "padding": "25px",
    "borderRadius": "14px",
    "color": "#000000",
    "opacity": 1,
    "blur": 0,
    "blurInset": "",
    "backgroundAngle": "45deg",
    "containerBg": "",
    "containerRotate": 0,
    "lineHeights": {
      "content": ""
    },
    "letterSpacings": {
      "content": ""
    },
    "rowSpacings": {
      "content": ""
    }
  },
  "switchConfig": {
    "showIcon": true,
    "showDate": true,
    "showTitle": true,
    "showContent": true,
    "showAuthor": false,
    "showTextCount": false,
    "showQRCode": true,
    "showPageNum": false,
    "showWatermark": true
  },
  "cardName": "",
  "temp": "tempA",
  "language": "zh"
}
```
