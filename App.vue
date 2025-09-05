<script>
	import uniIdPageInit from '@/uni_modules/uni-id-pages/init.js';
	export default {
		onLaunch: async function() {
			console.log('App Launch')
			await uniIdPageInit()
			try {
				const { loadAppConfig } = await import('@/apis/config.js')
				const remoteConfig = await loadAppConfig()
				const { CONFIG } = await import('@/common/config.js')
				Object.assign(CONFIG, remoteConfig)
				console.log('App Config Loaded', CONFIG)
			} catch (e) {
				console.warn('Load remote config failed, use local fallback')
			}
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		}
	}
</script>

<style>
	/*每个页面公共css */
	@import "@/common/styles/common.scss";
</style>
