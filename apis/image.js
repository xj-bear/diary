import { CONFIG } from '@/common/config.js'
const API_URL = CONFIG.imageApiUrl

export const IMAGE_CARD_DEFAULTS = CONFIG.imageCardDefaults

export function buildImageCardPayload({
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
  const payload = JSON.parse(JSON.stringify(IMAGE_CARD_DEFAULTS))
  if (icon) payload.form.icon = icon
  if (date) payload.form.date = date
  if (titleHtml) payload.form.title = titleHtml
  if (typeof textCountNum === 'number') payload.form.textCountNum = textCountNum
  if (qrCode) payload.form.qrCode = qrCode
  if (qrCodeTitle) payload.form.qrCodeTitle = qrCodeTitle
  if (qrCodeText) payload.form.qrCodeText = qrCodeText
  payload.form.content = contentHtml || ''
  if (formOverrides && typeof formOverrides === 'object') Object.assign(payload.form, formOverrides)
  if (styleOverrides && typeof styleOverrides === 'object') Object.assign(payload.style, styleOverrides)
  if (switchOverrides && typeof switchOverrides === 'object') Object.assign(payload.switchConfig, switchOverrides)
  if (typeof cardName === 'string') payload.cardName = cardName
  if (typeof temp === 'string') payload.temp = temp
  if (typeof language === 'string') payload.language = language
  return payload
}

export function generateImageBase64(payload) {
  return new Promise((resolve, reject) => {
    try { if (CONFIG && CONFIG.debug && CONFIG.debug.enableImageApiDebug) console.log('[imageApi] request', { url: API_URL, payload }) } catch(e) {}
    uni.request({
      url: API_URL,
      method: 'POST',
      data: payload,
      header: { 'content-type': 'application/json' },
      success: (res) => {
        try { if (CONFIG && CONFIG.debug && CONFIG.debug.enableImageApiDebug) console.log('[imageApi] success', res) } catch(e) {}
        const d = res.data
        if (typeof d === 'string') { resolve(d); return }
        if (d && typeof d === 'object') {
          if (d.base64) { resolve(d.base64); return }
          if (typeof d.data === 'string') { resolve(d.data); return }
        }
        reject(new Error('no base64'))
      },
      fail: (err) => { try { if (CONFIG && CONFIG.debug && CONFIG.debug.enableImageApiDebug) console.log('[imageApi] fail', err) } catch(e) {}; reject(new Error('request fail')) }
    })
  })
}
// 芝麻日记 - 云函数图片上传API封装
import { callCloudFunction } from './uni-api-manager.js';

/**
 * 图片上传相关API
 */
export const imageUploadAPI = {
  /**
   * 批量上传图片到兰空图床
   * @param {object} params 上传参数
   * @param {Array<string>} params.images base64图片数据数组
   * @param {string} params.album 相册名称，默认为'diary'
   * @returns {Promise<object>} 上传结果
   */
  async uploadImages(params) {
    return await callCloudFunction('image-uploader', 'uploadImages', params);
  },

  /**
   * 删除图片
   * @param {object} params 删除参数
   * @param {string} params.imageUrl 图片URL
   * @returns {Promise<object>} 删除结果
   */
  async deleteImage(params) {
    return await callCloudFunction('image-uploader', 'deleteImage', params);
  },

  /**
   * 获取图片信息
   * @param {object} params 查询参数
   * @param {string} params.imageUrl 图片URL
   * @returns {Promise<object>} 图片信息
   */
  async getImageInfo(params) {
    return await callCloudFunction('image-uploader', 'getImageInfo', params);
  },

  /**
   * 选择并上传图片的便捷方法
   * @param {object} options 选择选项
   * @param {number} options.count 最多选择数量，默认9
   * @param {string} options.album 相册名称，默认'diary'
   * @returns {Promise<Array<string>>} 上传成功的图片URL数组
   */
  async chooseAndUploadImages(options = {}) {
    const { count = 9, album = 'diary' } = options;
    
    try {
      // 选择图片
      const chooseResult = await new Promise((resolve, reject) => {
        uni.chooseImage({
          count,
          sizeType: ['compressed'],
          sourceType: ['album', 'camera'],
          success: resolve,
          fail: reject
        });
      });

      if (!chooseResult.tempFilePaths || chooseResult.tempFilePaths.length === 0) {
        throw new Error('未选择图片');
      }

      // 显示上传进度
      uni.showLoading({ title: '上传中...', mask: true });

      // 转换为base64
      const base64Images = await Promise.all(
        chooseResult.tempFilePaths.map(tempPath => {
          return new Promise((resolve, reject) => {
            uni.getFileSystemManager().readFile({
              filePath: tempPath,
              encoding: 'base64',
              success: (res) => resolve(`data:image/jpeg;base64,${res.data}`),
              fail: reject
            });
          });
        })
      );

      // 上传图片
      const uploadResult = await this.uploadImages({
        images: base64Images,
        album
      });

      uni.hideLoading();

      if (uploadResult.success) {
        uni.showToast({ 
          title: uploadResult.message || '上传成功', 
          icon: 'success' 
        });
        return uploadResult.data.image_urls;
      } else {
        throw new Error(uploadResult.message || '上传失败');
      }
    } catch (error) {
      uni.hideLoading();
      uni.showToast({ 
        title: error.message || '上传失败', 
        icon: 'none' 
      });
      throw error;
    }
  }
};
