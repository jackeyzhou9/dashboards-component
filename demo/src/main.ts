import { createApp } from 'vue'
import { createPinia } from 'pinia'
import DashboardPlugin from '@com-project/dashboard'
import '../../src/styles/index.scss'
import App from './App.vue'
import { mockApi } from './mockApi'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(DashboardPlugin, {
    api: mockApi,
    getAuthInfo: () => ({
        token: 'demo-token',
        company: 'demo-company',
        locale: 'zh-CN'
    })
})

app.mount('#app')
