import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
// 引入全局样式
import './assets/styles/reset.scss'
import './assets/styles/global.css'
// 引入tailwindcss
import './assets/styles/tailwind.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
