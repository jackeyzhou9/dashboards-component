import { ComputedRef, Ref, onMounted, reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { apiInstance } from '@package/ui/api'

const state = reactive({
    deviceList: [] as GetDeviceItem[],
    statusMap: {} as Record<string, GetDeviceItem['status']>,
    _lastRequestTime: 0,
    _lastRequestDashboardTime: 0,
    _lastRequestDashboardId: '' as number | string
})
const MAX_REQUEST_TIME = 10 * 1000
const sassOssUrl = import.meta.env.SAAS_OSS_URL

// 设备指令国际化信息
export interface InstructionInfo {
    [key: string]: {
        i18n: Record<string, string> // 国际化
        enumI18n?: Record<string, string> // 国际化
        icon: Record<string, string> // 图标
    }
}

// 获取设备列表
export interface GetDeviceItem {
    id: string // 设备 Id
    name: string // 设备名称
    category: string // 设备类型
    // 设备指令
    states: {
        name: string // 指令名称
        template: Record<string, any> // 指令模板
    }[]
    canUse: boolean // 是否启用
    // 设备指令国际化
    instruction: InstructionInfo
    // 设备状态
    status: {
        state: 'ONLINE' | 'OFFLINE' // 在线状态
        [key: string]: any // 其他状态
    }
    // 设备控制面板
    controls: any[]
}

export function useMapStore(dashboardId?: Ref<string | number> | ComputedRef<string | number>) {
    const { locale } = useI18n()

    const baseDeviceList = computed(() => {
        return state.deviceList.map(v => ({
            ...v,
            status: state.statusMap[v.id]
        }))
    })

    // 获取国际化指令
    function getInstruction(instruction: InstructionInfo | undefined, name: string) {
        if (!name) return name
        return (
            instruction?.[name]?.i18n?.[locale.value] ||
            instruction?.[name]?.i18n?.['zh-CN'] ||
            name
        )
    }
    // 获取图标
    function getIcon(instruction: InstructionInfo | undefined, name: string) {
        const defaultIcon =
            instruction?.[name]?.icon?.default || 'icons/instruction-icon/default-icon.svg'
        return `${instruction?.[name]?.icon?.light || ''}` || `${sassOssUrl}/${defaultIcon}` || ''
    }
    // 获取设备列表
    async function getDeviceList() {
        // 三分钟内，只请求一次
        if (Date.now() - state._lastRequestTime < MAX_REQUEST_TIME) return
        state._lastRequestTime = Date.now()
        try {
            const { data: res } = await apiInstance.bp.listAllDeviceStatus()
            // 更新设备列表
            state.deviceList = res?.list || []
        } catch (error) {
            console.error(error)
        }
    }
    // 根据仪表盘 Id 获取设备列表
    async function getDashboardDeviceList(id: string | number) {
        // 三分钟内，同一个仪表盘 Id，只请求一次
        if (
            `${state._lastRequestDashboardId}` === `${id}` &&
            Date.now() - state._lastRequestDashboardTime < MAX_REQUEST_TIME
        ) {
            return
        }
        state._lastRequestDashboardTime = Date.now()
        state._lastRequestDashboardId = id
        try {
            const { data: res } = await apiInstance.bp.listDashboardDevice(Number(id))
            const deviceList = res?.list || []
            // 这里不能全部替换，因为有可能设备不全
            for (let i = 0; i < deviceList.length; i++) {
                const index = state.deviceList.findIndex(v => v.id === deviceList[i].id)
                if (index !== -1) {
                    state.deviceList[index] = deviceList[i]
                } else {
                    state.deviceList.push(deviceList[i])
                }
            }
        } catch (error) {
            console.error(error)
        }
    }
    // 更新设备值
    async function updateDeviceStatus(deviceId: string, value: any) {
        const device = state.deviceList.find(v => v.id === deviceId)
        if (!device) return
        const status = {
            ...unref(device.status),
            ...unref(state.statusMap[deviceId]),
            ...unref(value)
        }
        // device.status = {
        //     ...device.status,
        //     ...value
        // }
        // state.statusMap[deviceId] = status
        if (!state.statusMap[deviceId]) {
            state.statusMap[deviceId] = {} as any
        }
        const keys = Object.keys(status)
        for (let i = 0; i < keys.length; i++) {
            const key = keys[i]
            state.statusMap[deviceId][key] = status[key]
        }
    }

    if (!dashboardId) {
        onMounted(() => {
            getDeviceList()
        })
    } else {
        watch(
            () => dashboardId?.value,
            val => {
                // console.log(val)
                val ? getDashboardDeviceList(val) : getDeviceList()
            },
            { immediate: true }
        )
    }
    return {
        state,
        baseDeviceList,
        getInstruction,
        getIcon,
        getDeviceList,
        updateDeviceStatus,
        getDashboardDeviceList
    }
}
