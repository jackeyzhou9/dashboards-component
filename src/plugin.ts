import type { App, Plugin } from 'vue'
import Dashboard from './components/Dashboard.vue'
import ItemBox from './components/ItemBox.vue'
import { GridLayout, GridItem } from './grid-layout'
import { initDashboard } from './composables/useDashboardStore'
import type { DashboardOptions } from './types'

// 导入样式
import './styles/index.scss'

/**
 * Dashboard 插件
 * 使用 app.use(DashboardPlugin, options) 安装
 */
const DashboardPlugin: Plugin = {
    install(app: App, options?: DashboardOptions) {
        // 如果提供了 options，初始化配置
        if (options) {
            initDashboard(options)
        }

        // 注册全局组件
        app.component('FqDashboard', Dashboard)
        app.component('FqItemBox', ItemBox)
        app.component('FqGridLayout', GridLayout)
        app.component('FqGridItem', GridItem)
    }
}

export default DashboardPlugin

export type { DashboardOptions }
