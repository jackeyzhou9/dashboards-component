import { useDashboardStore as useDashboardsStore } from '@/composables/useDashboardStore'
import { apiInstance } from '@/service/initApi'
import { triggerClickEvent } from '@/adapters/package-shared'
import { message } from 'ant-design-vue'
import { useI18n } from '@/toolkit/translate'

type DeviceQueryPageData = Awaited<ReturnType<typeof apiInstance.bp.getDeviceQueryPageData>>['data']

const MAX_CACHE_TIME = 1000 * 60 * 5 // 5 分钟
const state = reactive({
    bucket: '',
    zoneTree: [] as DeviceQueryPageData['zoneTree'][],
    deviceList: [] as DeviceQueryPageData['deviceList'],
    deviceProfile: null as DeviceQueryPageData['deviceProfile'],
    lastFetchTime: 0
})

export function useClickEvent() {
    const dashboardsStore = useDashboardsStore()
    const { t } = useI18n()

    let oldInfo = {
        panelId: '' as string | number,
        hidePanel: [] as string[],
        showPanel: [] as string[]
    }

    // 获取设备数据
    async function fetchDeviceData() {
        if (Date.now() - state.lastFetchTime < MAX_CACHE_TIME) return
        const { data: res } = await apiInstance.bp.getDeviceQueryPageData()
        state.lastFetchTime = Date.now()
        state.bucket = res?.bucket || ''
        state.zoneTree = [].concat(res?.zoneTree || [])
        state.deviceList = res?.deviceList || []
        state.deviceProfile = res?.deviceProfile || null
    }

    /**
     * 切换面板显示隐藏
     * @param showPanelList 显示的面板列表
     * @param hidePanelList 隐藏的面板列表
     * @param panelId 当前面板 id
     * @returns
     */
    function togglePanelShowOrHide(
        showPanelList: string[],
        hidePanelList: string[],
        panelId?: string
    ) {
        const panel = dashboardsStore.panelConfigList.find(v => v?.id === panelId)
        if (panel?.grid?.status === 'hide') return
        const panelConfigList = dashboardsStore.panelConfigList
        const dirList = dashboardsStore.dirList
        const _hidePanel = hidePanelList || []
        // 过滤掉原本就隐藏的
        const oldHidePanel = oldInfo.hidePanel.filter(v => {
            const panel = panelConfigList.find(p => p.id === v)
            const dir = dirList.find(d => d.id === v)
            const isHide = panel?.grid?.hide === true || dir?.hide === true
            return !isHide
        })
        // 过滤掉原本就显示的
        const _showPanel = (showPanelList || []).filter(v => {
            const panel = panelConfigList.find(p => p.id === v)
            const dir = dirList.find(d => d.id === v)
            const isHide = panel?.grid?.hide === true || dir?.hide === true
            return isHide
        })
        const showPanel = dashboardsStore.formatPanelList(_showPanel, _hidePanel)
        const hidePanel = dashboardsStore.formatPanelList(_hidePanel, _showPanel)

        dashboardsStore.setPanelStatus(oldInfo.showPanel, [], 'hide')
        dashboardsStore.setPanelStatus(oldHidePanel, [], 'show')
        dashboardsStore.setPanelStatus(showPanel, [], 'show')
        dashboardsStore.setPanelStatus(hidePanel, [], 'hide')
        oldInfo = { panelId: panelId, hidePanel, showPanel }
    }

    /** 触发 iot 点击事件 */
    async function clickIOTControlEvent(deviceId: string, instructionName: string) {
        try {
            console.log('clickIOTControlEvent', deviceId, instructionName)
            const deviceInfo = state.deviceList.find(item => item.deviceCustomId === deviceId)
            const instruction = instructionName || ''
            const isSuccess = await triggerClickEvent({
                event: 'iotControl',
                params: { deviceInfo, instruction }
            })
            if (isSuccess === false) {
                message.error(t('triggerIotClickEventFailed', true))
            }
        } catch (error: any) {
            console.error(error)
            message.error(t('triggerIotClickEventFailed', true))
        }
    }
    /** 触发 数据源 点击事件 */
    async function clickDataSoureontrolEvent(dataList: any[], dataType: string) {
        try {
            const soureList = (dataList?.[0]?.dataSetList ?? []).map(ele => ({
                ...ele,
                parentObj: ele.parentObj ?? ele.labels?.[0]
            }))
            const isSuccess = await triggerClickEvent({
                event: 'iotControl',
                params: { dataType, datainfo: soureList, type: 'IOT' }
            })
            if (isSuccess === false) {
                message.error(t('triggerIotClickEventFailed', true))
            }
        } catch (error: any) {
            console.error(error)
            message.error(t('triggerClickEventFailed', true))
        }
    }

    onMounted(() => {
        fetchDeviceData()
    })

    return {
        state,
        togglePanelShowOrHide,
        clickIOTControlEvent,
        fetchDeviceData,
        clickDataSoureontrolEvent
    }
}
