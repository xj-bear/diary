// 芝麻日记 - image-uploader云函数：兰空图床集成
const axios = require('axios');
const FormData = require('form-data');
const createConfig = require('uni-config-center');

/**
 * 统一错误处理和响应格式
 */
function createResponse(success, data = null, message = '', code = 200) {
  return {
    success,
    code,
    message,
    data
  };
}

/**
 * 获取兰空图床配置
 */
async function getLskyConfig() {
  try {
    const config = createConfig({
      pluginId: 'app-config'
    });
    
    const appConfig = await config.config();
    
    return {
      endpoint: appConfig.lsky_pro_endpoint || '',
      token: appConfig.lsky_pro_token || ''
    };
  } catch (error) {
    console.error('获取兰空图床配置失败:', error);
    return {
      endpoint: '',
      token: ''
    };
  }
}

/**
 * 上传单张图片到兰空图床
 */
async function uploadSingleImage(imageBuffer, filename, config) {
  try {
    if (!config.endpoint || !config.token) {
      throw new Error('兰空图床配置不完整');
    }

    const formData = new FormData();
    formData.append('file', imageBuffer, {
      filename: filename,
      contentType: 'image/jpeg'
    });

    const response = await axios.post(
      `${config.endpoint}/api/v1/upload`,
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          'Authorization': `Bearer ${config.token}`,
          'Accept': 'application/json'
        },
        timeout: 30000 // 30秒超时
      }
    );

    if (response.data && response.data.status === true) {
      return {
        success: true,
        url: response.data.data.links.url,
        filename: filename
      };
    } else {
      throw new Error(response.data.message || '上传失败');
    }
  } catch (error) {
    console.error('上传图片失败:', error);
    return {
      success: false,
      error: error.message || '上传失败',
      filename: filename
    };
  }
}

/**
 * 批量上传图片
 */
async function uploadImages(images, album = 'diary') {
  try {
    // 获取兰空图床配置
    const lskyConfig = await getLskyConfig();
    
    if (!lskyConfig.endpoint || !lskyConfig.token) {
      return createResponse(false, null, '兰空图床配置不完整，请联系管理员', 500);
    }

    // 验证图片数据
    if (!images || !Array.isArray(images) || images.length === 0) {
      return createResponse(false, null, '请选择要上传的图片', 400);
    }

    if (images.length > 9) {
      return createResponse(false, null, '最多只能上传9张图片', 400);
    }

    // 并发上传图片
    const uploadPromises = images.map((imageData, index) => {
      try {
        // 解析base64图片数据
        let buffer;
        if (imageData.startsWith('data:image/')) {
          // base64格式
          const base64Data = imageData.split(',')[1];
          buffer = Buffer.from(base64Data, 'base64');
        } else {
          // 直接的base64数据
          buffer = Buffer.from(imageData, 'base64');
        }

        const filename = `${album}_${Date.now()}_${index}.jpg`;
        return uploadSingleImage(buffer, filename, lskyConfig);
      } catch (error) {
        return {
          success: false,
          error: '图片数据格式错误',
          filename: `image_${index}`
        };
      }
    });

    const results = await Promise.all(uploadPromises);
    
    // 统计上传结果
    const successUploads = results.filter(r => r.success);
    const failedUploads = results.filter(r => !r.success);

    if (successUploads.length === 0) {
      return createResponse(false, null, '所有图片上传失败', 500);
    }

    const response = {
      image_urls: successUploads.map(r => r.url),
      success_count: successUploads.length,
      total_count: images.length
    };

    if (failedUploads.length > 0) {
      response.failed_uploads = failedUploads.map(r => ({
        filename: r.filename,
        error: r.error
      }));
    }

    const message = failedUploads.length > 0 
      ? `成功上传 ${successUploads.length} 张图片，${failedUploads.length} 张失败`
      : `成功上传 ${successUploads.length} 张图片`;

    return createResponse(true, response, message);
  } catch (error) {
    console.error('批量上传图片失败:', error);
    return createResponse(false, null, error.message || '图片上传服务异常', 500);
  }
}

/**
 * 删除图片（如果兰空图床支持）
 */
async function deleteImage(imageUrl) {
  try {
    // 获取兰空图床配置
    const lskyConfig = await getLskyConfig();
    
    if (!lskyConfig.endpoint || !lskyConfig.token) {
      return createResponse(false, null, '兰空图床配置不完整', 500);
    }

    // 从URL中提取图片key
    const urlParts = imageUrl.split('/');
    const imageKey = urlParts[urlParts.length - 1];

    const response = await axios.delete(
      `${lskyConfig.endpoint}/api/v1/images/${imageKey}`,
      {
        headers: {
          'Authorization': `Bearer ${lskyConfig.token}`,
          'Accept': 'application/json'
        },
        timeout: 10000
      }
    );

    if (response.data && response.data.status === true) {
      return createResponse(true, null, '图片删除成功');
    } else {
      throw new Error(response.data.message || '删除失败');
    }
  } catch (error) {
    console.error('删除图片失败:', error);
    // 删除失败不阻断业务流程，只记录日志
    return createResponse(false, null, error.message || '图片删除失败', 500);
  }
}

/**
 * 获取图片信息
 */
async function getImageInfo(imageUrl) {
  try {
    const response = await axios.head(imageUrl, {
      timeout: 5000
    });

    return createResponse(true, {
      url: imageUrl,
      size: response.headers['content-length'] || 0,
      type: response.headers['content-type'] || 'image/jpeg',
      accessible: true
    }, '图片信息获取成功');
  } catch (error) {
    return createResponse(false, {
      url: imageUrl,
      accessible: false,
      error: error.message
    }, '图片不可访问');
  }
}

exports.main = async (event, context) => {
  const { action, data } = event;
  const uniIdToken = context.UNICLOUD_TOKEN_PAYLOAD;
  
  // 验证用户登录状态
  if (!uniIdToken || !uniIdToken.uid) {
    return createResponse(false, null, '用户未登录', 401);
  }
  
  try {
    switch (action) {
      case 'uploadImages':
        return await uploadImages(data.images, data.album);
      case 'deleteImage':
        return await deleteImage(data.imageUrl);
      case 'getImageInfo':
        return await getImageInfo(data.imageUrl);
      default:
        return createResponse(false, null, '不支持的操作', 400);
    }
  } catch (error) {
    console.error('image-uploader error:', error);
    return createResponse(false, null, error.message || '服务器内部错误', 500);
  }
};
