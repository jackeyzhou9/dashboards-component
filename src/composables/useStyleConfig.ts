import { computed } from 'vue'
import { useDashboardStore } from './useDashboardStore'
import { DEFAULT_GLOBAL_CONFIG } from '../constants'

/**
 * 样式配置 Hook
 * 用于获取全局和面板样式配置
 */
export function useStyleConfig() {
    const dashboardStore = useDashboardStore()
    const defaultGlobalConfig = DEFAULT_GLOBAL_CONFIG()
    
    /** 全局预设样式 */
    const globalPresetStyle = computed(() => 
        dashboardStore.globalConfig || defaultGlobalConfig
    )
    
    /** 容器样式 */
    const wrapStyle = computed(() => ({
        backgroundColor: globalPresetStyle.value?.backgroundColor || 'transparent'
    }))
    
    /** 默认容器样式 */
    const defaultWrapStyle = computed(() => ({
        backgroundColor: defaultGlobalConfig.backgroundColor
    }))

    return { 
        wrapStyle, 
        defaultWrapStyle, 
        globalPresetStyle 
    }
}
