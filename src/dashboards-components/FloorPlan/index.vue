<template>
    <div class="edit-floor-plan">
        <div class="edit-header">
            <div class="header-icon">
                <img src="./icons/icon.svg" alt="" />
            </div>
            <div class="header-list">
                <a-radio-group
                    ref="radioGroupRef"
                    v-model:value="state.currentMapId"
                    @change="onMapChange"
                    :class="{ 'sort-list': state.sort }"
                >
                    <a-radio-button v-for="v in state.mapList" :value="v.id" :key="v.id">
                        <div class="item-handle">
                            <IconDrag />
                        </div>
                        {{ v.name }}
                        <EditOutlined @click.stop.prevent="openMapModal('name', v)" />
                    </a-radio-button>
                </a-radio-group>
            </div>
            <div class="header-btns">
                <template v-if="state.sort">
                    <a-button class="sort-btn" type="primary" @click="cancelSort">
                        <CloseOutlined />
                    </a-button>
                    <a-button class="sort-btn" type="primary" @click="saveSort">
                        <IconSave />
                    </a-button>
                </template>
                <template v-else>
                    <a-button class="icon-btn" @click="openSort">
                        <template #icon>
                            <img src="./icons/sort.svg" alt="" />
                        </template>
                    </a-button>
                    <a-button class="icon-btn" @click="deleteMap">
                        <template #icon>
                            <img src="../../../../assets/icon-del.svg" alt="" />
                        </template>
                    </a-button>
                    <a-button type="primary" class="add-btn" @click="addMap">
                        <template #icon>
                            <PlusOutlined />
                        </template>
                        {{ t('addMap', true) }}</a-button
                    >
                    <!-- <a-button type="primary" @click="openDraw">开启绘制</a-button> -->
                </template>
            </div>
        </div>
        <div class="edit-map">
            <splitpanes horizontal :class="{ 'show-form': showForm }">
                <pane :min-size="MAP_MIN_SCALE" :size="mapScale">
                    <MapBox
                        ref="mapRef"
                        :point="state.currentPointId"
                        is-edit
                        @click-map="onClickMap"
                        :class="{ 'add-point': state.addPointFlag }"
                    />
                    <div class="map-icons">
                        <div class="icon-item" @click.stop="togglePointFlag">
                            <img src="./icons/markingpoint.svg" alt="" />
                        </div>
                        <div class="icon-item" @click="clearAllPoint">
                            <img src="./icons/clearpoint.svg" alt="" />
                        </div>
                        <div class="icon-item" @click="openMapModal('image', currentMap)">
                            <img src="./icons/changemap.svg" alt="" />
                        </div>
                        <div class="icon-item" @click="openTagModal">
                            <img src="./icons/tag-btn.svg" alt="" />
                        </div>
                    </div>
                    <a-button
                        type="primary"
                        class="map-list"
                        @click="openPointList"
                        v-if="!state.sort"
                    >
                        <template #icon>
                            <img src="./icons/pointlist.svg" alt="" />
                        </template>
                    </a-button>
                    <DrawerEdit
                        ref="drawerRef"
                        v-model:point-list="state.pointList"
                        :point-id="state.currentPointId"
                        @change="onDrawerChange"
                    />
                </pane>
                <pane v-show="showForm" :size="100 - mapScale">
                    <MapForm
                        ref="mapFormRef"
                        @save="savePoint"
                        @delete="delConfirm"
                        @change-name="changeName"
                        @change-icon="changeIcon"
                    />
                </pane>
            </splitpanes>
        </div>
        <MapModal :dashboardId="dashboardId" ref="mapModalRef" />
        <TagModal ref="tagModalRef" />
    </div>
</template>

<script setup lang="ts">
import { DefineComponent, ref, computed, reactive, nextTick, onMounted, onUnmounted } from 'vue'
import { PointItem, MapItem } from './types'
import {
    debounce,
    generateUUID,
    isEqualObject,
    formatPointData,
    hasAlarm,
    indoorApi
} from './utils'
import { DEFAULT_POINT_ICON_KEY } from './contents'
import MapBox from './MapBox.vue'
import MapForm from './mapForm/index.vue'
import MapModal from './MapModal.vue'
import TagModal from './TagModal.vue'
import DrawerEdit from './DrawerEdit.vue'
import { CloseOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons-vue'
import { Splitpanes, Pane } from 'splitpanes'
import 'splitpanes/dist/splitpanes.css'
import { Modal, message } from 'ant-design-vue'
import { useI18n } from '@/toolkit/translate'
import { useMQTT } from '@/toolkit/useMQTT'
import { useRoute } from 'vue-router'
import { cloneDeep } from 'lodash'
import { useMapStore } from '@/toolkit/useMapStore'
import { useDraggable } from 'vue-draggable-plus'
import IconSave from '@/assets/icon-save.svg?component'
import IconDrag from './icons/drag.svg?component'
import { PointCategory } from '@package/definition'
import { apiInstance } from '@/service/initApi'

const MAP_MIN_SCALE = 40 // 默认最小地图比例

const emit = defineEmits<{
    (e: 'back'): void
}>()

const route = useRoute()
const { t } = useI18n()
const { baseDeviceList, updateDeviceStatus } = useMapStore()

const radioGroupRef = ref<any>()
const drawerRef = ref<DefineComponent<typeof DrawerEdit>>()
const mapModalRef = ref<DefineComponent<typeof MapModal>>()
const tagModalRef = ref<DefineComponent<typeof MapModal>>()
const mapRef = ref<DefineComponent<typeof MapBox>>()
const mapFormRef = ref<DefineComponent<typeof MapForm>>()
const state = reactive({
    mapList: [] as MapItem[], // 仪表盘关联地图列表
    currentMapId: '' as string | number, // 当前地图ID
    pointList: [] as PointItem[], // 点位列表
    currentPointId: '', // 当前点位ID
    mapScale: 60, // 地图比例
    addPointFlag: false, // 添加点位标识
    sort: false, // 是否开启排序
    sortBeforeInfo: null as any // 排序前的信息
})

const currentMap = computed(() => state.mapList.find(v => v.id === state.currentMapId))
const currentPoint = computed(() =>
    state.pointList.find(item => item.uuid === state.currentPointId)
)
const showForm = computed(() => state.currentPointId !== '') // 是否显示表单
const mapScale = computed(() => (showForm.value ? state.mapScale : 100)) // 地图显示比例
const dashboardId = computed(() => Number(route.params.id))
// 使用到的设备列表
const useDeviceListMap = computed(() => {
    return state.pointList.reduce(
        (prev, cur) => {
            // 没有点 ID，不做订阅
            if (!cur.id) return prev
            const devices = cur.devices || []
            devices?.forEach(v => {
                if (!prev.find(m => m[0] === v.id)) {
                    prev.push({ deviceUuid: v.id, id: cur.id as number })
                }
            })
            return prev
        },
        [] as { deviceUuid: string; id: number }[]
    )
})
// 使用到的设备列表 id 组
const useDeviceList = computed(() => useDeviceListMap.value.map(v => v.deviceUuid))
const mapList = computed({
    get: () => state.mapList,
    set: (v: MapItem[]) => {
        state.mapList = v
    }
})

useDraggable(radioGroupRef, mapList, {
    animation: 350,
    handle: '.item-handle',
    ghostClass: 'item-ghost'
})

useMQTT({
    useDeviceList,
    // 接收消息
    onMessage(topic, message) {
        // 更新设备信息
        updateDeviceStatus(topic, message.status)
        for (let i = 0; i < state.pointList.length; i++) {
            const point = state.pointList[i]
            if (!point?.devices?.length) continue
            const device = point.devices.find(v => v.id === topic)
            if (!device) continue
            // 更新点样式
            mapRef.value?.modifyPoint(point.uuid, {
                isRed: hasAlarm(point, baseDeviceList.value),
                icon: point.icon
            })
        }
    }
})

// 打开图例
async function openTagModal() {
    if (state.sort) return
    try {
        const descList = await tagModalRef.value?.open(
            currentMap.value?.id,
            currentMap.value?.extension?.descList || []
        )
        currentMap.value!.extension!.descList = descList
    } catch (error) {
        console.log(error)
    }
}

// 地图切换
const onMapChange = debounce(() => {
    if (state.sort) return
    toggleMap(currentMap.value?.image || '')
}, 300)
// 打开上传地图弹窗
async function openMapModal(mode: 'image' | 'name', v?: MapItem) {
    if (!mode || !v || state.sort) return
    const data = await mapModalRef.value?.open({
        id: v?.id,
        image: v?.image,
        name: v?.name,
        mode
    })
    const item = state.mapList.find(v => v.id === data.id)
    if (item) {
        item.image = data.image
        item.name = data.name
    }
    if (mode === 'image') {
        toggleMap(data.image)
    }
}
// 添加地图
async function addMap() {
    const data: MapItem = await mapModalRef.value?.open({
        mode: 'add'
    })
    state.mapList.unshift(data)
    state.currentMapId = data.id
    toggleMap(data.image)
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
    if (currentPoint.value.id) {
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
                if (!currentPoint.value?.id) {
                    delPoint()
                } else {
                    mapRef.value?.modifyPoint(state.currentPointId, {
                        icon: currentPoint.value?.icon,
                        popupHtml: currentPoint.value?.name,
                        isRed: hasAlarm(currentPoint.value as PointItem, baseDeviceList.value),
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
// 删除地图
function deleteMap() {
    Modal.confirm({
        title: t('warning', true),
        content: `${t('areYouSureToDeleteTheCurrentMap', true)}?`,
        okType: 'danger',
        centered: true,
        wrapClassName: 'confirm-modal',
        onOk: async () => {
            // 如果只有一个地图，删除仪表盘,并返回列表
            if (state.mapList.length === 1) {
                await indoorApi(route.query.source as string).removeDashboard(dashboardId.value)
                emit('back')
                return
            }
            await indoorApi(route.query.source as string).removeIndoorMap(
                Number(state.currentMapId)
            )
            const index = state.mapList.findIndex(v => v.id === state.currentMapId)
            state.mapList.splice(index, 1)
            state.currentMapId = state.mapList[0]?.id || ''
            toggleMap(currentMap.value?.image || '')
        }
    })
}
// 抽屉变化
function onDrawerChange(uuid: string) {
    if (!uuid) return
    selectPoint(uuid)
}
// 还原点
function restorePoint(isSave = false) {
    if (!state.sortBeforeInfo) {
        loadPoint()
    } else {
        const { selectPointId, oldList, addPointFlag } = state.sortBeforeInfo
        // 如果是保存，则不还原排序
        if (!isSave) {
            state.mapList = state.mapList.sort(
                (a, b) => oldList.indexOf(a.id) - oldList.indexOf(b.id)
            )
        }
        // 还原添加点标识
        state.addPointFlag = addPointFlag
        const point = state.pointList.find(v => v.uuid === selectPointId)
        // 重新加载点
        if (point) {
            loadPoint({ selectPointId })
        }
    }
    state.sortBeforeInfo = null
}
// 打开排序
async function openSort() {
    state.sortBeforeInfo = {
        oldList: state.mapList.map(v => v.id),
        selectPointId: state.currentPointId,
        addPointFlag: state.addPointFlag
    }
    mapRef.value?.clearAllPoints()
    state.currentPointId = ''
    state.addPointFlag = false
    state.sort = true
}
// 取消排序
function cancelSort() {
    Modal.confirm({
        title: t('warning', true),
        content: `${t('doYouWantToCancelSorting', true)}？`,
        okType: 'danger',
        centered: true,
        wrapClassName: 'confirm-modal',
        onOk() {
            state.sort = false
            restorePoint(false)
        },
        onCancel() {
            state.sortBeforeInfo = null
        }
    })
}
// 保存排序
async function saveSort() {
    if (!dashboardId.value) {
        message.error(t('saveFailed', true))
        return
    }
    try {
        await indoorApi(route.query.source as string).configIndoorMapSort(dashboardId.value, {
            idList: state.mapList.map(v => Number(v.id))
        })
        message.success(t('saveSuccess', true))
        restorePoint(true)
        state.sort = false
    } catch (_error) {
        message.error(t('saveFailed', true))
    }
}

/* ------------ 初始化 ------------ */
// 初始化数据
async function initData() {
    state.mapList = []
    state.currentMapId = ''
    const { data: res } = await apiInstance.bp.listIndoorMap({ dashboardId: dashboardId.value })
    state.mapList = res?.list || []
    state.currentMapId = route.query?.mapId ? +route.query?.mapId : state.mapList[0]?.id || ''
    toggleMap(currentMap.value?.image || '')
}
// 获取地图详情
async function getDetail(currentMapId: string | number) {
    state.pointList = []
    state.currentPointId = ''
    if (!currentMapId) return
    const { data: res } = await apiInstance.bp.getIndoorMap(currentMapId as number)
    // 设置地图数据,缓存到地图列表中
    const index = state.mapList.findIndex(v => v.id === currentMapId)
    if (index === -1) return
    // 这里需要转换一下数据格式,因为后端返回的数据会多一些无用数据,影响对比数据变更,这里处理成统一的数据格式
    const pointList = res.points || []
    const points: PointItem[] = []
    for (let i = 0; i < pointList.length; i++) {
        const point = formatPointData(pointList[i])
        if (!point) continue
        points.push(point)
    }
    state.mapList[index].points = points
    state.mapList[index].extension = res.extension || {}
}
// 切换地图
async function toggleMap(image: string) {
    if (!image) return
    mapRef.value?.reset()
    await loadMap(image)
    await getDetail(state.currentMapId)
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
        let points = currentMap.value?.points || []
        if (icons?.length) {
            points = points.filter(v => icons.includes(v.icon))
        }
        const pointList = await Promise.all(
            points.map(async v => {
                const point = {
                    id: v.id,
                    uuid: v.uuid || generateUUID(),
                    name: v.name || '',
                    icon: v.icon || '',
                    category: v.category || 0,
                    devices: cloneDeep(v.devices),
                    forms: cloneDeep(v.forms),
                    extension: cloneDeep(v.extension),
                    disabled: v.category === PointCategory.Form
                }
                // 判断是否有警报
                const isRed = hasAlarm(point, baseDeviceList.value)
                await mapRef.value?.addPoint(
                    {
                        id: point.uuid,
                        name: point.name,
                        icon: point.icon,
                        coordinates: point.extension.coordinates,
                        disabled: point.disabled
                    },
                    { isCheck: false, isRed }
                )
                // state.pointList.push(point)
                return point
            })
        )
        state.pointList = pointList
        // 延迟是因为下面的表单弹出来的时候，会有一个动画，如果不延迟，会导致地图缩放不准确
        setTimeout(() => {
            const firstPoint = state.pointList.find(v => !v.disabled)
            const isExist = state.pointList.find(v => v.uuid === route.query?.pointUUID)
            if (isExist) {
                selectPoint(route.query?.pointUUID as string)
                return
            }
            const point = state.pointList.find(v => v.uuid === selectPointId)
            // 默认选中第一个点
            selectPoint(point?.uuid || firstPoint?.uuid || '')
        }, 200)
    })
}
/* ------------ END ------------ */

/* ------------ 点操作 ------------ */
// 切换添加点位标识
function togglePointFlag() {
    if (state.sort) return
    state.addPointFlag = !state.addPointFlag
}
// 点击地图
function onClickMap(e: any, features: any[]) {
    if (state.sort) return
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
        extension: {
            coordinates
        },
        forms: [],
        devices: []
    }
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
    if (state.sort) return
    Modal.confirm({
        title: t('warning', true),
        content: `${t('doYouWantToDeleteAllPoints', true)}？`,
        okType: 'danger',
        centered: true,
        wrapClassName: 'confirm-modal',
        async onOk() {
            await indoorApi(route.query.source as string).removeAllPoint(Number(state.currentMapId))
            mapRef.value?.clearAllPoints()
            state.pointList = []
            state.currentPointId = ''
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
    const item = state.pointList[index]
    // 如果是新增的点位，直接删除
    if (item.id) {
        await indoorApi(route.query.source as string).removePoint(item.id as number)
    }
    mapRef.value?.deletePoint(state.currentPointId)
    state.pointList.splice(index, 1)
}
// 保存点位
async function savePoint() {
    try {
        const data = { ...currentPoint.value, ...mapFormRef.value?.getFormData() }
        const devices = (data?.devices || []).filter(v => v.id)
        const params: any = {
            mapId: state.currentMapId,
            uuid: data.uuid,
            name: data.name,
            icon: data.icon,
            category: data.category,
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
        let res: any = null
        if (data.id) {
            if (!currentPoint.value?.id) return
            const { data } = await indoorApi(route.query.source as string).updatePoint(
                currentPoint.value?.id as number,
                {
                    category: params.category,
                    name: params.name,
                    icon: params.icon,
                    devices: params.devices,
                    extension: params.extension
                }
            )
            res = data
        } else {
            const { data } = await indoorApi(route.query.source as string).createPoint(params)
            res = data
        }
        const point = formatPointData(res)
        if (!point) {
            message.error(t('saveFailed', true))
            return
        }
        state.pointList[index] = point // 更新点位列表
        currentMap.value!.points.push(point) // 地图缓存数据
        message.success(t('saveSuccess', true))
        mapRef.value?.modifyPoint(state.currentPointId, {
            isRed: hasAlarm(currentPoint.value as PointItem, baseDeviceList.value),
            icon: point.icon,
            popupHtml: point.name
        })
    } catch (error) {
        console.error(error)
        message.error(t('saveFailed', true))
    }
}
// 修改点位图标
function changeIcon(v: string) {
    // 修改地图上的点位图标
    mapRef.value?.modifyPoint(state.currentPointId, {
        icon: v,
        isRed: hasAlarm(currentPoint.value as PointItem, baseDeviceList.value)
    })
}
// 修改点位名称
function changeName(v: string) {
    // 修改地图上的点位名称
    mapRef.value?.modifyPoint(state.currentPointId, {
        popupHtml: v
    })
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
    state.currentMapId = ''
    state.pointList = []
    state.currentPointId = ''
    state.mapList = []
}
onMounted(() => {
    calcScale()
    initData()
})
onUnmounted(() => {
    destroy()
})
</script>

<style lang="scss" scoped>
.edit-floor-plan {
    height: 100%;
    display: flex;
    flex-direction: column;
    .edit-header {
        padding: 8px 0;
        display: flex;
        .header-icon {
            width: 16px;
            height: 16px;
            margin-top: 8px;
            flex: none;
            img {
                display: block;
                width: 100%;
                height: 100%;
            }
        }
        .header-list {
            flex: 1;
            overflow-x: auto;
            margin: 0 14px;
            padding-bottom: 8px;
            user-select: none;
            .ant-radio-group {
                display: flex;
                align-items: center;
                gap: 14px;
                .ant-radio-button-wrapper {
                    min-width: 64px;
                    background: #ffffff;
                    color: #4166ff;
                    border-radius: 6px;
                    font-weight: 400;
                    font-size: 12px;
                    padding: 0 14px;
                    box-sizing: border-box;
                    text-align: center;
                    border: 1px solid #4166ff;
                    transition: background 0.3s;
                    .anticon {
                        display: none;
                        margin-left: 10px;
                    }
                    &.ant-radio-button-wrapper-checked {
                        background: #4166ff;
                        color: #ffffff;
                        .anticon {
                            display: inline-block;
                        }
                    }
                    &::before {
                        display: none;
                    }
                    .item-handle {
                        display: none;
                        padding: 0 8px 0 0;
                        height: 100%;
                        box-sizing: border-box;
                        cursor: move;
                        // display: inline-flex;
                        align-items: center;
                        justify-content: center;
                        :deep(svg) {
                            width: 6px;
                        }
                    }
                    &.item-ghost {
                        border: 1px solid #f6f8ff !important;
                        background: #f6f8ff !important;
                    }
                }
                &.sort-list {
                    .ant-radio-button-wrapper {
                        &.ant-radio-button-wrapper-checked {
                            background: #ffffff;
                            color: #4166ff;
                            .anticon {
                                display: none;
                            }
                        }
                        .item-handle {
                            display: inline-flex;
                        }
                    }
                }
            }
            // 滚动条样式
            &::-webkit-scrollbar {
                width: 6px;
                height: 6px;
            }
            &::-webkit-scrollbar-track {
                width: 6px;
                background: rgba(#101f1c, 0.1);
                -webkit-border-radius: 2em;
                -moz-border-radius: 2em;
                border-radius: 2em;
            }
            &::-webkit-scrollbar-thumb {
                background-color: #888;
                background-clip: padding-box;
                min-height: 28px;
                -webkit-border-radius: 2em;
                -moz-border-radius: 2em;
                cursor: pointer;
                border-radius: 2em;
            }
            &::-webkit-scrollbar-thumb:hover {
                background-color: rgba(#101f1c, 1);
            }
        }
        .header-btns {
            display: flex;
            gap: 14px;
            height: 100%;
            .sort-btn {
                width: 32px;
                height: 32px;
                padding: 0;
                border: none;
                border-radius: 6px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 14px;
                .anticon {
                    color: #fff;
                }
                :deep(svg) {
                    color: #fff;
                    path {
                        fill: #fff !important;
                    }
                }
            }
            .icon-btn {
                width: 32px;
                height: 32px;
                padding: 0;
                border: none;
                background: #f6f6f6;
                border-radius: 6px;
                .anticon {
                    color: #4166ff;
                    font-size: 16px;
                }
            }
            .add-btn {
                background: #4166ff;
                padding: 0 14px;
                border-radius: 6px;
                font-weight: 400;
                font-size: 12px;
                color: #ffffff;
                border: none;
                color: #ffffff;
            }
        }
    }
    .edit-map {
        flex: 1;
        height: 0;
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
        :deep(.floor-plan) {
            &.add-point {
                cursor:
                    url('./icons/markingpoint.svg') 15 15,
                    auto;
            }
        }
        :deep(.splitpanes) {
            position: relative;
            height: 100%;
            &.show-form {
                .splitpanes__splitter {
                    display: block;
                }
            }
            .splitpanes__pane {
                position: relative;
                background-color: #fff;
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
