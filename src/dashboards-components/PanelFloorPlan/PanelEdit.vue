<template>
    <div class="edit-floor-plan">
        <div class="edit-map">
            <splitpanes horizontal :class="{ 'show-form': showForm }">
                <pane :min-size="MAP_MIN_SCALE" :size="mapScale" class="pb-[20px]">
                    <div class="floor-plan--map">
                        <MapBox
                            ref="mapRef"
                            :point="state.currentPointId"
                            is-edit
                            popupType="device"
                            :panelDevice="panelDevice"
                            @click-map="onClickMap"
                            :is-can-zoom="config?.isCanZoom"
                            :select-is-pan="config?.selectIsPan"
                            :icon-size="config?.pointIconSize"
                            :class="{ 'add-point': state.addPointFlag }"
                        />
                        <div class="map-icons">
                            <div class="icon-item" @click.stop="togglePointFlag">
                                <img src="../FloorPlan/icons/markingpoint.svg" alt="" />
                            </div>
                            <div class="icon-item" @click="clearAllPoint">
                                <img src="../FloorPlan/icons/clearpoint.svg" alt="" />
                            </div>
                            <div class="icon-item" @click="openMapModal">
                                <img src="../FloorPlan/icons/changemap.svg" alt="" />
                            </div>
                            <div class="icon-item" @click="openTagModal">
                                <img src="../FloorPlan/icons/tag-btn.svg" alt="" />
                            </div>
                        </div>
                        <a-button type="primary" class="map-list" @click="openPointList">
                            <template #icon>
                                <img src="../FloorPlan/icons/pointlist.svg" alt="" />
                            </template>
                        </a-button>
                        <DrawerEdit
                            ref="drawerRef"
                            v-model:point-list="state.pointList"
                            :point-id="state.currentPointId"
                            :panelId="panelId"
                            @change="onDrawerChange"
                        />
                    </div>
                </pane>
                <pane v-show="showForm" :size="100 - mapScale">
                    <MapForm
                        ref="mapFormRef"
                        :show="showForm"
                        :panelId="panelId"
                        @save="savePoint"
                        @delete="delConfirm"
                        @change-name="changeName"
                        @change-icon="changeIcon"
                    />
                </pane>
            </splitpanes>
        </div>
        <MapModal ref="mapModalRef" />
        <TagModal ref="tagModalRef" />
    </div>
</template>

<script setup lang="ts">
import { DefineComponent, PropType } from 'vue'
import { PointItem, DescItem } from '../FloorPlan/types'
import {
    generateUUID,
    isEqualObject,
    formatPointData,
    // hasPanelAlarm,
    getPanelPointAlarmColor
} from '../FloorPlan/utils'
import { DEFAULT_POINT_ICON_KEY } from '../FloorPlan/contents'
import MapForm from '../FloorPlan/mapForm/index.vue'
import MapBox from '../FloorPlan/MapBox.vue'
import MapModal from '../FloorPlan/MapModal.vue'
import TagModal from '../FloorPlan/TagModal.vue'
import DrawerEdit from '../FloorPlan/DrawerEdit.vue'
import { Splitpanes, Pane } from 'splitpanes'
import 'splitpanes/dist/splitpanes.css'
import { Modal, message } from 'ant-design-vue'
import { useI18n } from '@/toolkit/translate'
import { useMQTT } from '@/toolkit/useMQTT'
import { useRoute } from 'vue-router'
import { cloneDeep } from 'lodash'
import { useMapStore } from '@/toolkit/useMapStore'
import { PointCategory } from '@package/definition'
import { FloorPlanOptionsType } from '@/types'

const MAP_MIN_SCALE = 40 // 默认最小地图比例

const emit = defineEmits<{
    (e: 'change', value: FloorPlanOptionsType): void
}>()
const props = defineProps({
    config: {
        type: Object as PropType<FloorPlanOptionsType>,
        default: null
    },
    panelId: {
        type: String,
        default: ''
    }
})
const route = useRoute()
const { t } = useI18n()
const { baseDeviceList, updateDeviceStatus } = useMapStore()

const drawerRef = ref<DefineComponent<typeof DrawerEdit>>()
const mapModalRef = ref<DefineComponent<typeof MapModal>>()
const tagModalRef = ref<DefineComponent<typeof MapModal>>()
const mapRef = ref<DefineComponent<typeof MapBox>>()
const mapFormRef = ref<DefineComponent<typeof MapForm>>()
const state = reactive({
    descList: [] as DescItem[],
    pointList: [] as PointItem[], // 点位列表
    mapUrl: '', // 地图地址
    currentPointId: '', // 当前点位ID
    mapScale: 60, // 地图比例
    addPointFlag: false // 添加点位标识
})

const currentPoint = computed(() =>
    state.pointList.find(item => item.uuid === state.currentPointId)
)
const showForm = computed(() => state.currentPointId !== '') // 是否显示表单
const mapScale = computed(() => (showForm.value ? state.mapScale : 100)) // 地图显示比例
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

const defaultSelectPoint = computed(() => {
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

watch(
    () => [panelDevice.value, baseDeviceList.value],
    v => {
        if (v) {
            const color = getPanelPointAlarmColor(
                state.currentPointId,
                panelDevice.value,
                baseDeviceList.value
            )
            mapRef.value?.modifyPoint(state.currentPointId, {
                color,
                isRed: !!color
            })
        }
    },
    { deep: true }
)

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

// 打开图例
async function openTagModal() {
    try {
        const descList = await tagModalRef.value?.open(null, state?.descList || [])
        state.descList = descList
        emitConfigChange()
    } catch (error) {
        console.error(error)
    }
}

// 打开上传地图弹窗
async function openMapModal() {
    const data = await mapModalRef.value?.open({
        image: props.config?.mapUrl,
        mode: 'image'
    })
    mapRef.value?.clearAllPoints()
    state.pointList = []
    state.currentPointId = ''
    toggleMap(data.image)
    emitConfigChange()
}
// // 打开绘制
// function openDraw() {
//     mapRef.value?.openDraw()
// }
// 打开点位列表
function openPointList() {
    drawerRef.value?.open()
}
// 比较是否有改动
function compareChange() {
    if (!currentPoint.value) return false
    if (!currentPoint.value['__isNew__']) {
        if (!state.currentPointId) return false
        const oldVal = currentPoint.value
        const coordinates = mapRef.value?.getPointGeometry(state.currentPointId)
        const formData = mapFormRef.value?.getFormData()
        const newVal = {
            ...oldVal,
            ...formData,
            extension: {
                ...formData.extension,
                ...(coordinates && { coordinates })
            }
        }
        // 比较是否有改动
        if (isEqualObject(oldVal, newVal)) {
            return false
        }
    }
    return new Promise(resolve => {
        Modal.confirm({
            title: t('warning', true),
            content: `${t('thePointHasNotBeenSavedDoYouWantToGiveUpEditingTheCurrentPoint', true)}？`,
            okType: 'danger',
            centered: true,
            closable: true,
            wrapClassName: 'confirm-modal',
            cancelText: `${t('save', true)}`,
            okText: `${t('giveUp', true)}`,
            async onOk() {
                // 如果没有 id 表示没保存，直接删除，否则需要还原
                if (currentPoint.value?.['__isNew__']) {
                    delPoint()
                } else {
                    const color = getPanelPointAlarmColor(
                        state.currentPointId,
                        panelDevice.value,
                        baseDeviceList.value
                    )
                    mapRef.value?.modifyPoint(state.currentPointId, {
                        icon: currentPoint.value?.icon,
                        popupHtml: currentPoint.value?.name,
                        color,
                        isRed: !!color,
                        ...(currentPoint.value?.extension?.coordinates && {
                            coordinates: currentPoint.value?.extension?.coordinates
                        })
                    })
                }
                resolve(false)
            },
            async onCancel(_cb, e) {
                // 点击右上角关闭
                if (e) {
                    resolve(true)
                    return Promise.resolve()
                }
                // 保存点位
                const isValid = await mapFormRef.value?.checkForm()
                if (!isValid) return
                await savePoint()
                resolve(false)
                return Promise.resolve()
            }
        })
    })
}
// 抽屉变化
function onDrawerChange(uuid: string) {
    if (!uuid) return
    selectPoint(uuid)
}

/* ------------ 初始化 ------------ */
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
function loadPoint({ icons, selectPointId }: { icons?: string[]; selectPointId?: string } = {}) {
    nextTick(async () => {
        await mapRef.value?.getMap() // 确保地图实例已经创建
        await mapRef.value?.clearAllPoints() // 清空地图上的点
        state.pointList = []
        let points = props.config?.pointList || []
        if (icons?.length) {
            points = points.filter(v => icons.includes(v.icon))
        }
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
                // state.pointList.push(point)
                return point
            })
        )
        state.pointList = pointList
        // 延迟是因为下面的表单弹出来的时候，会有一个动画，如果不延迟，会导致地图缩放不准确
        setTimeout(() => {
            const firstPoint = state.pointList.find(v => !v.disabled)
            const defaultPoint = selectPointId || defaultSelectPoint.value || route.query?.pointUUID
            const isExist = state.pointList.find(v => v.uuid === defaultPoint) // 判断是否存在
            if (isExist) {
                selectPoint(defaultPoint as string)
                return
            }
            // 默认选中第一个点
            selectPoint(selectPointId || firstPoint?.uuid || '')
        }, 200)
    })
}
/* ------------ END ------------ */

/* ------------ 点操作 ------------ */
// 切换添加点位标识
function togglePointFlag() {
    state.addPointFlag = !state.addPointFlag
}
// 点击地图
function onClickMap(e: any, features: any[]) {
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
    // 添加点位
    if (state.addPointFlag) {
        addPoint(e.coordinate)
        return
    }
}
// 添加点位
async function addPoint(coordinates: [number, number]) {
    // 先判断是否点太近或者在图片外面
    const isOut = await mapRef.value?.hasInImgViewArea(coordinates)
    if (!isOut) return
    const isTooClose = await mapRef.value?.checkPointIsTooClose(coordinates)
    if (!isTooClose) return
    const hasChange = await compareChange()
    if (hasChange) return
    state.addPointFlag = false
    const point: PointItem = {
        uuid: `${generateUUID()}`,
        name: 'Point',
        icon: DEFAULT_POINT_ICON_KEY,
        category: 0,
        extension: { coordinates },
        forms: [],
        devices: [],
        panel: {
            deviceList: [],
            showPanelList: [],
            hidePanelList: [],
            unSelectHidePanel: true
        }
    }
    point['__isNew__'] = true
    const feature = await mapRef.value?.addPoint({
        id: point.uuid,
        name: point.name,
        icon: point.icon,
        coordinates: point.extension.coordinates
    })
    if (!feature) return
    // state.pointList.push(point)
    state.pointList.unshift(point)
    selectPoint(point.uuid)
    emitConfigChange()
}
// 选中点
async function selectPoint(uuid: string) {
    if (state.currentPointId === uuid) return
    if (!uuid) {
        mapRef.value?.unSelectPoint(state.currentPointId)
        state.currentPointId = ''
        return
    }
    const point = state.pointList.find(v => v.uuid === uuid)
    if (state.currentPointId !== uuid) {
        const hasChange = await compareChange()
        if (hasChange) return
    }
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
    // 选中当前点,并设置表单数据
    nextTick(() => {
        mapRef.value?.selectPoint(state.currentPointId)
        mapFormRef.value?.setData(currentPoint.value)
    })
}
// 清空所有点位
function clearAllPoint() {
    Modal.confirm({
        title: t('warning', true),
        content: `${t('doYouWantToDeleteAllPoints', true)}？`,
        okType: 'danger',
        centered: true,
        wrapClassName: 'confirm-modal',
        async onOk() {
            mapRef.value?.clearAllPoints()
            state.pointList = []
            state.currentPointId = ''
            emitConfigChange()
        },
        onCancel() {}
    })
}
// 删除点位提示
function delConfirm() {
    Modal.confirm({
        title: t('warning', true),
        content: `${t('areYouSureYouWantToDeleteThisData', true)}？`,
        okType: 'danger',
        centered: true,
        wrapClassName: 'confirm-modal',
        async onOk() {
            await delPoint()
            const firstPoint = state.pointList.find(v => v.category === 0)
            selectPoint(firstPoint?.uuid || '')
        },
        onCancel() {}
    })
}
// 删除点位
async function delPoint() {
    const index = state.pointList.findIndex(item => item.uuid === state.currentPointId)
    if (index === -1) return
    mapRef.value?.deletePoint(state.currentPointId)
    state.pointList.splice(index, 1)
    emitConfigChange()
}
// 保存点位
async function savePoint(_?: any, showToast?: boolean) {
    try {
        const data = { ...currentPoint.value, ...mapFormRef.value?.getFormData() }
        const devices = (data?.devices || []).filter(v => v.id)
        const params = {
            uuid: data.uuid,
            name: data.name,
            icon: data.icon,
            category: data.category,
            panel: data.panel,
            extension: {
                ...data.extension,
                // 保存坐标，这里要转成字符串，否则会出现精度问题
                coordinates: (mapRef.value?.getPointGeometry(state.currentPointId) || [0, 0]).map(
                    v => `${v}`
                )
            },
            devices
        }
        const index = state.pointList.findIndex(v => v.uuid === data.uuid)
        const point = formatPointData({ ...params }, false)
        if (!point) {
            message.error(t('saveFailed', true))
            return
        }
        state.pointList[index] = point // 更新点位列表
        emitConfigChange()
        // currentMap.value!.points.push(point) // 地图缓存数据
        showToast && message.success(t('saved', true))
        const color = getPanelPointAlarmColor(
            state.currentPointId,
            panelDevice.value,
            baseDeviceList.value
        )
        mapRef.value?.modifyPoint(state.currentPointId, {
            color,
            isRed: !!color,
            icon: point.icon,
            popupHtml: point.name
        })
    } catch (error) {
        console.error(error)
        message.error(t('saveFailed', true))
    }
}
// 发布配置变化
function emitConfigChange() {
    nextTick(() => {
        emit(
            'change',
            cloneDeep({
                ...props.config,
                pointList: state.pointList,
                descList: state.descList,
                mapUrl: state.mapUrl
            })
        )
    })
}
// 修改点位图标
function changeIcon(v: string) {
    const color = getPanelPointAlarmColor(
        state.currentPointId,
        panelDevice.value,
        baseDeviceList.value
    )
    // 修改地图上的点位图标
    mapRef.value?.modifyPoint(state.currentPointId, {
        icon: v,
        color,
        isRed: !!color
    })
    emitConfigChange()
}
// 修改点位名称
function changeName(v: string) {
    // 修改地图上的点位名称
    mapRef.value?.modifyPoint(state.currentPointId, {
        popupHtml: v
    })
    emitConfigChange()
}
/* ------------ END ------------ */

// 计算比例
function calcScale() {
    // 获取容器高度，计算 300 的比例，这个 300 是指下面的表单的高度，最好是能直接把表单全部显示出来，但是要保证地图最小比例不低于 MAP_MIN_SCALE
    const height = document.querySelector('.edit-map')?.clientHeight
    let scale = height ? 300 / height : 0.3
    scale = Math.floor(scale * 100)
    const mapScale = 100 - scale > MAP_MIN_SCALE ? 100 - scale : MAP_MIN_SCALE
    // 解决首次设置不生效问题
    state.mapScale = mapScale + 0.01
    nextTick(() => {
        state.mapScale = mapScale
    })
}
// 销毁组件
function destroy() {
    state.mapScale = 60
    state.pointList = []
    state.descList = []
    state.mapUrl = ''
    state.currentPointId = ''
    state.addPointFlag = false
}
// 触发保存
function onSave() {
    return mapFormRef.value?.onSave()
}

onMounted(() => {
    calcScale()
    initData()
})
onUnmounted(() => {
    destroy()
})

defineExpose({ onSave })
</script>

<style lang="scss" scoped>
.edit-floor-plan {
    width: 100%;
    height: 100%;
    .edit-map {
        height: 100%;
        position: relative;
        .map-icons {
            position: absolute;
            left: 0;
            top: 96px;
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
        .map-list {
            position: absolute;
            right: 20px;
            top: 20px;
            z-index: 1;
            padding: 0;
            border: 0;
            background: transparent;
            line-height: 1;
            img {
                width: 30px;
                height: 30px;
                display: block;
                margin: 0 auto;
            }
        }
        .floor-plan--map {
            height: 100%;
            box-sizing: border-box;
        }
        :deep(.floor-plan) {
            &.add-point {
                cursor:
                    url('../FloorPlan/icons/markingpoint.svg') 22 22,
                    auto;
            }
        }
        :deep(.splitpanes) {
            position: relative;
            height: 100%;
            box-sizing: border-box;
            &.show-form {
                .splitpanes__splitter {
                    display: block;
                }
            }
            .splitpanes__pane {
                position: relative;
                background-color: #fff;
                box-sizing: border-box;
            }
            .splitpanes__splitter {
                display: none;
                border: 0 !important;
                background-color: #fff;
                height: 6px;
                width: 100%;
                &::after,
                &::before {
                    display: none;
                }
            }
        }
    }
}
</style>
