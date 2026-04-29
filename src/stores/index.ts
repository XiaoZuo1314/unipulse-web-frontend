import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

// 创建pinia实例
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

export default pinia

// 导出所有store
export { useUserStore } from './userStore'
