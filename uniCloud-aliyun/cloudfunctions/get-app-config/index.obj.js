"use strict";
const createConfig = require('uni-config-center')
const appConfig = createConfig({ pluginId: 'app-config' })

exports.main = async (event, context) => {
  try {
    const cfg = appConfig.config()
    return { code: 0, data: cfg }
  } catch (e) {
    return { code: 1, message: 'config load failed' }
  }
}