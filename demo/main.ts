import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'

// 组件库样式
import '../src/grid-layout/style.scss'

const app = createApp(App)
app.use(createPinia())
app.mount('#app')

