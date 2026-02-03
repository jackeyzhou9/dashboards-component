/**
 * 本地测试入口 - 用于在宿主项目中直接导入源码测试
 * 只导出不会产生路径冲突的组件
 */

import './grid-layout/style.scss'

// Grid Layout 组件
export { default as GridLayout } from './grid-layout/components/grid-layout.vue'
export { default as GridItem } from './grid-layout/components/grid-item.vue'

// Types
export * from './grid-layout/helpers/types'

// ItemBox 组件
export { default as ItemBox } from './components/ItemBox.vue'

// Icons (ItemBox 依赖)
export * from './components/icons'

// Composables (ItemBox 依赖)
export { useDashboardI18n } from './composables/useDashboardStore'
export { useEmitter, emitter } from './composables/useEmitter'

// useStyleConfig
export { useStyleConfig } from './composables/useStyleConfig'

// Constants
export { ignoreScale } from './constants'

