/**
 * 适配器层 - 用于抽象 mega-cms 应用层依赖
 * 使用方可以通过配置注入真实实现
 */

// ============== i18n 适配器 ==============
let i18nInstance: any = null

export function setI18n(instance: any) {
    i18nInstance = instance
}

export function useI18n() {
    if (i18nInstance) {
        return i18nInstance
    }
    // 默认实现
    return {
        t: (key: string) => key,
        locale: 'zh-CN'
    }
}

// ============== API 适配器 ==============
let apiInstanceRef: any = null

export function setApiInstance(api: any) {
    apiInstanceRef = api
}

export const apiInstance = {
    get bp() {
        return apiInstanceRef?.bp || {
            getDashboard: async () => ({ data: null }),
            getResourceDashboard: async () => ({ data: null }),
            updateZoneDashboard: async () => ({ data: null }),
            removeZoneDashboard: async () => ({ data: null }),
            listAllDeviceInfo: async () => ({ data: { list: [] } }),
            getZoneDashboardConfigOssTokenV2: async () => ({ data: null })
        }
    }
}

export async function putOSSImage(_file: File) {
    console.warn('putOSSImage is not implemented in standalone mode')
    return { url: '' }
}

// ============== Store 适配器 ==============
import { defineStore } from 'pinia'

export const useDashboardsStore = defineStore('dashboards-adapter', () => {
    // 适配原来的 dashboardsStore
    return {
        // TODO: 从注入的配置中获取
    }
})

// ============== 通用组件 ==============
// Separate 组件
import { h, defineComponent } from 'vue'

export const Separate = defineComponent({
    name: 'Separate',
    setup() {
        return () => h('div', { class: 'separate' })
    }
})

// CusSelectDeviceModal stub
export const CusSelectDeviceModal = defineComponent({
    name: 'CusSelectDeviceModal',
    props: ['visible'],
    emits: ['update:visible', 'confirm'],
    setup(props, { emit }) {
        return () => props.visible 
            ? h('div', { class: 'modal-placeholder' }, 'Device Select Modal (Stub)')
            : null
    }
})

export function useDeviceData() {
    return {
        devices: [],
        loading: false,
        loadDevices: async () => {}
    }
}

// ============== EditPanel helpers ==============
export interface DirItemType {
    id: string
    name: string
    children?: DirItemType[]
    [key: string]: any
}

export function filterPanelData(data: any) {
    return data
}

export function generatePanelId() {
    return `panel_${Date.now()}`
}

export function validatePanelConfig(config: any) {
    return { valid: true, errors: [] }
}
