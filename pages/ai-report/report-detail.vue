<template>
	<view class="report-detail-page">
		<view v-if="loading" class="loading-container">
			<uni-load-more status="loading" />
		</view>

		<view v-else-if="report" class="page-content">
			<view class="report-card">
				<!-- 报告头部信息 -->
				<view class="report-header">
					<view class="report-title">{{ report.title }}</view>
					<view class="report-meta">
						<view class="meta-item">
							<uni-icons type="calendar" size="16" color="#999" />
							<text class="meta-text">{{ formatDate(report.create_date) }}</text>
						</view>
						<view v-if="report.start_date && report.end_date" class="meta-item">
							<uni-icons type="loop" size="16" color="#999" />
							<text class="meta-text">{{ formatDateRange(report.start_date, report.end_date) }}</text>
						</view>
						<view class="meta-item">
							<text class="report-type" :class="{ manual: report.report_type === 'manual' }">
								{{ report.report_type === 'manual' ? '手动生成' : '系统推送' }}
							</text>
						</view>
					</view>
				</view>

				<!-- 报告内容 -->
				<view class="report-content-wrapper">
					<rich-text class="markdown-body" :nodes="htmlContent"></rich-text>
				</view>
			</view>
		</view>

		<view v-else class="error-container">
			<image src="/static/images/empty.png" class="error-image" />
			<text class="error-text">报告加载失败</text>
			<button class="retry-btn" @click="loadReport">重新加载</button>
		</view>

		<!-- 底部操作栏 -->
		<canvas id="reportCanvas" canvas-id="reportCanvas" type="2d" class="report-canvas"></canvas>
		<view class="bottom-actions" v-if="report">
			<button class="btn btn-secondary" @click="downloadReport">
				<uni-icons type="download" size="20" color="#7B68EE" />
				<text>保存相册</text>
			</button>
			<button class="btn btn-primary" @click="shareReport">
				<uni-icons type="redo" size="20" color="#fff" />
				<text>分享报告</text>
			</button>
		</view>
	</view>
</template>

<script>
// import { mockAiReports } from "@/mock/mock-data.js" // 已清空，准备使用真实API
import { IMAGE_CARD_DEFAULTS, buildImageCardPayload, generateImageBase64 } from '@/apis/image.js'
import { CONFIG } from '@/common/config.js'
const SHARE_IMAGE_CLEANUP_DELAY_MS = CONFIG.shareImageCleanupDelayMs

export default {
	name: 'ReportDetail',
	data() {
		return {
			loading: true,
			reportId: '',
			report: null
		}
	},
	onLoad(options) {
		this.reportId = options.id
		this.loadReport()
	},
	onNavigationBarButtonTap(e) {
		if (e.index === 0) {
			this.shareReport();
		}
	},
	computed: {
		htmlContent() {
			if (!this.report || !this.report.content) return ''
			return this.markdownToHtml(this.report.content)
		}
	},
	methods: {
		back() {
			uni.navigateBack()
		},
		loadReport() {
			this.loading = true

			// 模拟加载延迟
			setTimeout(() => {
				// const report = mockAiReports.find(r => r._id === this.reportId)

				if (report) {
					this.report = report
					uni.setNavigationBarTitle({
						title: "报告详情"
					});
				} else {
					uni.showToast({
						title: '报告不存在',
						icon: 'error'
					})
				}

				this.loading = false
			}, 500)
		},

		markdownToHtml(md) {
			if (!md) return ''
			const lines = md.split(/\r?\n/)
			const htmlParts = []

			let inUl = false
			let inOl = false

			const pushCloseLists = () => {
				if (inUl) { htmlParts.push('</ul>'); inUl = false }
				if (inOl) { htmlParts.push('</ol>'); inOl = false }
			}

			lines.forEach(rawLine => {
				const line = rawLine.trim()
				if (!line) {
					pushCloseLists()
					return
				}

				// headings
				if (/^###\s+/.test(line)) {
					pushCloseLists()
					htmlParts.push(`<h3>${this.inlineMarkdown(line.replace(/^###\s+/, ''))}</h3>`)
					return
				}
				if (/^##\s+/.test(line)) {
					pushCloseLists()
					htmlParts.push(`<h2>${this.inlineMarkdown(line.replace(/^##\s+/, ''))}</h2>`)
					return
				}
				if (/^#\s+/.test(line)) {
					pushCloseLists()
					htmlParts.push(`<h1>${this.inlineMarkdown(line.replace(/^#\s+/, ''))}</h1>`)
					return
				}

				// ordered list: 1. text
				if (/^\d+\.\s+/.test(line)) {
					if (!inOl) { pushCloseLists(); htmlParts.push('<ol>'); inOl = true }
					const item = line.replace(/^\d+\.\s+/, '')
					htmlParts.push(`<li>${this.inlineMarkdown(item)}</li>`)
					return
				}

				// unordered list: - text or * text
				if (/^[-*]\s+/.test(line)) {
					if (!inUl) { pushCloseLists(); htmlParts.push('<ul>'); inUl = true }
					const item = line.replace(/^[-*]\s+/, '')
					htmlParts.push(`<li>${this.inlineMarkdown(item)}</li>`)
					return
				}

				// paragraph
				pushCloseLists()
				htmlParts.push(`<p>${this.inlineMarkdown(line)}</p>`)
			})

			pushCloseLists()
			return htmlParts.join('\n')
		},

		inlineMarkdown(text) {
			if (!text) return ''
			let t = text
			// bold **text**
			t = t.replace(/\*\*(.*?)\*\*/g, '<strong>$1<\/strong>')
			// images ![alt](url)
			t = t.replace(/!\[(.*?)\]\((.*?)\)/g, '<img alt="$1" src="$2"/>')
			// links [text](url)
			t = t.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2">$1<\/a>')
			return t
		},

		formatDate(dateStr) {
			const date = new Date(dateStr)
			return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
		},

		formatDateRange(startDate, endDate) {
			return `${this.formatDate(startDate)} 至 ${this.formatDate(endDate)}`
		},

		shareReport() {
			// #ifdef MP-WEIXIN
			uni.showLoading({ title: '正在生成图片...' })
			const useApi = (CONFIG && typeof CONFIG.enableImageApi === 'boolean') ? CONFIG.enableImageApi : false
			try { if (CONFIG && CONFIG.debug && CONFIG.debug.enableImageApiDebug) console.log('[share] useApi=', useApi) } catch(e) {}
			const task = useApi ? this.generateImageBase64ByApi().then(base64 => this.base64ToTempFile(base64)) : this.generateLongImage()
			task
				.then(path => new Promise((resolve) => {
					if (wx.showShareImageMenu) {
						wx.showShareImageMenu({ path, success: () => resolve(path), fail: () => resolve(path) })
					} else {
						uni.showShareMenu({ withShareTicket: true, menus: ['shareAppMessage', 'shareTimeline'] })
						resolve(null)
					}
				}))
				.then(async (path) => {
					if (path) {
						await this.delay(SHARE_IMAGE_CLEANUP_DELAY_MS)
						this.safeDeleteFile(path)
					}
				})
				.catch(async () => {
					uni.showToast({ title: '生成失败，使用本地生成', icon: 'none' })
					const path = await this.generateLongImage().catch(() => null)
					if (path) {
						if (wx.showShareImageMenu) {
							wx.showShareImageMenu({ path })
							await this.delay(SHARE_IMAGE_CLEANUP_DELAY_MS)
							this.safeDeleteFile(path)
						} else {
							uni.showShareMenu({ withShareTicket: true, menus: ['shareAppMessage', 'shareTimeline'] })
						}
					}
				})
				.finally(() => { uni.hideLoading() })
			// #endif

			// #ifndef MP-WEIXIN
			uni.showToast({ title: '请在微信小程序中体验分享功能', icon: 'none' })
			// #endif
		},

		downloadReport() {
			// #ifdef MP-WEIXIN
			uni.showLoading({ title: '正在生成图片...' })
			const useApi = (CONFIG && typeof CONFIG.enableImageApi === 'boolean') ? CONFIG.enableImageApi : false
			try { if (CONFIG && CONFIG.debug && CONFIG.debug.enableImageApiDebug) console.log('[download] useApi=', useApi) } catch(e) {}
			const task = useApi ? this.generateImageBase64ByApi().then(base64 => this.base64ToTempFile(base64)) : this.generateLongImage()
			task.then(path => new Promise((resolve) => {
					uni.saveImageToPhotosAlbum({
						filePath: path,
						success: () => { uni.showToast({ title: '已保存到相册', icon: 'success' }); resolve(path) },
						fail: (err) => {
							if (err.errMsg && err.errMsg.includes('auth deny')) {
								uni.showModal({ title: '需要授权', content: '请允许保存到相册权限后重试', success: res => { if (res.confirm) { uni.openSetting({}) } } })
							} else {
								this.showFriendlyError(err, '保存失败')
							}
							resolve(path)
						}
					})
				}))
				.then((path) => { if (path) this.safeDeleteFile(path) })
				.catch(() => {
					return this.generateLongImage().then(path => new Promise((resolve) => {
						uni.saveImageToPhotosAlbum({ filePath: path, success: () => { uni.showToast({ title: '已保存到相册', icon: 'success' }); resolve(path) }, fail: () => { uni.showToast({ title: '保存失败', icon: 'none' }); resolve(path) } })
					})).then(path => { if (path) this.safeDeleteFile(path) })
				})
				.finally(() => { uni.hideLoading() })
			// #endif
			// #ifndef MP-WEIXIN
			uni.showToast({ title: '请在微信小程序中体验该功能', icon: 'none' })
			// #endif
		},
		generateLongImage() {
			return new Promise((resolve, reject) => {
				// #ifdef MP-WEIXIN
				const sys = uni.getSystemInfoSync()
				const dpr = Math.min(sys.pixelRatio || 1, 3)
				const pageWidth = sys.windowWidth
				const padding = 24
				const query = uni.createSelectorQuery().in(this)
				query.select('#reportCanvas').fields({ node: true, size: true }).exec(res => {
					const canvas = res && res[0] && res[0].node
					if (!canvas) { reject(new Error('no canvas')); return }
					const ctx = canvas.getContext('2d')
					const drawWidth = pageWidth
					const width = drawWidth * dpr
					const titleFont = 22
					const metaFont = 14
					const textFont = 16
					canvas.width = width
					canvas.height = 10
					ctx.scale(dpr, dpr)
					ctx.fillStyle = '#FFFFFF'
					ctx.fillRect(0, 0, drawWidth, 10)
					ctx.fillStyle = '#333'
					ctx.font = `${titleFont}px sans-serif`
					const titleLines = this.wrapText(ctx, this.report ? this.report.title : '', drawWidth - padding * 2)
					let y = 40
					y += titleLines.length * (titleFont * 1.4)
					y += 10
					ctx.font = `${metaFont}px sans-serif`
					const meta1 = this.formatDate(this.report.create_date)
					const meta2 = this.report.start_date && this.report.end_date ? this.formatDateRange(this.report.start_date, this.report.end_date) : ''
					y += metaFont * 1.6
					if (meta2) y += metaFont * 1.6
					y += 24
					ctx.font = `${textFont}px sans-serif`
					const md = this.report && this.report.content ? this.report.content : ''
					const paragraphs = md.split(/\r?\n\r?\n/)
					let contentHeight = 0
					paragraphs.forEach(p => {
						let font = textFont
						if (/^###\s+/.test(p)) font = 18
						else if (/^##\s+/.test(p)) font = 20
						else if (/^#\s+/.test(p)) font = 22
						ctx.font = `${font}px sans-serif`
						const text = p.replace(/^#{1,3}\s+/, '')
						const lines = this.wrapText(ctx, text, drawWidth - padding * 2)
						contentHeight += lines.length * (font * 1.6) + 8
					})
					const totalHeight = y + contentHeight + 40
					canvas.height = totalHeight * dpr
					ctx.setTransform(1, 0, 0, 1, 0, 0)
					ctx.scale(dpr, dpr)
					ctx.fillStyle = '#FFFFFF'
					ctx.fillRect(0, 0, drawWidth, totalHeight)
					ctx.fillStyle = '#333'
					ctx.font = `${titleFont}px sans-serif`
					let drawY = 40
					titleLines.forEach(line => {
						ctx.fillText(line, padding, drawY)
						drawY += titleFont * 1.4
					})
					ctx.font = `${metaFont}px sans-serif`
					ctx.fillStyle = '#888'
					ctx.fillText(meta1, padding, drawY + 10)
					drawY += metaFont * 1.6
					if (meta2) {
						ctx.fillText(meta2, padding, drawY)
						drawY += metaFont * 1.6
					}
					drawY += 24
					ctx.fillStyle = '#333'
					const paragraphs2 = md.split(/\r?\n\r?\n/)
					paragraphs2.forEach(p => {
						let font = textFont
						if (/^###\s+/.test(p)) font = 18
						else if (/^##\s+/.test(p)) font = 20
						else if (/^#\s+/.test(p)) font = 22
						ctx.font = `${font}px sans-serif`
						const text = p.replace(/^#{1,3}\s+/, '')
						const lines = this.wrapText(ctx, text, drawWidth - padding * 2)
						lines.forEach(line => {
							ctx.fillText(line, padding, drawY)
							drawY += font * 1.6
						})
						drawY += 8
					})
					wx.canvasToTempFilePath({
						canvas,
						success: r => resolve(r.tempFilePath),
						fail: reject
					})
				})
				// #endif
				// #ifndef MP-WEIXIN
				reject(new Error('unsupported'))
				// #endif
			})
		},
		wrapText(ctx, text, maxWidth) {
			const words = text.split('')
			let line = ''
			const lines = []
			for (let i = 0; i < words.length; i++) {
				const testLine = line + words[i]
				const m = ctx.measureText(testLine).width
				if (m > maxWidth && i > 0) {
					lines.push(line)
					line = words[i]
				} else {
					line = testLine
				}
			}
			if (line) lines.push(line)
			return lines
		},
		generateImageBase64ByApi() {
			const dt = this.formatDate(this.report.create_date)
			const html = this.htmlContent || ''
			const textCountNum = (this.report.content || '').replace(/[#$*\[\]()]/g,'').length
			const mode = (CONFIG && CONFIG.imageApiPayloadMode) ? CONFIG.imageApiPayloadMode : 'simple'
			try { if (CONFIG && CONFIG.debug && CONFIG.debug.enableImageApiDebug) console.log('[imageApi] build payload', { dt, title: this.report.title, textCountNum, mode }) } catch(e) {}
			const payload = mode === 'simple'
				? { dt, htmlcontent: html, title: this.report.title }
				: buildImageCardPayload({ date: dt, titleHtml: `<p>${this.report.title}</p>`, contentHtml: html, textCountNum })
			return generateImageBase64(payload)
		},
		base64ToTempFile(base64) {
			return new Promise((resolve, reject) => {
				// #ifdef MP-WEIXIN
				const fsm = wx.getFileSystemManager()
				const filePath = `${wx.env.USER_DATA_PATH}/report-${Date.now()}.png`
				const data = (base64 || '').replace(/^data:image\/\w+;base64,/, '')
				fsm.writeFile({ filePath, data, encoding: 'base64', success: () => resolve(filePath), fail: reject })
				// #endif
				// #ifndef MP-WEIXIN
				reject(new Error('unsupported'))
				// #endif
			})
		},
		safeDeleteFile(path) {
			// #ifdef MP-WEIXIN
			try { wx.getFileSystemManager().unlink({ filePath: path, fail: () => {} }) } catch(e) {}
			// #endif
		},
		delay(ms) { return new Promise(r => setTimeout(r, ms)) },
		showFriendlyError(err, fallback) {
			const msg = err && err.errMsg && err.errMsg.indexOf('request:fail') > -1 ? '网络异常，请稍后重试' : (fallback || '发生错误，请稍后重试')
			uni.showToast({ title: msg, icon: 'none' })
		}
	},

	// #ifdef MP-WEIXIN
	onShareAppMessage() {
		return {
			title: this.report ? this.report.title : '成长报告',
			path: `/pages/ai-report/report-detail?id=${this.reportId}`,
			imageUrl: '/static/logo.png'
		}
	},

	onShareTimeline() {
		return {
			title: this.report ? this.report.title : '成长报告',
			query: `id=${this.reportId}`,
			imageUrl: '/static/logo.png'
		}
	}
	// #endif
}
</script>

<style scoped>
	.report-detail-page {
		min-height: 100vh;
		background-color: #f4f6f9;
		padding-bottom: 160rpx;
		/* 为底部按钮留出空间 */
	}

	.loading-container,
	.error-container {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		height: 80vh;
		padding: 40rpx;
	}

	.error-image {
		width: 180rpx;
		height: 180rpx;
		margin-bottom: 30rpx;
	}

	.error-text {
		font-size: 30rpx;
		color: #666;
		margin-bottom: 30rpx;
	}

	.retry-btn {
		background-color: #7B68EE;
		color: #fff;
		border: none;
		border-radius: 40rpx;
		padding: 20rpx 40rpx;
		font-size: 28rpx;
	}

	.page-content {
		padding: 30rpx;
	}

	.report-card {
		background: #fff;
		border-radius: 24rpx;
		padding: 40rpx;
		box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.05);
	}


	.report-header {
		padding-bottom: 30rpx;
		border-bottom: 1px solid #f0f0f0;
		margin-bottom: 30rpx;
	}

	.report-title {
		font-size: 40rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 30rpx;
		line-height: 1.4;
	}

	.report-meta {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 24rpx;
	}

	.meta-item {
		display: flex;
		align-items: center;
		gap: 10rpx;
	}

	.meta-text {
		font-size: 26rpx;
		color: #888;
	}

	.report-type {
		font-size: 24rpx;
		padding: 8rpx 16rpx;
		border-radius: 30rpx;
		font-weight: 500;
	}

	.report-type.manual {
		background-color: #E6F7FF;
		color: #1890FF;
	}

	.report-type:not(.manual) {
		background-color: #E6FFFB;
		color: #13C2C2;
	}

	.report-content-wrapper {
		min-height: 400rpx;
	}

	/* Markdown 渲染样式 */
	.markdown-body {
		font-size: 30rpx;
		color: #333;
		line-height: 1.8;
		word-break: break-word;
	}

	.markdown-body h1 {
		font-size: 40rpx;
		font-weight: 700;
		margin: 20rpx 0;
	}

	.markdown-body h2 {
		font-size: 36rpx;
		font-weight: 700;
		margin: 20rpx 0 10rpx;
	}

	.markdown-body h3 {
		font-size: 32rpx;
		font-weight: 700;
		margin: 16rpx 0 8rpx;
	}

	.markdown-body p {
		margin: 12rpx 0;
	}

	.markdown-body ul,
	.markdown-body ol {
		padding-left: 34rpx;
		margin: 8rpx 0 16rpx;
	}

	.markdown-body li {
		margin: 6rpx 0;
	}

	.markdown-body strong {
		color: #333;
	}

	.markdown-body img {
		max-width: 100%;
		border-radius: 8rpx;
	}

	.bottom-actions {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		display: flex;
		gap: 24rpx;
		padding: 24rpx 30rpx;
		background: #fff;
		border-top: 1px solid #f0f0f0;
		padding-bottom: calc(24rpx + constant(safe-area-inset-bottom));
		padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
		box-shadow: 0 -4rpx 20rpx rgba(0,0,0,0.04);
	}

	.btn {
		flex: 1;
		height: 88rpx;
		border-radius: 44rpx;
		border: none;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12rpx;
		font-size: 30rpx;
		font-weight: 500;
		transition: all 0.2s ease;
		padding: 0;
	}

	.btn::after {
		border: none;
	}

	.btn:active {
		transform: scale(0.98);
	}

	.btn-primary {
		background: #7B68EE;
		color: #fff;
		box-shadow: 0 8rpx 24rpx rgba(123, 104, 238, 0.25);
	}

	.btn-secondary {
		background: #F0F0F5;
		color: #7B68EE;
	}
	.report-canvas {
		position: fixed;
		left: -2000px;
		width: 1px;
		height: 1px;
		opacity: 0;
	}
</style>