// 主要导出组件
export { default as DashboardPreview } from './components/DashboardPreview.vue'
export { default as DashboardEditor } from './components/DashboardEditor.vue'

// 基础组件
export { default as Dashboard } from './components/Dashboard.vue'
export { default as ItemBox } from './components/ItemBox.vue'

// Grid Layout (完整版)
export { GridLayout, GridItem } from './grid-layout'
export * from './grid-layout/helpers/types'

// WcVueChartConfig (图表配置组件)
export { WcVueChartConfig } from './wc-vue-chart-config/src'

// WcVueChartAttribute (图表属性组件)
export { WcVueChartAttribute } from './wc-vue-chart-attribute'

// WcVueChartDataSource (数据源配置组件)
export { wcVueChartDataSource } from './wc-vue-chart-data-source'

// GridStyleSider (样式侧边栏组件)
export { GridStyleSider } from './wc-vue-grid-style-sider'
export * from './wc-vue-grid-style-sider/helpers/types'

// WcVueGridStyle
import './wc-vue-grid-style/dist/wc-vue-grid-style.css'
import './wc-vue-grid-style/dist/wc-vue-grid-style.js'

// Icons
export * from './components/icons'

// Composables
export { 
    useDashboardStore, 
    createDashboardStore,
    initDashboard,
    getApi,
    getAuthInfo,
    useDashboardI18n
} from './composables/useDashboardStore'
export { useStyleConfig } from './composables/useStyleConfig'
export { useExport } from './composables/useExport'
export { useEmitter, emitter } from './composables/useEmitter'

// Types
export * from './types'

// Constants
export * from './constants'

// Plugin
export { default as DashboardPlugin } from './plugin'

// Default export
export { default } from './plugin'
