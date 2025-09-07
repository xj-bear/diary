// 芝麻日记 - dairy云对象：处理日记和经典语录数据
const db = uniCloud.database();
const $ = db.command;
const uniID = require('uni-id-common');

module.exports = {
	/**
	 * 兼容多环境的token获取方法
	 */
	getUniIdToken() {
		try {
			// 方式1: 从clientInfo获取 (云端环境)
			const clientInfo = this.getClientInfo()
			let token = clientInfo.uniIdToken
			
			if (!token) {
				// 方式2: 从headers获取 (本地调试)
				const headers = clientInfo.headers || {}
				token = headers['uni-id-token'] || headers['unicloud-token'] || headers['x-basement-token']
			}
			
			if (!token) {
				// 方式3: 从context获取
				token = this.context.UNICLOUD_TOKEN || clientInfo.token
			}
			
			console.log('🔍 token获取结果:', token ? '✅获取成功' : '❌未获取到')
			return token
		} catch (error) {
			console.log('⚠️ token获取异常:', error.message)
			return null
		}
	},

	_before: async function () {
		// 🔧 修夏locale错误：确保context包含locale属性
		if (!this.context.LOCALE) {
			this.context.LOCALE = 'zh-cn';
		}
		
		// 初始化uniID实例
		this.uniID = uniID.createInstance({
			context: this.context,
			// 🔧 修复locale错误：添加默认locale配置
			locale: this.context.LOCALE || 'zh-cn'
		});
		
		// 兼容多环境的认证检查
		const token = this.getUniIdToken();
		if (!token) {
			console.log('❌ dairy云对象: 未获取到token');
			throw new Error(JSON.stringify({
				success: false,
				code: 401,
				message: '用户未登录'
			}));
		}
		
		try {
			// 🔧 添加locale安全检查
			let payload;
			try {
				payload = await this.uniID.checkToken(token);
			} catch (localeError) {
				console.log('⚠️ dairy认证时locale错误:', localeError.message);
				// 重新初始化uniID实例
				this.uniID = uniID.createInstance({
					context: { ...this.context, LOCALE: 'zh-cn' }
				});
				payload = await this.uniID.checkToken(token);
			}
			if (payload.errCode) {
				console.log('❌ dairy云对象认证失败:', payload.errMsg, 'errCode:', payload.errCode);
				throw new Error(JSON.stringify({
					success: false,
					code: 401,
					message: '用户未登录或token已过期'
				}));
			}
			
			this.userInfo = { uid: payload.uid };
			this.userId = payload.uid;
			console.log('✅ dairy云对象认证成功:', this.userId);
		} catch (authError) {
			console.log('❌ dairy云对象认证异常:', authError.message);
			// 如果是已知的认证错误，重新抛出
			if (authError.message.includes('JSON.stringify')) {
				throw authError;
			}
			// 其他异常转换为认证失败
			throw new Error(JSON.stringify({
				success: false,
				code: 401,
				message: '认证服务异常，请重新登录'
			}));
		}
	},

	/**
	 * 验证用户是否有权限操作指定宝贝
	 * @param {string} babyId 宝贝ID
	 * @returns {Promise<boolean>}
	 */
	async validateBabyAccess(babyId) {
		const baby = await db.collection('babies')
			.where({
				_id: babyId,
				$or: [
					{ owner_user_id: this.userId },
					{ authorized_users: this.userId }
				]
			})
			.get();

		if (baby.data.length === 0) {
			throw new Error(JSON.stringify({
				success: false,
				code: 403,
				message: '无权限操作该宝贝信息'
			}));
		}
		return true;
	},

	// ==================== 日记相关功能 ====================

	/**
	 * 获取日记列表
	 * @param {object} params 查询参数
	 * @param {string} params.baby_id 宝贝ID
	 * @param {number} params.page 页码，从1开始
	 * @param {number} params.limit 每页数量，默认10
	 * @returns {object} 返回日记列表
	 */
	async getDiaries(params) {
		try {
			const { baby_id, page = 1, limit = 10 } = params;

			if (!baby_id) {
				return {
					success: false,
					code: 400,
					message: '宝贝ID不能为空'
				};
			}

			// 验证权限
			await this.validateBabyAccess(baby_id);

			const skip = (page - 1) * limit;
			const result = await db.collection('diaries')
				.where({
					baby_id,
					deleted: 0
				})
				.orderBy('create_date', 'desc')
				.skip(skip)
				.limit(limit)
				.get();

			// 获取总数
			const totalResult = await db.collection('diaries')
				.where({
					baby_id,
					deleted: 0
				})
				.count();

			return {
				success: true,
				data: {
					list: result.data,
					total: totalResult.total,
					page,
					limit,
					totalPages: Math.ceil(totalResult.total / limit)
				}
			};
		} catch (error) {
			console.error('getDiaries error:', error);
			return {
				success: false,
				code: 500,
				message: error.message || '获取日记列表失败'
			};
		}
	},

	/**
	 * 创建日记
	 * @param {object} params 日记数据
	 * @param {string} params.baby_id 宝贝ID
	 * @param {string} params.content 日记内容
	 * @param {Array<string>} params.image_urls 图片URL数组
	 * @returns {object} 创建结果
	 */
	async createDiary(params) {
		try {
			const { baby_id, content, image_urls = [] } = params;

			// 参数验证
			if (!baby_id) {
				return {
					success: false,
					code: 400,
					message: '宝贝ID不能为空'
				};
			}

			if (!content || content.trim() === '') {
				return {
					success: false,
					code: 400,
					message: '日记内容不能为空'
				};
			}

			if (content.length > 5000) {
				return {
					success: false,
					code: 400,
					message: '日记内容不能超过5000字'
				};
			}

			// 验证权限
			await this.validateBabyAccess(baby_id);

			const diary = {
				baby_id,
				user_id: this.userId,
				content: content.trim(),
				image_urls,
				source: 'manual',
				create_date: new Date().getTime(),
				deleted: 0
			};

			const result = await db.collection('diaries').add(diary);

			return {
				success: true,
				data: { _id: result.id },
				message: '日记创建成功'
			};
		} catch (error) {
			console.error('createDiary error:', error);
			return {
				success: false,
				code: 500,
				message: error.message || '创建日记失败'
			};
		}
	},

	/**
	 * 更新日记
	 * @param {object} params 更新参数
	 * @param {string} params.diary_id 日记ID
	 * @param {string} params.content 日记内容
	 * @param {Array<string>} params.image_urls 图片URL数组
	 * @returns {object} 更新结果
	 */
	async updateDiary(params) {
		try {
			const { diary_id, content, image_urls } = params;

			if (!diary_id) {
				return {
					success: false,
					code: 400,
					message: '日记ID不能为空'
				};
			}

			// 查询日记是否存在且有权限
			const diary = await db.collection('diaries')
				.where({
					_id: diary_id,
					user_id: this.userId,
					deleted: 0
				})
				.get();

			if (diary.data.length === 0) {
				return {
					success: false,
					code: 404,
					message: '日记不存在或无权限修改'
				};
			}

			// 构建更新数据
			const updateData = {};
			if (content !== undefined) {
				if (!content || content.trim() === '') {
					return {
						success: false,
						code: 400,
						message: '日记内容不能为空'
					};
				}
				if (content.length > 5000) {
					return {
						success: false,
						code: 400,
						message: '日记内容不能超过5000字'
					};
				}
				updateData.content = content.trim();
			}
			if (image_urls !== undefined) {
				updateData.image_urls = image_urls;
			}

			if (Object.keys(updateData).length === 0) {
				return {
					success: false,
					code: 400,
					message: '没有需要更新的数据'
				};
			}

			await db.collection('diaries').doc(diary_id).update(updateData);

			return {
				success: true,
				message: '日记更新成功'
			};
		} catch (error) {
			console.error('updateDiary error:', error);
			return {
				success: false,
				code: 500,
				message: error.message || '更新日记失败'
			};
		}
	},

	/**
	 * 删除日记（软删除）
	 * @param {object} params 删除参数
	 * @param {string} params.diary_id 日记ID
	 * @returns {object} 删除结果
	 */
	async deleteDiary(params) {
		try {
			const { diary_id } = params;

			if (!diary_id) {
				return {
					success: false,
					code: 400,
					message: '日记ID不能为空'
				};
			}

			// 查询日记是否存在且有权限
			const diary = await db.collection('diaries')
				.where({
					_id: diary_id,
					user_id: this.userId,
					deleted: 0
				})
				.get();

			if (diary.data.length === 0) {
				return {
					success: false,
					code: 404,
					message: '日记不存在或无权限删除'
				};
			}

			// 软删除
			await db.collection('diaries').doc(diary_id).update({
				deleted: 1
			});

			return {
				success: true,
				message: '日记删除成功'
			};
		} catch (error) {
			console.error('deleteDiary error:', error);
			return {
				success: false,
				code: 500,
				message: error.message || '删除日记失败'
			};
		}
	},

	// ==================== 经典语录相关功能 ====================

	/**
	 * 获取语录列表
	 * @param {object} params 查询参数
	 * @param {string} params.baby_id 宝贝ID
	 * @param {number} params.page 页码，从1开始
	 * @param {number} params.limit 每页数量，默认10
	 * @returns {object} 返回语录列表
	 */
	async getQuotes(params) {
		try {
			const { baby_id, page = 1, limit = 10 } = params;

			if (!baby_id) {
				return {
					success: false,
					code: 400,
					message: '宝贝ID不能为空'
				};
			}

			// 验证权限
			await this.validateBabyAccess(baby_id);

			const skip = (page - 1) * limit;
			const result = await db.collection('quotes')
				.where({ baby_id })
				.orderBy('create_date', 'desc')
				.skip(skip)
				.limit(limit)
				.get();

			// 获取总数
			const totalResult = await db.collection('quotes')
				.where({ baby_id })
				.count();

			return {
				success: true,
				data: {
					list: result.data,
					total: totalResult.total,
					page,
					limit,
					totalPages: Math.ceil(totalResult.total / limit)
				}
			};
		} catch (error) {
			console.error('getQuotes error:', error);
			return {
				success: false,
				code: 500,
				message: error.message || '获取语录列表失败'
			};
		}
	},

	/**
	 * 创建语录
	 * @param {object} params 语录数据
	 * @param {string} params.baby_id 宝贝ID
	 * @param {string} params.content 语录内容
	 * @param {Array<string>} params.image_urls 图片URL数组
	 * @returns {object} 创建结果
	 */
	async createQuote(params) {
		try {
			const { baby_id, content, image_urls = [] } = params;

			// 参数验证
			if (!baby_id) {
				return {
					success: false,
					code: 400,
					message: '宝贝ID不能为空'
				};
			}

			if (!content || content.trim() === '') {
				return {
					success: false,
					code: 400,
					message: '语录内容不能为空'
				};
			}

			if (content.length > 200) {
				return {
					success: false,
					code: 400,
					message: '语录内容不能超过200字'
				};
			}

			// 验证权限
			await this.validateBabyAccess(baby_id);

			const quote = {
				baby_id,
				user_id: this.userId,
				content: content.trim(),
				image_urls,
				create_date: new Date().getTime()
			};

			const result = await db.collection('quotes').add(quote);

			return {
				success: true,
				data: { _id: result.id },
				message: '语录创建成功'
			};
		} catch (error) {
			console.error('createQuote error:', error);
			return {
				success: false,
				code: 500,
				message: error.message || '创建语录失败'
			};
		}
	},

	/**
	 * 更新语录
	 * @param {object} params 更新参数
	 * @param {string} params.quote_id 语录ID
	 * @param {string} params.content 语录内容
	 * @param {Array<string>} params.image_urls 图片URL数组
	 * @returns {object} 更新结果
	 */
	async updateQuote(params) {
		try {
			const { quote_id, content, image_urls } = params;

			if (!quote_id) {
				return {
					success: false,
					code: 400,
					message: '语录ID不能为空'
				};
			}

			// 查询语录是否存在且有权限
			const quote = await db.collection('quotes')
				.where({
					_id: quote_id,
					user_id: this.userId
				})
				.get();

			if (quote.data.length === 0) {
				return {
					success: false,
					code: 404,
					message: '语录不存在或无权限修改'
				};
			}

			// 构建更新数据
			const updateData = {};
			if (content !== undefined) {
				if (!content || content.trim() === '') {
					return {
						success: false,
						code: 400,
						message: '语录内容不能为空'
					};
				}
				if (content.length > 200) {
					return {
						success: false,
						code: 400,
						message: '语录内容不能超过200字'
					};
				}
				updateData.content = content.trim();
			}
			if (image_urls !== undefined) {
				updateData.image_urls = image_urls;
			}

			if (Object.keys(updateData).length === 0) {
				return {
					success: false,
					code: 400,
					message: '没有需要更新的数据'
				};
			}

			await db.collection('quotes').doc(quote_id).update(updateData);

			return {
				success: true,
				message: '语录更新成功'
			};
		} catch (error) {
			console.error('updateQuote error:', error);
			return {
				success: false,
				code: 500,
				message: error.message || '更新语录失败'
			};
		}
	},

	/**
	 * 删除语录
	 * @param {object} params 删除参数
	 * @param {string} params.quote_id 语录ID
	 * @returns {object} 删除结果
	 */
	async deleteQuote(params) {
		try {
			const { quote_id } = params;

			if (!quote_id) {
				return {
					success: false,
					code: 400,
					message: '语录ID不能为空'
				};
			}

			// 查询语录是否存在且有权限
			const quote = await db.collection('quotes')
				.where({
					_id: quote_id,
					user_id: this.userId
				})
				.get();

			if (quote.data.length === 0) {
				return {
					success: false,
					code: 404,
					message: '语录不存在或无权限删除'
				};
			}

			// 直接删除（语录表没有软删除字段）
			await db.collection('quotes').doc(quote_id).remove();

			return {
				success: true,
				message: '语录删除成功'
			};
		} catch (error) {
			console.error('deleteQuote error:', error);
			return {
				success: false,
				code: 500,
				message: error.message || '删除语录失败'
			};
		}
	}
}