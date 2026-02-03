<template>
    <div class="preview-floor-plan">
        <div class="floor-plan--map" ref="mapWrapRef">
            <MapBox
                ref="mapRef"
                v-model:point="state.currentPointId"
                popupType="device"
                :panelDevice="panelDevice"
                :show-zoom="props.config?.isShowZoom"
                :is-can-zoom="config?.isCanZoom"
                :is-can-pan="config?.isCanPan"
                :select-is-pan="config?.selectIsPan"
                :icon-size="config?.pointIconSize"
                @click-map="onClickMap"
                @loadMapDone="onLoadMapDone"
            />
            <div
                class="map-icons"
                :class="{ 'show-zoom': props.config?.isShowZoom }"
                ref="iconBtnListRef"
            >
                <a-popover
                    trigger="click"
                    placement="right"
                    v-model:open="state.showSelectPopover"
                    :getPopupContainer="getPopupContainer"
                    v-if="props.config?.isShowSearch"
                >
                    <template #content>
                        <a-select
                            style="width: 200px"
                            v-model:value="state.currentPointId"
                            show-search
                            :placeholder="t('selectPoint', true)"
                            :options="pointList"
                            :filter-option="filterOption"
                            @change="onSelectPoint"
                            allowClear
                        />
                    </template>
                    <div class="icon-item">
                        <img src="../FloorPlan/icons/search.svg" alt="" />
                    </div>
                </a-popover>
                <a-popover
                    :open="state.showTagPopover"
                    trigger="click"
                    placement="bottomLeft"
                    :getPopupContainer="getPopupContainer"
                    :arrow="false"
                    :overlayInnerStyle="{ padding: '0' }"
                    v-if="props.config?.isShowLabel"
                >
                    <template #content>
                        <FilterTagPopover
                            :style="{ maxHeight: state.maxHeight + 'px' }"
                            :descList="state?.descList"
                            @change="filterTagChange"
                            @close="toggleTagPopover()"
                        />
                    </template>
                    <div class="icon-item" @click.stop="toggleTagPopover()">
                        <img src="../FloorPlan/icons/tag-btn.svg" alt="" />
                    </div>
                </a-popover>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { DefineComponent, PropType } from 'vue'
import { PointItem, DescItem } from '../FloorPlan/types'
import { generateUUID, getPanelPointAlarmColor } from '../FloorPlan/utils'
import MapBox from '../FloorPlan/MapBox.vue'
import 'splitpanes/dist/splitpanes.css'
import { message } from 'ant-design-vue'
import { useI18n } from '@/toolkit/translate'
import { useMQTT } from '@/toolkit/useMQTT'
import { cloneDeep } from 'lodash'
import { useMapStore } from '@/toolkit/useMapStore'
import { PointCategory } from '@package/definition'
import { FloorPlanOptionsType } from '@/types'
import FilterTagPopover from '../FloorPlan/FilterTagPopover.vue'
import { useDashboardStore as useDashboardsStore } from '@/composables/useDashboardStore'

const props = defineProps({
    config: {
        type: Object as PropType<FloorPlanOptionsType>,
        default: null
    },
    panelId: {
        type: String,
        default: ''
    },
    grid: {
        type: Object
    }
})
const { t } = useI18n()
const { baseDeviceList, updateDeviceStatus } = useMapStore()
const dashboardsStore = useDashboardsStore()

const mapRef = ref<DefineComponent<typeof MapBox>>()
const iconBtnListRef = ref<any>()
const mapWrapRef = ref<any>()
const state = reactive({
    showSelectPopover: false,
    showTagPopover: false,
    maxHeight: 400,
    descList: [] as DescItem[],
    pointList: [] as PointItem[], // 点位列表
    mapUrl: '', // 地图地址
    currentPointId: '' // 当前点位ID
})

// 使用到的设备列表
const useDeviceListMap = computed(() => {
    return state.pointList.reduce(
        (prev, cur) => {
            // 没有点 ID，不做订阅
            if (!cur.uuid) return prev
            const devices = cur.panel?.deviceList || []
            devices?.forEach(v => {
                prev.push({ deviceUuid: v.id, id: cur.id as number })
            })
            return prev
        },
        [] as { deviceUuid: string; id: number }[]
    )
})
// 使用到的设备列表 id 组
const useDeviceList = computed(() => useDeviceListMap.value.map(v => v.deviceUuid))
const panelDevice = computed(() => {
    const list = []
    for (let i = 0; i < state.pointList.length; i++) {
        const point = state.pointList[i]
        const devices = point?.panel?.deviceList || []
        list.push({ id: point.uuid, devices: devices })
    }
    return list
})
// 点位列表,用作下拉选项
const pointList = computed(() =>
    state.pointList.map(item => ({ label: item?.name, value: item.uuid }))
)
const _selectPointId = ref('')
const defaultSelectPoint = computed(() => {
    if (_selectPointId.value && state.pointList.find(v => v.uuid === _selectPointId.value)) {
        return _selectPointId.value
    }
    const point = state.pointList.find(v => v.uuid === props.config?.defaultSelectPoint)
    return point?.uuid || ''
})

watch(
    () => defaultSelectPoint.value,
    v => {
        if (!v) return
        nextTick(() => {
            selectPoint(v)
        })
    },
    { immediate: true }
)

let oldGrid = null
watch(
    () => props.grid,
    v => {
        if (v.x !== oldGrid?.x || v.y !== oldGrid?.y || v.w !== oldGrid?.w || v.h !== oldGrid?.h) {
            nextTick(() => {
                toggleTagPopover(false)
            })
        }
        oldGrid = cloneDeep(v)
    },
    { deep: true }
)
// watch(
//     () => [panelDevice.value, baseDeviceList.value],
//     v => {
//         if (v) {
//             const color = getPanelPointAlarmColor(
//                 state.currentPointId,
//                 panelDevice.value,
//                 baseDeviceList.value
//             )
//             mapRef.value?.modifyPoint(state.currentPointId, {
//                 color,
//                 isRed: !!color
//             })
//         }
//     },
//     { deep: true }
// )

useMQTT({
    useDeviceList,
    // 接收消息
    onMessage(topic, message) {
        // 更新设备信息
        updateDeviceStatus(topic, message.status)
        for (let i = 0; i < state.pointList.length; i++) {
            const point = state.pointList[i]
            const devices = point?.panel?.deviceList || []
            const item = devices?.find(v => v.id === topic)
            if (!item) continue
            const color = getPanelPointAlarmColor(
                point.uuid,
                panelDevice.value,
                baseDeviceList.value
            )
            // 更新点样式
            mapRef.value?.modifyPoint(point.uuid, {
                color,
                isRed: !!color,
                icon: point.icon
            })
        }
    }
})

function getPopupContainer() {
    return document.querySelector('.vgl-layout--content') as HTMLElement
}
// 过滤选项
function filterOption(input: string, option: any) {
    return option.label.toLowerCase().indexOf(input.toLowerCase()) >= 0
}
// 过滤标签变化
function filterTagChange(tags?: string[]) {
    loadPoint({ icons: tags })
}
// 初始化数据
async function initData() {
    const imageUrl = props.config?.mapUrl
    state.descList = props.config?.descList || []
    toggleMap(imageUrl || '')
}
// 切换地图
async function toggleMap(image: string) {
    state.mapUrl = image || ''
    if (!image) return
    mapRef.value?.reset()
    await loadMap(image)
    loadPoint()
}
// 加载图
async function loadMap(image: string) {
    await mapRef.value?.getMap() // 确保地图实例已经创建
    await mapRef.value?.setImageLayer(image) // 设置地图背景
}
// 加载地图数据
function loadPoint({ icons }: { icons?: string[] } = {}) {
    state.pointList = []
    state.currentPointId = ''
    nextTick(async () => {
        await mapRef.value?.getMap() // 确保地图实例已经创建
        await mapRef.value?.clearAllPoints() // 清空地图上的点
        const points = props.config?.pointList || []
        const pointList = await Promise.all(
            points.map(async v => {
                const point = {
                    uuid: v.uuid || generateUUID(),
                    name: v.name || '',
                    icon: v.icon || '',
                    category: v.category || 0,
                    devices: cloneDeep(v.devices),
                    forms: cloneDeep(v.forms),
                    extension: cloneDeep(v.extension),
                    panel: cloneDeep(v.panel),
                    disabled: v.category === PointCategory.Form
                }
                // 判断是否有警报
                const color = getPanelPointAlarmColor(
                    point.uuid,
                    panelDevice.value,
                    baseDeviceList.value
                )
                // 判断是否需要过滤
                if (icons && !icons.includes(v.icon)) return false
                await mapRef.value?.addPoint(
                    {
                        id: point.uuid,
                        name: point.name,
                        icon: point.icon,
                        coordinates: point.extension.coordinates,
                        disabled: point.disabled
                    },
                    { isCheck: false, color, isRed: !!color }
                )
                return point
            })
        )
        state.pointList = pointList.filter(Boolean) as PointItem[]
    })
}
/* ------------ END ------------ */

/* ------------ 点操作 ------------ */
// 点击地图
function onClickMap(_e: any, features: any[]) {
    // 选中点
    // 如果点击的是点位，判断是聚合点还是单个点
    if (features?.length) {
        // 如果是单个点，直接选中
        if (features?.length === 1) {
            selectPoint(features[0].getId())
            return
        }
        return
    }
    mapRef.value?.unSelectPoint(state.currentPointId)
    state.currentPointId = ''
    togglePoint('')
}
// 选中点
async function selectPoint(uuid: string) {
    const point = state.pointList.find(v => v.uuid === uuid)
    _selectPointId.value = ''
    // 如果是不可用点
    if (point?.disabled) {
        message.warning(t('pointsCannotBeEdited', true))
        mapRef.value?.unSelectPoint(state.currentPointId)
        state.currentPointId = ''
        return
    }
    // 先取消之前选中的点
    mapRef.value?.unSelectPoint(state.currentPointId)
    state.currentPointId = uuid
    _selectPointId.value = uuid
    // 选中当前点,并设置表单数据
    nextTick(() => {
        mapRef.value?.selectPoint(state.currentPointId)
        togglePoint(state.currentPointId)
    })
}
let oldInfo = {
    pointId: '' as string | number,
    panelId: '' as string | number,
    hidePanel: [] as string[],
    showPanel: [] as string[],
    unSelectHidePanel: true
}
function togglePoint(pointId: string | number) {
    const panel = dashboardsStore.panelConfigList.find(v => v?.id === props?.panelId)
    const point = panel?.FloorPlanOptions?.pointList?.find(v => v?.uuid === pointId)
    const panelConfigList = dashboardsStore.panelConfigList
    const dirList = dashboardsStore.dirList
    const _hidePanel = point?.panel?.hidePanelList || []
    // const _hidePanel = (point?.panel?.hidePanelList || []).filter(v => {
    //     const panel = panelConfigList.find(p => p.id === v)
    //     const dir = dirList.find(d => d.id === v)
    //     return !(panel?.grid?.hide === true || dir?.hide === true)
    // })
    const oldHidePanel = oldInfo.hidePanel.filter(v => {
        const panel = panelConfigList.find(p => p.id === v)
        const dir = dirList.find(d => d.id === v)
        return !(panel?.grid?.hide === true || dir?.hide === true)
    })
    // const _showPanel = point?.panel?.showPanelList || []
    // 过滤掉原本就显示的
    const _showPanel = (point?.panel?.showPanelList || []).filter(v => {
        const panel = panelConfigList.find(p => p.id === v)
        const dir = dirList.find(d => d.id === v)
        return panel?.grid?.hide === true || dir?.hide === true
    })
    const showPanel = dashboardsStore.formatPanelList(_showPanel, _hidePanel)
    const hidePanel = dashboardsStore.formatPanelList(_hidePanel, _showPanel)
    const unSelectHidePanel = point?.panel?.unSelectHidePanel ?? true
    if (oldInfo.unSelectHidePanel !== false) {
        dashboardsStore.setPanelStatus(oldInfo.showPanel, [], 'hide')
    }
    dashboardsStore.setPanelStatus(oldHidePanel, [], 'show')
    dashboardsStore.setPanelStatus(showPanel, [], 'show')
    dashboardsStore.setPanelStatus(hidePanel, [], 'hide')
    oldInfo = { pointId, panelId: props?.panelId, hidePanel, showPanel, unSelectHidePanel }
}
// 选择点
function onSelectPoint(id: string) {
    selectPoint(id)
}
// 切换图例显示状态
function toggleTagPopover(bool?: boolean) {
    state.showTagPopover = typeof bool === 'boolean' ? bool : !state.showTagPopover
    state.maxHeight = 400
    if (state.showTagPopover) {
        const wrapRect = mapWrapRef.value?.getBoundingClientRect() || { top: 0, height: 0 }
        const btnRect = iconBtnListRef.value?.getBoundingClientRect() || { top: 0, height: 0 }
        state.maxHeight = wrapRect.height - (btnRect.top - wrapRect.top) - btnRect.height
    }
}
// 销毁组件
function destroy() {
    state.pointList = []
    state.descList = []
    state.mapUrl = ''
    state.currentPointId = ''
    oldInfo = {
        pointId: '',
        panelId: '',
        hidePanel: [],
        showPanel: [],
        unSelectHidePanel: true
    }
    oldGrid = null
}
let timer: any
// 地图加载完成
function onLoadMapDone() {
    clearTimeout(timer)

    // 修复偶尔拿不到地图数据的问题
    if (!panelDevice.value?.length) {
        timer = setTimeout(() => {
            onLoadMapDone()
        }, 200)
        return
    }
    // 如果有图例，默认展开
    if (props.config?.isShowLabel && state?.descList?.length) {
        const onOff = props.config?.isShowLabelImmediately ?? true
        toggleTagPopover(onOff)
    }
}

onMounted(() => {
    initData()
})
onUnmounted(() => {
    destroy()
})
</script>

<style lang="scss" scoped>
.preview-floor-plan {
    width: 100%;
    height: 100%;
    .map-icons {
        position: absolute;
        left: 0;
        top: 20px;
        width: 30px;
        &.show-zoom {
            top: 96px;
        }
        .icon-item {
            width: 30px;
            height: 30px;
            margin-bottom: 8px;
            cursor: pointer;
            img {
                display: block;
                width: 100%;
                height: 100%;
            }
            &:hover {
                opacity: 0.7;
            }
        }
    }
    .floor-plan--map {
        height: 100%;
        box-sizing: border-box;
        position: relative;
    }
}
</style>
