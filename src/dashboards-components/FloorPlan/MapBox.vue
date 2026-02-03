<template>
    <div class="floor-plan" ref="floorPlanRef" :class="{ 'show-zoom': props.showZoom }">
        <a-spin v-if="state.loading" />
        <div :id="`${state.mapId}`" class="map-box" @mousewheel="onWheel"></div>
        <!-- Popup 对话框 -->
        <div :id="`popup-${state.mapId}`">
            <div
                class="ol-popup"
                ref="popupRef"
                :class="[
                    state.placement ? `is-${state.placement}` : 'is-top',
                    { 'is-device': props.popupType === 'device' && deviceList.length }
                ]"
            >
                <div
                    :id="`popup-title-${state.mapId}`"
                    class="popup-title"
                    :title="deviceList[0]?.name"
                ></div>
                <div
                    class="popup-content"
                    v-if="props.popupType === 'device' && deviceList.length"
                    @wheel.stop
                >
                    <template v-for="(device, i) in deviceList" :key="`device-${i}`">
                        <div class="popup-list">
                            <div class="popup-list-item">
                                <div class="item-label">{{ device.name }}:</div>
                            </div>
                            <template
                                v-for="(alarm, j) in device.alarmSettings"
                                :key="`alarm-${i}-${j}`"
                            >
                                <div class="popup-list-item">
                                    <div class="item-label" :title="alarm.label">
                                        {{ alarm.label }}
                                    </div>
                                    <div class="item-value" :style="{ color: alarm.color }">
                                        {{ alarm.value }}
                                    </div>
                                </div>
                            </template>
                        </div>
                    </template>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { reactive, type PropType, onMounted, onUnmounted, computed, nextTick } from 'vue'
import View from 'ol/View'
import OlMap from 'ol/Map'
import Draw, { createBox } from 'ol/interaction/Draw.js'
import { Modify, defaults, Select } from 'ol/interaction'
import ImageSource from 'ol/source/Image'
import ImageLayer from 'ol/layer/Image'
import { Projection } from 'ol/proj'
import { boundingExtent, getHeight, getWidth } from 'ol/extent'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
import { Feature, Overlay } from 'ol'
import { Fill, Icon, Stroke, Style } from 'ol/style'
import { Cluster } from 'ol/source'
import type { Coordinate } from 'ol/coordinate'
import { MultiPoint, Point, Polygon } from 'ol/geom'
import { load } from 'ol/Image'
import { createLoader } from 'ol/source/static'
import {
    loadImg,
    getFeaturesAtEvent,
    isMaxZoom,
    createClusterStyle,
    activeFeature,
    normalFeature,
    getImageInfo,
    checkIsTooClose,
    promiseAsync,
    generateUUID,
    calculateCenter,
    getDeviceInstructionColor,
    modifySvgPathReplace,
    isCrossOriginUrl
} from './utils'
import { DEFAULT_POINT_ICON, POINT_ICON_LIST } from './contents'
import { notification } from 'ant-design-vue'
import { useI18n } from '@/toolkit/translate'
import CircleStyle from 'ol/style/Circle'
import { DragInteraction } from './drag'
import { PanelDeviceInfo, PanelDeviceProps } from './types'
import { useMapStore } from '@/toolkit/useMapStore'

const ICON_SIZE = 22

const props = defineProps({
    // 当前选中的点
    point: {
        type: String as PropType<string | number | null>,
        default: null
    },
    // 是否是编辑模式，编辑模式下点可以拖动
    isEdit: {
        type: Boolean,
        default: false
    },
    // 是否显示缩放按钮
    showZoom: {
        type: Boolean,
        default: true
    },
    // 默认点图标
    defaultIcon: {
        type: String,
        default: DEFAULT_POINT_ICON
    },
    // popup 类型
    popupType: {
        type: String as PropType<'default' | 'device'>,
        default: 'default'
    },
    panelDevice: {
        type: Array as PropType<PanelDeviceProps[]>,
        default: () => []
    },
    iconSize: {
        type: Number,
        default: 22
    },
    selectIsPan: {
        type: Boolean,
        default: true
    },
    isCanZoom: {
        type: Boolean,
        default: true
    },
    isCanPan: {
        type: Boolean,
        default: true
    }
})
const emit = defineEmits<{
    (e: 'clickMap', value: any, features: any[]): void
    (e: 'loadMapDone'): void
}>()

const state = reactive({
    mapId: `map-${Math.random().toString(36).slice(2)}`,
    map: null as OlMap | null,
    loading: false,
    placement: 'top',
    imageViewExtent: [] as [number, number][],
    source: null as VectorSource | null,
    modifySource: null as VectorSource | null,
    clusterSource: null as Cluster<any> | null,
    overlay: null as Overlay | null,
    draw: null as Draw | null,
    drawSource: null as VectorSource | null,
    drawSelect: null as Select | null
})
const popupRef = ref<HTMLElement | null>(null)
const floorPlanRef = ref<HTMLElement | null>(null)

const { baseDeviceList, getInstruction, getIcon } = useMapStore()
const { t, locale } = useI18n()
const featureIcon = computed(() => props.defaultIcon || DEFAULT_POINT_ICON)
const deviceList = computed(() => {
    if (!props.point || props.popupType !== 'device') return []
    const pointDeviceList = props.panelDevice?.find(v => v.id === props.point)?.devices || []
    const _baseDeviceList = baseDeviceList.value || []
    // 只处理当前选中的点
    if (!pointDeviceList.length) return []
    const result: PanelDeviceInfo[] = []
    for (let i = 0; i < pointDeviceList.length; i++) {
        const item = pointDeviceList[i]
        const device = _baseDeviceList?.find(v => v.id === item?.id)
        const stateItem = device?.states?.find(v => v.name === item.state)
        const template = stateItem?.template
        let rawValue = device?.status?.[item.state]
        rawValue =
            device?.instruction?.[item.state]?.enumI18n?.[rawValue]?.[locale.value] || rawValue
        const index = result.findIndex(v => v.id === item.id)
        const valueUnit = template?.unit ? `${rawValue} ${template.unit}` : rawValue
        const alarmSetting = {
            id: item.state,
            icon: getIcon(device?.instruction, item.state), // 状态图标
            label: getInstruction(device?.instruction, item.state),
            value: valueUnit ?? '-',
            color: getDeviceInstructionColor(pointDeviceList, {
                state: item.state,
                type: template?.type,
                value: rawValue
            })
        }
        if (index === -1) {
            result.push({
                id: item.id,
                name: device?.name || '--',
                alarmSettings: [alarmSetting]
            })
        } else {
            const alarmSettings = result[index].alarmSettings
            const alarmIndex = alarmSettings.findIndex(v => v.id === item.state)
            if (alarmIndex === -1) {
                result[index].alarmSettings.push(alarmSetting)
            } else {
                result[index].alarmSettings[alarmIndex] = alarmSetting
            }
        }
    }
    return result
})

watch(
    () => props.isCanZoom,
    val => {
        const view = state.map?.getView()
        if (view) {
            const zoom = view.getZoom()
            view.setMinZoom(val ? 0 : zoom)
            view.setMaxZoom(val ? 8 : zoom)
        }
    }
)
watch(
    () => props.iconSize,
    val => {
        const features = state.source?.getFeatures()
        for (let i = 0; i < features.length; i++) {
            const feature = features[i]
            const properties = feature.getProperties()
            modifyPointIcon(feature, { icon: properties.icon })
            normalFeature(feature) // 取消选中样式
            nextTick(() => {
                activeFeature(feature, (val || ICON_SIZE) / 2 + 6) // 选中当前的点
            })
        }
    }
)

const { promise: mapPromise, resolve: mapPromiseResolve } = promiseAsync()
// 获取地图实例，这一步主要是保证地图已经初始化完成
function getMap() {
    return mapPromise
}
// 初始化地图
async function initMap() {
    if (props.isEdit) {
        state.map = new OlMap({
            target: state.mapId,
            interactions: defaults({
                doubleClickZoom: false, // 取消双击放大功能交互
                mouseWheelZoom: false, // 取消滚动鼠标中间的滑轮交互
                shiftDragZoom: false, // 取消shift+wheel左键拖动交互
                pinchRotate: false, // 取消pinch旋转交互
                dragPan: true // 是否可以平移
            }).extend([new DragInteraction(hasInImgViewArea, getSelectedFeature)])
        })
    } else {
        state.map = new OlMap({
            target: state.mapId,
            interactions: defaults({
                doubleClickZoom: false, // 取消双击放大功能交互
                mouseWheelZoom: false, // 取消滚动鼠标中间的滑轮交互
                shiftDragZoom: false, // 取消shift+wheel左键拖动交互
                pinchRotate: false, // 取消pinch旋转交互
                dragPan: props.isCanPan ?? true // 是否可以平移
            })
        })
    }
    initImageLayer()
    initVectorLayer()
    initPopup()
    initMapEvent()
    mapPromiseResolve(state.map)
}
// 初始化图片图层
async function initImageLayer() {
    // 创建图片图层
    const raster = new ImageLayer({
        zIndex: 1,
        properties: {
            name: 'imageLayer'
        }
    })
    state.map?.addLayer(raster)
}
// 初始化矢量图层
function initVectorLayer() {
    state.source = new VectorSource() // 矢量数据源
    state.modifySource = new VectorSource() // 修改数据源
    // 创建聚合图层
    state.clusterSource = new Cluster({
        attributions: '',
        distance: 35,
        minDistance: 10,
        source: state.source as VectorSource
    })
    // 创建矢量图层
    const vector = new VectorLayer({
        source: state.clusterSource as Cluster<any>,
        zIndex: 2,
        style(feature: any) {
            const features = feature.get('features')
            // 如果没有 features 属性，说明是单个点
            if (!features) return feature.getStyle()
            // 如果 features 长度小于等于1，说明是单个点
            if (features.length <= 1) return features[0].getStyle()
            let hasRedStyle = false
            // 如果 features 长度大于1，说明是聚合点
            feature.get('features').forEach(item => {
                const properties = item.getProperties()
                hasRedStyle = properties.isRed || hasRedStyle
            })
            // 创建聚合点样式
            return createClusterStyle(features.length, hasRedStyle)
        }
    })
    state.map?.addLayer(vector)
    if (props.isEdit) {
        initPointModify()
        initDraw()
    }
}
// 初始化绘制
function initDraw() {
    const style = new Style({
        // 获取 geometry
        geometry: function (feature) {
            const modifyGeometry = feature.get('modifyGeometry')
            return modifyGeometry ? modifyGeometry.geometry : feature.getGeometry()
        },
        // 填充样式
        fill: new Fill({ color: 'rgba(255, 255, 255, 0.2)' }),
        // 边框样式
        stroke: new Stroke({ color: '#ffcc33', width: 2 })
    })
    state.drawSource = new VectorSource({ wrapX: false })
    const vector = new VectorLayer({
        source: state.drawSource as VectorSource,
        zIndex: 2,
        style: function (feature) {
            const styles = [style]
            // 获取修改的 geometry
            const geometry = feature.getGeometry()
            const result = calculateCenter(geometry)
            if (result?.center) {
                // 画中心点
                styles.push(
                    new Style({
                        geometry: new Point(result.center),
                        image: new CircleStyle({
                            radius: 4,
                            fill: new Fill({
                                color: '#ff3333'
                            })
                        })
                    })
                )
                // 画其他点
                const coordinates = result.coordinates
                if (coordinates) {
                    const minRadius = result.minRadius
                    const sqDistances = result.sqDistances
                    const rsq = minRadius * minRadius
                    const points = coordinates.filter((_v, i) => sqDistances[i] > rsq)
                    styles.push(
                        new Style({
                            geometry: new MultiPoint(points),
                            image: new CircleStyle({
                                radius: 4,
                                fill: new Fill({
                                    color: '#33cc33'
                                })
                            })
                        })
                    )
                }
            }
            return styles
        }
    })
    // 初始化绘制
    state.draw = new Draw({
        source: state.drawSource as VectorSource,
        type: 'Circle',
        freehand: true,
        geometryFunction: createBox()
    })
    state.draw.setActive(false)
    state.draw.on('drawend', e => {
        const feature: any = e.feature
        feature.setId(generateUUID())
        feature.set('type', 'draw')
        if (!feature) return
        nextTick(() => {
            const featureCoordinate = feature.getGeometry().getCoordinates()?.[0] // 修改后的坐标
            const isNeedModify = featureCoordinate.some(
                (coordinate: any) => !hasInImgViewArea(coordinate)
            )
            if (isNeedModify) {
                state.drawSource?.removeFeature(feature)
                return
            }
            state.draw?.setActive(false)
        })
    })
    state.map?.addInteraction(state.draw as Draw)

    // 添加到图层
    state.map?.addLayer(vector)
    initDrawModify()
    // let coordinates = [
    //     [
    //         [620.2605209720987, 16.81544846142168],
    //         [875.7591781986612, 16.81544846142168],
    //         [875.7591781986612, 261.43991399671256],
    //         [620.2605209720987, 261.43991399671256],
    //         [620.2605209720987, 16.81544846142168]
    //     ],
    //     [
    //         [734.144012488212, 189.34090255185566],
    //         [844.9522400272745, 189.34090255185566],
    //         [844.9522400272745, 336.33170127497954],
    //         [734.144012488212, 336.33170127497954],
    //         [734.144012488212, 189.34090255185566]
    //     ]
    // ]
    // for (let i = 0; i < coordinates.length; i++) {
    //     const coordinate = coordinates[i]
    //     addDrawFeature(coordinate, 'draw' + i)
    // }
    // deleteDrawFeature('draw1')
}
// 添加绘制的 feature
function addDrawFeature(coordinates: Coordinate[], id?: string) {
    const feature = new Feature(new Polygon([coordinates]))
    const featureId = id || `${generateUUID()}`
    feature.setId(featureId)
    feature.set('type', 'draw')
    state.drawSource?.addFeature(feature)
}
// 删除绘制的 feature
function deleteDrawFeature(id: string) {
    const features = state.drawSource?.getFeatures()
    const feature = features?.find(v => v.getId() === id)
    if (feature) {
        state.drawSource?.removeFeature(feature)
    }
}
// 初始化绘制修改
function initDrawModify() {
    // 增加选择状态
    state.drawSelect = new Select({
        filter: function (feature) {
            return feature.get('type') === 'draw'
        }
    })
    // 监听选中状态
    state.drawSelect.on('select', function (env) {
        env.selected.forEach(function (each) {
            each.set('isSelected', true)
        })
    })
    state.map?.addInteraction(state.drawSelect as Select)
    const modify = new Modify({ features: state.drawSelect?.getFeatures() })
    let startCoordinate: any // 记录修改开始时的坐标
    modify.on('modifystart', function (e) {
        const feature: any = e.features.getArray()[0]
        if (!feature || feature.get('type') !== 'draw') return
        const featureCoordinate = feature.getGeometry().getCoordinates()?.[0] // 修改前的坐标
        startCoordinate = [...featureCoordinate]
    })
    modify.on('modifyend', function (e) {
        const feature: any = e.features.getArray()[0]
        if (!feature) return
        const featureCoordinate = feature.getGeometry().getCoordinates()?.[0] // 修改后的坐标
        // 是否需要修改
        let isNeedModify = false
        for (let i = 0; i < featureCoordinate.length; i++) {
            const coordinate = featureCoordinate[i]
            if (!hasInImgViewArea(coordinate)) {
                featureCoordinate[i] = startCoordinate[i]
                isNeedModify = true
                break
            }
        }
        // 如果不在图片区域内，则返回原来的点
        if (isNeedModify) {
            feature.getGeometry().setCoordinates([startCoordinate]) // 返回原来的点
        }
    })
    modify.setActive(true)
    state.map?.addInteraction(modify)
}
// 初始化 popup
function initPopup() {
    const container = document.getElementById(`popup-${state.mapId}`) as HTMLElement
    state.overlay = new Overlay({
        element: container,
        autoPan: {
            animation: {
                duration: 250
            }
        }
    })
    state.map?.addOverlay(state.overlay as Overlay)
}
// 初始化地图事件
function initMapEvent() {
    // 监听地图点击事件
    state.map?.on('click', async (e: any) => {
        // 获取点击的 feature
        const features = getFeaturesAtEvent(state.map as OlMap, e)
        console.log(e, features)
        // 点击聚合点
        if (features?.length > 1) {
            // 获取聚合点的范围
            const extent = boundingExtent(
                features.map((r: any) => r.getGeometry().getCoordinates())
            )
            // 获取当前分辨率
            const resolution = state.map?.getView().getResolution() || 0
            // 如果当前分辨率大于聚合点的范围，则将聚合点拉到中心，并且放大两级
            if (
                isMaxZoom(state.map as OlMap) ||
                (getWidth(extent) < resolution && getHeight(extent) < resolution)
            ) {
                state.clusterSource?.setDistance(0)
            }
            // 点击聚合点，将聚合点拉到中心，并且放大两级
            const exCenter = state.map?.getCoordinateFromPixel(e.pixel)
            const zoom = state.map?.getView().getZoom() || 0
            state.map?.getView().animate({ zoom: zoom + 2, center: exCenter })
        }
        emit('clickMap', e, features)
    })
}
// 初始化点修改
function initPointModify() {
    const modify = new Modify({
        source: state.modifySource as VectorSource,
        style: {}
    })
    let startCoordinate: any // 记录修改开始时的坐标
    // 监听修改开始事件
    modify.on('modifystart', e => {
        const feature: any = e.features.getArray()[0]
        if (!feature) return
        const featureCoordinate = feature.getGeometry().getCoordinates() // 修改前的坐标
        startCoordinate = [...featureCoordinate]
    })
    // 监听修改结束事件
    modify.on('modifyend', async e => {
        const feature: any = e.features.getArray()[0]
        if (!feature) return
        const featureCoordinate = feature.getGeometry().getCoordinates() // 修改后的坐标
        // 如果不在图片区域内，则返回原来的点
        if (!hasInImgViewArea(featureCoordinate)) {
            feature.getGeometry().setCoordinates(startCoordinate) // 返回原来的点
            return
        }
        // state.source?.removeFeature(feature) // 先删除原来的点，否则会导致获取最近点的时候获取到自己
        const closedFeature = state.source?.getClosestFeatureToCoordinate(featureCoordinate, v => {
            return v.getId() !== feature.getId()
        }) // 获取最近的点
        // 如果附近没有点，则直接添加
        if (closedFeature) {
            // 检查最近的点是不是太近了，太近了则返回原来的点
            if (!checkPointIsTooClose(featureCoordinate as Coordinate)) {
                feature.getGeometry().setCoordinates(startCoordinate) // 返回原来的点
            }
        }
        // state.source?.addFeature(feature)
    })
    state.map?.addInteraction(modify)
}
// 开启绘制
function openDraw() {
    state.drawSelect?.setActive(true)
    state.draw?.setActive(true)
}
// 关闭绘制
function closeDraw() {
    state.drawSelect?.setActive(false)
    state.draw?.setActive(false)
}
// 获取选中的 feature
function getSelectedFeature() {
    return state.drawSelect?.getFeatures().getArray()[0]
}
// 初始化视图
function setView(center: number[], projection: Projection, viewExtent: number[]) {
    const content = document.getElementById(`${state.mapId}`) as HTMLElement
    const maxW = 1400
    const minW = 350
    const curW = Math.min(maxW, Math.max(minW, content.clientWidth))
    const maxZoom = 2
    const minZoom = 0.2
    const diffW = maxW - minW // 最大宽度和最小宽度的差值
    const diffZoom = maxZoom - minZoom // 最大缩放级别和最小缩放级别的差值
    const curZoom2 = minZoom + ((curW - minW) / diffW) * diffZoom
    const view = new View({
        center: center,
        projection: projection,
        extent: viewExtent,
        zoom: curZoom2,
        minZoom: props.isCanZoom ? 0 : curZoom2,
        maxZoom: props.isCanZoom ? 8 : curZoom2
    })
    let curResolution = view.getResolution() || 0
    // 监听分辨率变化
    view.on('change:resolution', () => {
        // 如果分辨率大于当前分辨率，则设置聚合点的距离
        const resolution = view?.getResolution() || 0
        if (resolution > curResolution) {
            state.clusterSource?.setDistance(35) // 设置聚合点的距离，表示 35px 范围内的点会被聚合
        } else if (isMaxZoom(state.map as OlMap)) {
            // 如果是最大缩放级别，则将聚合点的距离设置为 0
            state.clusterSource?.setDistance(0)
        }
        curResolution = resolution
        // 重新设置 Overlay 的位置
        setTimeout(() => {
            const features = state.source?.getFeatures()
            const feature = features?.find(v => v.getId() === props.point)
            resetOverlayPosition(feature)
        }, 100)
    })
    state.map?.setView(view)
}

let getLoadingState: any = null
let getLoadingResolve: any = null
// 初始化 loading 等待状态，利用 Promise 的特性，实现等待状态，在添加点的时候等待图片加载完成
const initLoadingState = () => {
    const promise = new Promise(resolve => {
        getLoadingResolve = () => {
            resolve(true)
            getLoadingResolve = null
        }
    })
    getLoadingState = () => promise
    return { getLoadingResolve }
}
// 设置 loading
function setLoading(loading: boolean) {
    if (state.loading === loading) return
    state.loading = !!loading
    if (loading) {
        initLoadingState()
    } else {
        getLoadingResolve && getLoadingResolve()
    }
}
let lastUrl = ''
// 设置图片图层
async function setImageLayer(url: string) {
    setLoading(true)
    lastUrl = url
    console.log('setImageLayer start')
    const { imgViewExtent, viewExtent, center, startExtent, endExtent } = await getImageInfo(
        url
    ).catch(err => {
        console.log('setImageLayer err')
        setLoading(false)
        emit('loadMapDone')
        return err
    })
    console.log('setImageLayer load')
    // 兜个底，如果图片加载完成后，url 已经变更，则不再设置图片
    if (lastUrl !== url) {
        console.log('setImageLayer repeat')
        setLoading(false)
        emit('loadMapDone')
        return
    }
    console.log('setImageLayer setView')
    // 设置图片的起始坐标和结束坐标
    state.imageViewExtent = [startExtent, endExtent]
    // 投影
    const projection = new Projection({
        code: 'xkcd-image',
        units: 'pixels',
        extent: imgViewExtent
    })
    const source = new ImageSource({
        loader: createLoader({
            url,
            crossOrigin: isCrossOriginUrl(url) ? 'anonymous' : null,
            load: load,
            imageExtent: imgViewExtent
        }),
        projection: projection
    })
    const layers = state.map?.getLayers().getArray()
    const imageLayout: any = layers?.find(item => item.getProperties().name === 'imageLayer')
    // 如果图片图层已经存在，则直接设置 source，并在图片加载完成后设置视图，否则会存在图片由小忽然变大的情况
    if (!imageLayout?.getSource()) {
        // 否则需要先设置视图，不然图片加载不出来
        setView(center, projection, viewExtent)
    }
    source.on('imageloadstart', () => {
        console.log('imageloadstart', lastUrl, url)
    })
    source.on('imageloadend', () => {
        console.log('imageloadend', lastUrl, url)
        // if (!imageLayout?.getSource()) {
        //     setView(center, projection, viewExtent)
        // }
        setLoading(false)
        emit('loadMapDone')
    })
    source.on('imageloaderror', () => {
        console.log('imageloaderror')
        setLoading(false)
        emit('loadMapDone')
    })
    imageLayout?.setSource(source)
}

// 检测点是不是太近了
function checkPointIsTooClose(coordinate: Coordinate) {
    if (!coordinate || coordinate.length < 2) return false
    const pixel = state.map?.getPixelFromCoordinate(coordinate) // 转换为像素坐标
    if (!pixel) return true
    // 获取最近的点
    const closedFeature = state.source?.getClosestFeatureToCoordinate(coordinate, v => {
        return v.getId() !== props.point
    })
    if (!closedFeature) return true
    // @ts-ignore
    const closedCoordinates = closedFeature?.getGeometry().getCoordinates() // 最近的点的坐标
    const pixel2 = state.map?.getPixelFromCoordinate(closedCoordinates) || [0, 0] // 最近的点的像素位置
    // 检查最近的点是不是太近了
    if (pixel2 && checkIsTooClose(pixel, pixel2)) {
        notification['error']({
            message: `${t('warning', true)}`,
            description: `${t('pointIsTooClose', true)}`
        })
        return false
    }
    return true
}
// 检测是否在图片区域内
function hasInImgViewArea(coordinate: Coordinate) {
    const start = state.map?.getPixelFromCoordinate(state.imageViewExtent[0])
    if (!start) return false
    const end = state.map?.getPixelFromCoordinate(state.imageViewExtent[1])
    if (!end) return false
    const curPixel = state.map?.getPixelFromCoordinate(coordinate)
    if (!curPixel) return false
    if (
        curPixel[0] > start[0] &&
        curPixel[0] < end[0] &&
        curPixel[1] > start[1] &&
        curPixel[1] < end[1]
    ) {
        return true
    }
    notification['error']({
        message: `${t('warning', true)}`,
        description: `${t('exceedsPictureArea', true)}`
    })
    return false
}
// 重新 resizeMap
function resizeMap() {
    setTimeout(() => {
        state.map?.updateSize()
    }, 16)
}
// 选中某个点后，显示点名称 tip
function showPointTips(feature: any, popupHtml?: string) {
    if (!feature) return
    const properties = feature.getProperties()
    modifyPointTips(popupHtml || properties.name)
    resetOverlayPosition(feature)
    nextTick(async () => {
        const popupRect = popupRef.value?.getBoundingClientRect()
        const parentRect = floorPlanRef.value?.getBoundingClientRect()
        if (!popupRect || !parentRect) return
        const offsetTop = popupRect.top - parentRect.top
        if (offsetTop < 0) {
            state.placement = 'bottom'
        } else {
            state.placement = 'top'
        }
    })
}
// 重置 Overlay 的位置
function resetOverlayPosition(feature: any) {
    if (!feature) return
    const pos = getClusterPositionAtFeature(feature)
    state.overlay?.setPosition(pos)
}
// 获取 feature 相关聚集的位置
function getClusterPositionAtFeature(feature: any) {
    if (!feature) return
    let flatCoordinates: any
    let len: number = 0 // 聚合点的长度
    const features = state.clusterSource?.getFeatures()
    features?.forEach((item: any) => {
        if (item.get('features').find((item_1: any) => item_1.ol_uid === feature.ol_uid)) {
            flatCoordinates = item.getGeometry().flatCoordinates
            len = item.get('features').length
        }
    })
    if (!flatCoordinates) flatCoordinates = feature.getGeometry().flatCoordinates
    // 若长度大于1则表明不止一个点
    if (len > 1) {
        return flatCoordinates
    } else {
        // 否则认为就只有一个点，返回盖点位置
        return feature.getGeometry().flatCoordinates
    }
}
// 重置
function reset() {
    const layers = state.map?.getLayers().getArray()
    const imageLayout: any = layers?.find(item => item.getProperties().name === 'imageLayer')
    imageLayout.setSource(null)
    clearAllPoints()
}
// 添加点
async function addPoint(
    item: {
        id: string
        icon: string
        name: string
        coordinates: Coordinate
        properties: Record<string, any>
        disabled?: boolean
    },
    options?: { isCheck?: boolean; isRed?: boolean; color?: string; size?: number }
) {
    getLoadingState && (await getLoadingState())
    // isCheck 表示校验坐标是否太近
    const { isCheck = true, isRed = false } = options || {}
    const coordinate = item.coordinates
    if (isCheck && (!hasInImgViewArea(coordinate) || !checkPointIsTooClose(coordinate))) {
        return null
    }
    const iconItem = POINT_ICON_LIST.find(v => v.label === item?.icon)
    const url = item.disabled ? iconItem?.disabledUrl : iconItem?.url
    const color = options?.color || isRed ? '#F53F3F' : '#4166FF'
    let svgUrl = await modifySvgPathReplace(url, {
        '#4166FF': color,
        " width='22px'": ` width='${options?.size || props.iconSize || ICON_SIZE}px'`,
        " height='22px'": ` height='${options?.size || props.iconSize || ICON_SIZE}px'`,
        ' width="22px"': ` width="${options?.size || props.iconSize || ICON_SIZE}px"`,
        ' height="22px"': ` height="${options?.size || props.iconSize || ICON_SIZE}px"`
    })
    if (!svgUrl) {
        svgUrl = isRed ? iconItem?.selectUrl : iconItem?.url
    }
    const { image, width, height } = await loadImg(svgUrl || featureIcon.value, {
        width: options?.size || props.iconSize || ICON_SIZE,
        height: options?.size || props.iconSize || ICON_SIZE
    })
    const geom = new Point(coordinate)
    const feature = new Feature(geom)
    const featureId = item?.id || `${generateUUID()}`
    feature.setProperties({
        ...item?.properties,
        name: item.name,
        icon: item.icon,
        color: color,
        isRed,
        svgUrl: svgUrl
    })
    console.log(image, width, height, 'image')
    feature.setStyle([
        new Style({
            image: new Icon({
                color: '#fff',
                img: image,
                size: [width, height],
                rotateWithView: true,
                scale: 1
            })
        })
    ])
    feature.setId(featureId)
    state.source?.addFeature(feature)
    return feature
}
// 隐藏点的tips
function hidePointTip() {
    state.overlay?.setPosition(undefined)
}
// 修改点的 tips 内容
function modifyPointTips(html: string) {
    const content = document.getElementById(`popup-title-${state.mapId}`) as HTMLElement
    if (!html || html === content.innerHTML) return
    // content.className = 'ol-popup'
    content.innerHTML = html
    // 解析文字
    html = `<div>${html}</div>`
    content.title = html.replace(/<[^>]*>/g, '')
}
// 清除所有点
function clearAllPoints() {
    state.source?.clear()
    hidePointTip()
}
// 删除点
function deletePoint(id: string) {
    const features = state.source?.getFeatures()
    const feature = features?.find(v => v.getId() === id)
    if (feature) {
        state.source?.removeFeature(feature)
    }
    hidePointTip()
}
let timer: number | null = null
// 选中点
function selectPoint(id: string, popupHtml?: string) {
    const features = state.source?.getFeatures()
    const feature = features?.find(v => v.getId() === id)
    if (!feature) return
    state.modifySource?.addFeature(feature) // 添加到 modifySource 中
    activeFeature(feature) // 选中当前的点
    showPointTips(feature, popupHtml) // 显示点名称 tip
    resizeMap() // 重新 resizeMap
    if (props.selectIsPan) {
        clearTimeout(timer as number)
        // 将选中的点移动到地图中心
        timer = setTimeout(() => {
            // 延迟 100ms 确保移动的时候点已经被选中了，tip和点背景渲染完成
            state.map
                ?.getView()
                // @ts-ignore
                ?.animate({ center: feature?.getGeometry()?.getCoordinates(), duration: 500 })
        }, 10) as unknown as number
    }
}
// 取消选中点
function unSelectPoint(id: string) {
    const features = state.source?.getFeatures()
    const feature = features?.find(v => v.getId() === id)
    if (feature) {
        // 删除 modifySource 中的 feature
        state.modifySource?.getFeatures().forEach((f: any) => {
            state.modifySource?.removeFeature(f)
        })
        state.modifySource?.clear(true)
        normalFeature(feature) // 取消选中样式
    }
    hidePointTip() // 隐藏点的tips
}
// 变更点图标
async function modifyPointIcon(
    feature: any,
    options: { icon: string; isRed?: boolean; color?: string; size?: number }
) {
    const properties = feature.getProperties()
    const icon = options.icon || properties.icon
    if (!icon) return
    const iconItem = POINT_ICON_LIST.find(v => v.label === icon)
    const url = iconItem?.url
    const color = options?.color || (options.isRed ? '#F53F3F' : '#4166FF')
    let svgUrl = await modifySvgPathReplace(url, {
        '#4166FF': color,
        " width='22px'": ` width='${options?.size || props.iconSize || ICON_SIZE}px'`,
        " height='22px'": ` height='${options?.size || props.iconSize || ICON_SIZE}px'`,
        ' width="22px"': ` width="${options?.size || props.iconSize || ICON_SIZE}px"`,
        ' height="22px"': ` height="${options?.size || props.iconSize || ICON_SIZE}px"`
    })
    if (!svgUrl) {
        svgUrl = options.isRed ? iconItem?.selectUrl : iconItem?.url
    }
    if (svgUrl === properties.svgUrl) return
    console.log(svgUrl, properties.svgUrl, 'svgUrl')
    const { image, width, height } = await loadImg(svgUrl || featureIcon.value, {
        width: options?.size || props.iconSize || ICON_SIZE,
        height: options?.size || props.iconSize || ICON_SIZE
    })
    const styles = feature.getStyle() || []
    const style = Array.isArray(styles) ? styles[styles.length - 1] : styles
    // @ts-ignore
    style?.setImage(
        new Icon({
            color: '#fff',
            img: image,
            rotateWithView: true,
            size: [width, height],
            scale: 1
        })
    )
    feature.setStyle(styles)
    feature.setProperties({
        ...properties,
        color: options.color || properties.color,
        isRed: options.isRed,
        svgUrl: svgUrl
    })
}
// 变更点
function modifyPoint(
    id: string,
    options: {
        icon?: string
        popupHtml?: string
        isRed?: boolean
        coordinates: [number, number]
        color?: string
        size?: number
    }
) {
    if (!state.source) return
    const features = state.source?.getFeatures()
    const feature = features?.find(v => v.getId() === id)
    if (!feature) return
    const properties = feature.getProperties()
    if (
        options.color === properties.color &&
        options.isRed === properties.isRed &&
        options.icon === properties.icon
    ) {
        return
    }
    feature.setProperties({
        ...properties,
        ...(options?.popupHtml ? { name: options.popupHtml } : {}),
        ...(options?.isRed ? { isRed: options.isRed } : {}),
        ...(options?.color ? { color: options.color } : {}),
        ...(options?.icon ? { icon: options.icon } : {})
    })
    // 设置图标
    if (options.isRed !== undefined || options.color || options.icon) {
        modifyPointIcon(feature, {
            icon: options?.icon || '',
            isRed: options.isRed || false,
            color: options.color,
            size: options.size
        })
    }
    // 设置弹窗
    if (options.popupHtml) {
        modifyPointTips(options.popupHtml)
    }
    if (options.coordinates) {
        // @ts-ignore
        feature.getGeometry()?.setCoordinates(options.coordinates) // 返回原来的点
    }
}
// 销毁
function destroy() {
    // 清除定时器
    if (timer !== null) {
        clearTimeout(timer)
        timer = null
    }
    // 清除选择交互器
    state.drawSelect?.dispose()
    // 清除绘制交互器
    state.draw?.dispose()
    // 释放闭包资源
    getLoadingState = null
    getLoadingResolve = null
    // 清除图层
    state.map?.getLayers().clear()
    state.map?.getOverlays().clear()
    state.map?.getInteractions().clear()
    // 清空数据源
    state.source?.clear()
    state.modifySource?.clear()
    state.drawSource?.clear()
    // 清空引用
    state.map = null
    state.source = null
    state.modifySource = null
    state.clusterSource = null
    state.overlay = null
    state.drawSource = null
    state.drawSelect = null
    state.draw = null
    state.imageViewExtent = []
}
// 获取点坐标
function getPointGeometry(id: string) {
    const features = state.source?.getFeatures()
    const feature = features?.find(v => v.getId() === id)
    // @ts-ignore
    return feature?.getGeometry()?.getCoordinates()
}
// 鼠标滚轮，控制鼠标滚轮不要放大缩小，双指滚动放大缩小
function onWheel(e: WheelEvent) {
    e.preventDefault()
    e.stopImmediatePropagation()
    e.stopPropagation()
    const isMouseWheel = Math.abs(e.deltaY) >= 100 // 是否是滚轮滚动
    const isFloat = /^-?\d+\.\d{3,}$/.test(`${e.deltaY}`) // 是否是双指滚动
    // 如果不是滚轮滚动并且双指滚动的阈值小于2，则不处理
    if (isMouseWheel || (isFloat && Math.abs(e.deltaY) < 2)) return
    const step = e.deltaY > 0 ? -0.3 : 0.3
    const view = state.map?.getView()
    view?.setZoom((view?.getZoom() || 0) + step)
    return false
}

onMounted(() => {
    initMap()
})
onUnmounted(() => {
    destroy()
})

defineExpose({
    reset,
    getMap,
    getPointGeometry,
    setImageLayer,
    addPoint,
    modifyPoint,
    selectPoint,
    unSelectPoint,
    deletePoint,
    clearAllPoints,
    checkPointIsTooClose,
    hasInImgViewArea,
    openDraw,
    closeDraw,
    addDrawFeature,
    deleteDrawFeature
})
</script>

<style lang="scss">
.floor-plan {
    height: 100%;
    width: 100%;
    position: relative;
    .ant-spin {
        height: 100%;
        width: 100%;
        position: absolute;
        z-index: 10;
        background-color: rgba(255, 255, 255, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        left: 0;
        top: 0;
    }
    .map-box {
        height: 100%;
        width: 100%;
        position: relative;
    }
    .ol-zoom {
        top: 20px;
        left: 0;
        z-index: 1100;
        position: absolute;
        display: none;
        .ol-zoom-in {
            background-image: url('./icons/zoomin.svg');
        }
        .ol-zoom-out {
            background-image: url('./icons/zoomout.svg');
        }
    }
    &.show-zoom {
        .ol-zoom {
            display: block;
        }
    }
    .ol-rotate.ol-hidden {
        display: none;
    }
    .ol-control {
        background-color: rgba(0, 0, 0, 0) !important;
        &:hover {
            background-color: rgba(0, 0, 0, 0) !important;
        }
        button {
            display: block;
            width: 30px;
            height: 30px;
            margin-bottom: 8px;
            color: rgba(0, 0, 0, 0);
            background-color: rgba(0, 0, 0, 0);
            background-size: 100%;
            padding: 0;
            font-weight: 700;
            text-decoration: none;
            font-size: inherit;
            text-align: center;
            line-height: 0.4em;
            border: none;
            cursor: pointer;
            box-sizing: border-box;
            &:hover,
            &:focus {
                background-color: rgba(0, 0, 0, 0) !important;
                color: transparent;
                outline: none;
                opacity: 0.7;
            }
        }
    }
    .ol-popup {
        position: absolute;
        // bottom: 22px;
        left: 50%;
        transform: translate(-50%, 0);
        background: #fff;
        border-radius: 10px;
        // box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
        box-shadow: 0px 0px 4px 0px rgba(137, 137, 137, 0.5);
        white-space: nowrap;
        z-index: 1;
        &::after,
        &::before {
            content: ' ';
            position: absolute;
            // top: 100%;
            // transform: translateY(-1px);
            width: 0;
            height: 0;
            border: solid transparent;
            pointer-events: none;
            z-index: 1;
        }
        &::after {
            left: 50%;
            margin-left: -8px;
            border-width: 8px;
        }
        &::before {
            left: 50%;
            margin-left: -9px;
            border-width: 9px;
        }
        &.is-top {
            bottom: 22px;
            &::after,
            &::before {
                top: 100%;
                transform: translateY(-1px);
            }
            &::after {
                border-top-color: white;
            }
            &::before {
                border-top-color: #ccc;
            }
        }
        &.is-bottom {
            top: 22px;
            &::after,
            &::before {
                bottom: 100%;
                transform: translateY(1px);
            }
            &::after {
                border-bottom-color: white;
            }
            &::before {
                border-bottom-color: #ccc;
            }
        }
        .popup-title {
            font-weight: 500;
            font-size: 12px;
            color: #1b1d1f;
            line-height: 20px;
            padding: 6px 12px;
            position: relative;
            z-index: 2;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            max-width: 200px;
        }
        .popup-content {
            padding: 5px 12px 12px;
            max-height: 200px;
            overflow-y: auto;
            overflow-x: hidden;
            position: relative;
            z-index: 2;
        }
        &.is-device {
            width: 178px;
            .popup-title {
                max-width: 100%;
                position: relative;
                &::after {
                    content: '';
                    position: absolute;
                    bottom: 0;
                    left: 12px;
                    right: 12px;
                    border-bottom: 1px solid #e2e4f0;
                    z-index: 1;
                }
            }
            .popup-list {
                .popup-list-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    gap: 10px;
                    font-size: 12px;
                    line-height: 20px;
                    color: #1b1d1f;
                    & + .item-box {
                        margin-top: 4px;
                    }
                    .item-label {
                        flex: 1;
                        overflow: hidden;
                        text-overflow: ellipsis;
                        white-space: nowrap;
                        text-align: left;
                        font-weight: 400;
                    }
                    .item-value {
                        flex: none;
                        text-align: right;
                        font-weight: 500;
                        overflow: hidden;
                        text-overflow: ellipsis;
                        white-space: nowrap;
                    }
                }
                & + .popup-list {
                    margin-top: 12px;
                }
            }
        }
    }
    .ol-layer {
        canvas {
            width: unset !important;
            height: unset !important;
        }
    }
}
</style>
