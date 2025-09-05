import { CONFIG as LOCAL_CONFIG } from '@/common/config.js'

export async function fetchRemoteConfig() {
  return new Promise((resolve) => {
    // #ifdef MP-WEIXIN
    uniCloud.callFunction({
      name: 'get-app-config',
      data: {},
      success: (res) => {
        const d = res && res.result && res.result.data
        if (d && typeof d === 'object') return resolve(d)
        resolve(null)
      },
      fail: () => resolve(null)
    })
    // #endif
    // #ifndef MP-WEIXIN
    resolve(null)
    // #endif
  })
}

export function applyRemoteConfig(remote) {
  if (!remote || typeof remote !== 'object') return LOCAL_CONFIG
  try {
    const merged = JSON.parse(JSON.stringify(LOCAL_CONFIG))
    if (typeof remote.shareImageCleanupDelayMs === 'number') merged.shareImageCleanupDelayMs = remote.shareImageCleanupDelayMs
    if (typeof remote.imageApiUrl === 'string') merged.imageApiUrl = remote.imageApiUrl
    if (typeof remote.imageApiPayloadMode === 'string') merged.imageApiPayloadMode = remote.imageApiPayloadMode
    if (typeof remote.enableImageApi === 'boolean') merged.enableImageApi = remote.enableImageApi
    if (remote.imageCardDefaults) merged.imageCardDefaults = Object.assign({}, merged.imageCardDefaults, remote.imageCardDefaults)
    merged.brand = Object.assign({}, merged.brand || {}, remote.brand || {})
    merged.debug = Object.assign({}, merged.debug || {}, remote.debug || {})
    return merged
  } catch (e) {
    return LOCAL_CONFIG
  }
}

export async function loadAppConfig() {
  const remote = await fetchRemoteConfig()
  return applyRemoteConfig(remote)
}