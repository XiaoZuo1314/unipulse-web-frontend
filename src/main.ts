import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import V3waterfall from 'v3-waterfall'

// 引入全局样式
import './assets/styles/reset.scss'
import './assets/styles/global.css'
// 引入tailwindcss
import './assets/styles/tailwind.css'
// 引入 Ant Design Vue 主题配置
import './assets/styles/antd-theme.scss'
// 引入 v3-waterfall 样式
import 'v3-waterfall/dist/style.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(V3waterfall)
app.mount('#app')
