import { Rule } from 'ant-design-vue/es/form'
import OlMap from 'ol/Map'
import type { Coordinate } from 'ol/coordinate'
import { getCenter } from 'ol/extent'
import { Fill, Stroke, Style, Text } from 'ol/style'
import CircleStyle from 'ol/style/Circle'
import { AlarmSetting, PanelDeviceItem, PanelDeviceProps, PointDevice, PointItem } from './types'
import { v4 as uuidv4 } from 'uuid'
import { useI18n } from '@/toolkit/translate'
import { GetDeviceItem } from '@/toolkit/useMapStore'
import { cloneDeep } from 'lodash'
import { PointCategory } from '@package/definition'
import { apiInstance } from '@/service/initApi'
const DISTANCE = 35

// 获取设备指令颜色
export function getDeviceInstructionColor(
    deviceList: PanelDeviceItem[],
    options: { state: string; value: string | number; type: string }
) {
    let color = ''
    const { state, value = '', type } = options || {}
    if (!state) return color
    const alarmSettings: PanelDeviceItem['alarmSettings'] = []
    for (let i = 0; i < deviceList?.length; i++) {
        const item = deviceList[i]
        if (item.state === state) {
            alarmSettings.push(...item.alarmSettings)
        }
    }
    if (!alarmSettings?.length) return color
    const isNumber = ['number', 'integer'].includes(type)
    const isEnum = !isNumber
    // 如果是枚举类型
    if (isEnum) {
        // 拿最后一个
        const item = alarmSettings.findLast(v => `${v.value}` === `${value}`)
        if (item) color = item.color
    }
    // 如果是数值类型
    else if (isNumber) {
        const rules = ['=', '>', '>=', '<', '<=']
        for (let i = 0; i < rules.length; i++) {
            const rule = rules[i]
            // 先找到符合条件的所有警报
            const alarms = alarmSettings.filter(v => {
                if (v.rule !== rule) return false
                if (rule === '>') return +value > +v.value
                if (rule === '>=') return +value >= +v.value
                if (rule === '<') return +value < +v.value
                if (rule === '<=') return +value <= +v.value
                if (rule === '=') return +value === +v.value
                return false
            })
            // 如果没有警报，那么继续
            if (!alarms.length) continue
            let item = null
            // 如果是 =，那么直接取最后一个
            if (rule === '=') {
                item = alarms[alarms.length - 1]
            } else {
                // 先做排序
                const values = alarms.sort((a, b) => {
                    // 如果是大于，那么从大到小排序
                    if (['>', '>='].includes(rule)) {
                        return +b.value - +a.value
                    }
                    // 否则从小到大排序
                    return +a.value - +b.value
                })
                // 再去重，取后面的值
                const newValues = []
                for (let j = 0; j < values.length; j++) {
                    const val = values[j]
                    const index = newValues.findIndex(v => v.value === val.value)
                    if (index === -1) {
                        newValues.push(val)
                    } else {
                        newValues[index] = val
                    }
                }
                item = ['>', '>='].includes(rule) ? newValues[0] : newValues[newValues.length - 1]
            }
            // 如果找到了，那么直接返回
            if (item) {
                color = item.color
                break
            }
        }
    }
    return color
}

// 判断点位是否有警报
export function hasPanelAlarm(
    point: string | number,
    panelDevice: PanelDeviceProps[],
    deviceList: GetDeviceItem[]
) {
    if (!point) return false
    const pointDeviceList = panelDevice?.find(v => v.id === point)?.devices || []
    if (!pointDeviceList.length) return false
    for (let i = 0; i < pointDeviceList.length; i++) {
        const item = pointDeviceList[i]
        const device = deviceList?.find(v => v.id === item?.id)
        const stateItem = device?.states?.find(v => v.name === item.state)
        const template = stateItem?.template
        const rawValue = device?.status?.[item.state]
        // 获取警报颜色
        const color = getDeviceInstructionColor(pointDeviceList, {
            state: item.state,
            type: template?.type,
            value: rawValue
        })
        // 如果有警报，直接返回 true
        if (color) return true
    }
    return false
}

// 获取点位警报颜色
export function getPanelPointAlarmColor(
    point: string | number,
    panelDevice: PanelDeviceProps[],
    deviceList: GetDeviceItem[]
) {
    let colors = []
    if (!point) return false
    const pointDeviceList = panelDevice?.find(v => v.id === point)?.devices || []
    if (!pointDeviceList.length) return false
    for (let i = 0; i < pointDeviceList.length; i++) {
        const item = pointDeviceList[i]
        const device = deviceList?.find(v => v.id === item?.id)
        const stateItem = device?.states?.find(v => v.name === item.state)
        const template = stateItem?.template
        const rawValue = device?.status?.[item.state]
        // 获取警报颜色
        const color = getDeviceInstructionColor(pointDeviceList, {
            state: item.state,
            type: template?.type,
            value: rawValue
        })
        colors.push(color)
    }
    colors = colors.filter(v => v)
    return colors[colors.length - 1]
}

// 格式化点数据,保持数据一致
export function formatPointData(point: any, addId = true): PointItem | null {
    if (!point) return null
    const deviceList = point.devices || []
    const forms = point.forms || []
    const devices: PointDevice[] = []
    for (let i = 0; i < deviceList.length; i++) {
        const item = deviceList[i]
        if (!item) continue
        devices.push({
            id: item.device?.uuid || '',
            extension: item.extension
        })
    }
    return {
        ...(addId ? { id: point.id || 0 } : {}),
        uuid: point?.uuid || '',
        name: point?.name || '',
        icon: point?.icon || '',
        category: point?.category || 0,
        devices,
        forms,
        ...(point?.panel
            ? {
                  panel: {
                      deviceList: point?.panel?.deviceList || [],
                      unSelectHidePanel: point?.panel?.unSelectHidePanel ?? true,
                      showPanelList: point?.panel?.showPanelList || [],
                      hidePanelList: point?.panel?.hidePanelList || []
                  }
              }
            : {}),
        extension: {
            ...point.extension,
            coordinates: (point.extension?.coordinates || [0, 0]).map((v: number) => +v)
        }
    } as PointItem
}

// 判断点位是否有警报
export function hasAlarm(point: PointItem, deviceList: GetDeviceItem[]) {
    if (!point) return false
    // 特定类型没有警报
    if (
        [PointCategory.Gateway, PointCategory.Dashboard, PointCategory.Form].includes(
            point?.category
        )
    )
        return false
    const devices = point.devices || []
    // 判断是否有警报
    for (let i = 0; i < devices.length; i++) {
        const item = devices[i]
        const device = deviceList.find(v => v.id === item.id)
        if (!device) continue
        // 获取警报颜色
        const color = getAlarmColor(item?.extension?.alarmSettings, device)
        // 如果有警报，直接返回 true
        if (color) return true
    }
    return false
}

// 获取警报颜色
export function getAlarmColor(alarmSettings: AlarmSetting[], device: GetDeviceItem) {
    if (!alarmSettings?.length) return ''
    for (let i = 0; i < alarmSettings?.length; i++) {
        const alarmSetting = alarmSettings[i]
        const selectStatus = alarmSetting?.selectStatus || ''
        if (!selectStatus) continue
        // 获取设备状态的模板
        const template = device?.states?.find(v => v.name === selectStatus)?.template || {}
        const value = device?.status?.[selectStatus]
        const color = getAlarmSettingColor(alarmSetting, template?.type, value)
        // 如果拿到颜色，那么直接返回
        if (color) return color
    }
    return ''
}

// 判断设备类型的点是否有警报
export function getAlarmSettingColor(
    alarmSetting: AlarmSetting | null,
    templateType: string,
    value: string | number
) {
    let color = ''
    if (alarmSetting) {
        const type = ['number', 'integer'].includes(templateType) ? 'number' : 'enum'
        // 如果是数值类型
        if (type === 'number') {
            const alarmSelectRule = alarmSetting.alarmSelectRule || '>'
            // 先要排序，这样才能用 find 找到最接近的值
            const setThresholds = (cloneDeep(alarmSetting.setThresholds) || []).sort((a, b) => {
                // 如果是大于，那么从大到小排序
                if (['>', '>='].includes(alarmSelectRule)) {
                    return +b.value - +a.value
                }
                // 否则从小到大排序
                return +a.value - +b.value
            })
            const item = setThresholds.find(v => {
                if (alarmSelectRule === '>') return +value > +v.value
                if (alarmSelectRule === '>=') return +value >= +v.value
                if (alarmSelectRule === '<') return +value < +v.value
                if (alarmSelectRule === '<=') return +value <= +v.value
                if (alarmSelectRule === '=') return +value === +v.value
                return +value > +v.value
            })
            if (item) {
                color = item.color
            }
        } else if (type === 'enum') {
            // 如果是枚举类型
            const setThresholds = alarmSetting.setThresholds || []
            const item = setThresholds.find(v => `${v.value}` === `${value}`)
            if (item) {
                color = item.color
            }
        }
    }
    return color
}

// 判断设备类型的点是否有警报
export function getColor(item: any, value: string | number) {
    let color = ''
    if (item) {
        const type = item.isNumber ? 'number' : 'enum'
        // 如果是数值类型
        if (type === 'number') {
            const rule = item.rule || '>'
            // 先要排序，这样才能用 find 找到最接近的值
            const setThresholds = (cloneDeep(item.setThresholds) || []).sort((a, b) => {
                // 如果是大于，那么从大到小排序
                if (['>', '>='].includes(rule)) {
                    return +b.value - +a.value
                }
                // 否则从小到大排序
                return +a.value - +b.value
            })
            const threshold = setThresholds.find(v => {
                if (rule === '>') return +value > +v.value
                if (rule === '>=') return +value >= +v.value
                if (rule === '<') return +value < +v.value
                if (rule === '<=') return +value <= +v.value
                if (rule === '=') return +value === +v.value
                return +value > +v.value
            })
            if (threshold) {
                color = threshold.color
            }
        } else if (type === 'enum') {
            // 如果是枚举类型
            const setThresholds = item.setThresholds || []
            const threshold = setThresholds.find(v => `${v.value}` === `${value}`)
            if (threshold) {
                color = threshold.color
            }
        }
    }
    return color
}

// 安全的解析 JSON
export function safeParseJSON(json: string) {
    try {
        return JSON.parse(json)
    } catch (_e) {
        return null
    }
}

// 生成一个唯一的uuid
export function generateUUID() {
    return uuidv4()
}

// 比较两个对象是否相等
export function isEqualObject(obj1: any, obj2: any) {
    if (typeof obj1 !== typeof obj2) return false
    if (typeof obj1 !== 'object' || typeof obj2 !== 'object') return obj1 === obj2
    if (Array.isArray(obj1)) {
        if (!Array.isArray(obj2) || obj1.length !== obj2.length) return false
        // 不考虑数组顺序
        return obj1.every(v => obj2.some((v2: any) => isEqualObject(v, v2)))
    }
    if (Object.keys(obj1).length !== Object.keys(obj2).length) return false
    return Object.keys(obj1).every(key => {
        if (typeof obj1[key] === 'object' && typeof obj2[key] === 'object') {
            return isEqualObject(obj1[key], obj2[key])
        }
        return obj1[key] === obj2[key]
    })
}

// 添加表单验证规则
export function addFormRule(options: {
    required?: boolean
    message?: string
    trigger?: string[]
    type?: string
    rule?: string
    min?: number
    max?: number
    prevValue?: number
    repeatList?: { value: number; rule: string }[]
    repeatIndex?: number
}) {
    const { t } = useI18n()
    const { min = -Infinity, max = Infinity, prevValue, rule = '=' } = options || {}
    if (options.type === 'number') {
        return {
            required: options.required ?? true,
            trigger: options.trigger || ['change', 'blur'],
            validator: (_rule: Rule, value: string) => {
                if (typeof prevValue === 'number') {
                    // 同上一个值判断
                    if (rule === '>' && +value <= prevValue) {
                        return Promise.reject(`${t('valueMustBeGreaterThan', true)}${prevValue}`)
                    } else if (rule === '>=' && +value < prevValue) {
                        return Promise.reject(
                            `${t('valueMustBeGreaterThanOrEqualTo', true)}${prevValue}`
                        )
                    } else if (rule === '<' && +value >= prevValue) {
                        return Promise.reject(`${t('valueMustBeLessThan', true)}${prevValue}`)
                    } else if (rule === '<=' && +value > prevValue) {
                        return Promise.reject(
                            `${t('valueMustBeLessThanOrEqualTo', true)}${prevValue}`
                        )
                    }
                } else if (options.repeatList?.length) {
                    for (let i = 0; i < options.repeatList.length; i++) {
                        const item = options.repeatList[i]
                        console.log('item', item, i, options.repeatIndex)
                        if (
                            item.value === +value &&
                            item.rule === rule &&
                            i !== options.repeatIndex
                        ) {
                            return Promise.reject(`${t('valueCannotBeRepeated', true)}`)
                        }
                    }
                }
                // 最大最小值判断
                if (+value < min) {
                    return Promise.reject(`${t('theMinimumValueIs', true)}${min}`)
                } else if (+value > max) {
                    return Promise.reject(`${t('theMaximumValueIs', true)}${max}`)
                }
                return Promise.resolve()
            }
        }
    } else if (options.type === 'array') {
        return {
            required: options.required ?? true,
            trigger: options.trigger || ['change', 'blur'],
            validator: (_rule: Rule, value: string[]) => {
                if (!value || !value.length) {
                    return Promise.reject(options.message || `${t('pleaseSelectContent', true)}`)
                }
                return Promise.resolve()
            }
        }
    }
    return {
        required: options?.required ?? true,
        message: options?.message || `${t('pleaseEnterContent', true)}`,
        trigger: options?.trigger || ['change', 'blur']
    }
}

// 防抖函数
export function debounce<T extends Function>(func: T, wait = 500, immediate = false) {
    let timer: ReturnType<typeof setTimeout> | null = null
    return function (...args: any[]) {
        const callback = typeof func === 'function' ? func : ((() => {}) as unknown as T)
        // 清除定时器
        if (timer !== null) clearTimeout(timer)
        // 立即执行，此类情况一般用不到
        if (immediate) {
            const callNow = !timer
            timer = setTimeout(function () {
                timer = null
            }, wait)
            if (callNow) {
                callback(...args)
            }
        } else {
            // 设置定时器，当最后一次操作后，timeout不会再被清除，所以在延时wait毫秒后执行func回调方法
            timer = setTimeout(function () {
                callback(...args)
            }, wait)
        }
    }
}

// 生成一个 Promise 对象
export function promiseAsync<T = any>() {
    let resolve: (value: T | PromiseLike<T>) => void = () => {}
    let reject: (reason?: any) => void = () => {}
    const promise: Promise<T> = new Promise<T>((_resolve, _reject) => {
        resolve = _resolve
        reject = _reject
    })
    return { promise, resolve, reject }
}

/**
 * 检查URL是否为跨域
 */
export function isCrossOriginUrl(url: string): boolean {
    if (!url || typeof url !== 'string') return false

    // 相对路径不是跨域
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        return false
    }

    try {
        const urlObj = new URL(url)
        const currentOrigin = window.location.origin
        return urlObj.origin !== currentOrigin
    } catch {
        return false
    }
}

// 加载图片
export async function loadImg(url: string, options?: { width?: number; height?: number }) {
    if (!url) return Promise.reject('url cannot be empty')
    return new Promise<{ width: number; height: number; image: HTMLImageElement }>(
        (resolve, reject) => {
            const img = new Image()

            // 只对跨域图片设置crossOrigin
            if (isCrossOriginUrl(url)) {
                img.crossOrigin = 'anonymous'
            }

            img.src = url
            if (options?.width) img.width = options.width
            if (options?.height) img.height = options.height
            console.log('loadImg', url, options)
            img.onload = () => {
                console.log('loadImg onload')
                const { width, height } = img
                resolve({ width, height, image: img })
            }
            img.onerror = (...args: any[]) => {
                console.log('loadImg onerror')
                reject(...args)
            }
            img.onabort = (...args: any[]) => {
                console.log('loadImg onabort')
                reject(...args)
            }
        }
    )
}

// 获取图片基本信息
export async function getImageInfo(bgImg: string) {
    try {
        console.log('loadImg start')
        const { width, height } = await loadImg(bgImg)
        console.log('loadImg end')
        const imgViewExtent = [0, 0, width, height]
        const zoom = 1.6
        const stageWidth = width * zoom
        const stageHeight = height * zoom
        // 视图范围
        const viewExtent = [
            -(stageWidth - width) / 2,
            -(stageHeight - height) / 2,
            stageWidth - (stageWidth - width) / 2,
            stageHeight - (stageHeight - height) / 2
        ]
        // 中心点
        const center = getCenter(viewExtent)
        // 图片视图范围坐标
        const imgViewExtentCoordinateX1 = viewExtent[0] + stageWidth / 2 - width / 2
        const imgViewExtentCoordinateX2 = imgViewExtentCoordinateX1 + width
        const imgViewExtentCoordinateY1 = viewExtent[1] + stageHeight / 2 - height / 2
        const imgViewExtentCoordinateY2 = imgViewExtentCoordinateY1 + height
        const startExtent = [imgViewExtentCoordinateX1, imgViewExtentCoordinateY2] as [
            number,
            number
        ]
        const endExtent = [imgViewExtentCoordinateX2, imgViewExtentCoordinateY1] as [number, number]
        return { imgViewExtent, viewExtent, center, startExtent, endExtent }
    } catch (error) {
        console.log('error', error)
    }
}

// 通过 Event 获取 Feature
export function getFeaturesAtEvent(map: OlMap, e: any) {
    if (!map) return []
    const ClusterFeature = map.getFeaturesAtPixel(e.pixel)
    if (!ClusterFeature || ClusterFeature.length === 0) {
        return []
    }
    return ClusterFeature[0].get('features')
}

// 判断是否是最大缩放
export function isMaxZoom(map: OlMap) {
    const view = map.getView()
    return Math.round(view.getZoom() || 0) >= view.getMaxZoom()
}

// 创建聚合点样式
export function createClusterStyle(size: number, redStyle: boolean) {
    return [
        new Style({
            image: new CircleStyle({
                radius: 20,
                fill: new Fill({
                    color: redStyle ? '#ff000033' : 'rgba(255, 153, 102, 0.3)'
                })
            })
        }),
        new Style({
            image: new CircleStyle({
                radius: 14,
                stroke: new Stroke({
                    color: '#fff'
                }),
                fill: new Fill({
                    color: redStyle ? '#ff0000fa' : 'rgba(255, 165, 0, 0.7)'
                })
            }),
            text: new Text({
                text: size.toString(),
                font: '20px',
                fill: new Fill({
                    color: '#fff'
                }),
                stroke: new Stroke({ color: 'rgba(0, 0, 0, 0.6)', width: 3 })
            })
        })
    ]
}

// 亮起点中的 feature
export function activeFeature(feature: any, size = 18) {
    if (!feature) return
    let styleList = feature.getStyle()
    // 插入背景
    styleList = styleList === null ? [] : styleList
    styleList.splice(
        0,
        0,
        new Style({
            image: new CircleStyle({
                radius: size,
                stroke: new Stroke({
                    color: 'rgba(65,102,255,0.27)' // 'rgba(66, 190, 188, 0.2)'
                }),
                fill: new Fill({
                    color: 'rgba(65,102,255,0.27)' // 'rgba(66, 190, 188, 0.5)'
                })
            })
        })
    )
    feature.setStyle(styleList)
    feature.changed()
}

// 恢复亮起的 feature
export function normalFeature(feature: any) {
    if (!feature) return
    const styleList = feature.getStyle()
    styleList && styleList.length > 1 && styleList.splice(0, 1) // 移除背景
    feature.setStyle(styleList)
    feature.changed()
}

// 检测是否在图片视图区域
export function hasInImgViewArea(map: OlMap, coordinate: Coordinate, extent: Coordinate[]) {
    if (!map) return false
    const start = map.getPixelFromCoordinate(extent[0])
    if (!start) return false
    const end = map.getPixelFromCoordinate(extent[1])
    if (!end) return false
    const curPixel = map.getPixelFromCoordinate(coordinate)
    if (!curPixel) return false
    if (
        curPixel[0] > start[0] &&
        curPixel[0] < end[0] &&
        curPixel[1] > start[1] &&
        curPixel[1] < end[1]
    ) {
        return true
    }
    return false
}

// 检查最近的点是不是太近了
export function checkIsTooClose(pixel1: number[], pixel2: number[]) {
    if (
        Math.abs(pixel1[0] - pixel2[0]) <= DISTANCE &&
        Math.abs(pixel1[1] - pixel2[1]) <= DISTANCE
    ) {
        return true
    }
    return false
}

// 设置每级警报的颜色
export function setAlarmColor(alarm: any, properties: any): void {
    const setThresholds = alarm.setThresholds
    setThresholds.forEach((thresholds: any, index: number) => {
        if (thresholds.color === '#098345') {
            thresholds.currentColor = properties.colors[index]
            thresholds.color = properties.colors[index]
        } else {
            thresholds.currentColor = thresholds.color
        }
    })
}

// 室内地图api
export const indoorApi = type => {
    if (type === 'dashboard') {
        return {
            removeDashboard: apiInstance.bp.removeDashboard,
            removeIndoorMap: apiInstance.bp.removeIndoorMap,
            createPoint: apiInstance.bp.createPoint,
            updatePoint: apiInstance.bp.updatePoint,
            removePoint: apiInstance.bp.removePoint,
            removeAllPoint: apiInstance.bp.removeAllPoint,
            createIndoorMap: apiInstance.bp.createIndoorMap,
            updateIndoorMap: apiInstance.bp.updateIndoorMap,
            configIndoorMapSort: apiInstance.bp.configIndoorMapSort
        }
    } else if (type === 'area' || type === 'classRoom') {
        return {
            removeDashboard: apiInstance.bp.removeZoneDashboard,
            removeIndoorMap: apiInstance.bp.removeZoneIndoorMap,
            createPoint: apiInstance.bp.createZonePoint,
            updatePoint: apiInstance.bp.updateZonePoint,
            removePoint: apiInstance.bp.removeZonePoint,
            removeAllPoint: apiInstance.bp.removeZoneAllPoint,
            createIndoorMap: apiInstance.bp.createZoneIndoorMap,
            updateIndoorMap: apiInstance.bp.updateZoneIndoorMap,
            configIndoorMapSort: apiInstance.bp.configZoneIndoorMapSort
        }
    } else {
        return {
            removeDashboard: apiInstance.bp.removeDashboard,
            removeIndoorMap: apiInstance.bp.removeIndoorMap,
            createPoint: apiInstance.bp.createPoint,
            updatePoint: apiInstance.bp.updatePoint,
            removePoint: apiInstance.bp.removePoint,
            removeAllPoint: apiInstance.bp.removeAllPoint,
            createIndoorMap: apiInstance.bp.createIndoorMap,
            updateIndoorMap: apiInstance.bp.updateIndoorMap,
            configIndoorMapSort: apiInstance.bp.configIndoorMapSort
        }
    }
}

// 计算中心点
export function calculateCenter(geometry: any) {
    if (!geometry) return null
    const center = getCenter(geometry.getExtent()) // 中心点
    const coordinates = geometry.getCoordinates()[0].slice(1) // 所有点的坐标
    // 计算每个点到中心的距离
    const sqDistances = coordinates.map(function (coordinate) {
        const dx = coordinate[0] - center[0]
        const dy = coordinate[1] - center[1]
        return dx * dx + dy * dy
    })
    // 最小半径
    const minRadius = Math.sqrt(Math.max(...sqDistances)) / 3
    return {
        center: center,
        coordinates: coordinates,
        minRadius: minRadius,
        sqDistances: sqDistances
    }
}

const cacheSVGText = {}
export async function getSVGText(svgUrl: string) {
    const cacheInfo = cacheSVGText[svgUrl]
    if (cacheInfo?.result) {
        return cacheInfo.result
    }
    if (cacheInfo?.promise) {
        return cacheInfo.promise
    }
    const promise = (async () => {
        try {
            // 对跨域SVG请求添加适当的配置
            const fetchOptions: RequestInit = {}
            if (isCrossOriginUrl(svgUrl)) {
                fetchOptions.mode = 'cors'
            }

            const response = await fetch(svgUrl, fetchOptions)
            if (!response.ok) {
                throw new Error('Failed to fetch SVG file')
            }
            const svgText = await response.text()
            return svgText
        } catch (error) {
            console.error('获取SVG文件失败:', svgUrl, error)
        }
        return null
    })()
    if (!cacheSVGText[svgUrl]) {
        cacheSVGText[svgUrl] = {}
    }
    cacheSVGText[svgUrl].promise = promise
    const result = await promise
    cacheSVGText[svgUrl].result = result
    return result
}

const cacheSVGInfo = {}
/**
 * 修改svg 路径颜色
 * 获取远程的svg 文件,修改svg代码里面某个id对应标签的颜色 然后重新生成 url
 * @param svgUrl 本地 svg 文件的url
 * @param color 需要改变的颜色对应的id
 * @returns 返回重新生成的url
 */
export async function modifySvgPathReplace(svgUrl: string, replace: Recordable) {
    const key = `${svgUrl}-${JSON.stringify(replace)}`
    const cacheInfo = cacheSVGInfo[key]
    if (cacheInfo?.result) {
        return cacheInfo.result
    }
    if (cacheInfo?.promise) {
        return cacheInfo.promise
    }
    const promise = (async () => {
        try {
            // 1. 获取 SVG 文件
            let svgText = await getSVGText(svgUrl)
            // console.warn(svgUrl, svgText, 'replace before')
            // 2. 如果有替换的值则替换
            if (replace) {
                Object.keys(replace).forEach(k => {
                    const reg = new RegExp(`${k}`, 'g')
                    svgText = svgText.replace(reg, replace[k])
                })
            }
            // console.warn(svgUrl, svgText, 'replace after')
            // 3. 创建一个 DOMParser 解析 SVG 文本
            const parser = new DOMParser()
            const svgDoc = parser.parseFromString(svgText, 'image/svg+xml')
            // 4. 返回修改后的 SVG 内容并生成 URL
            const modifiedSvgText = new XMLSerializer().serializeToString(svgDoc)
            const modifiedSvgUrl = URL.createObjectURL(
                new Blob([modifiedSvgText], { type: 'image/svg+xml' })
            )
            return modifiedSvgUrl
        } catch (error) {
            console.error(error)
        }
        return null
    })()
    if (!cacheSVGInfo[key]) {
        cacheSVGInfo[key] = {}
    }
    cacheSVGInfo[key].promise = promise
    const result = await promise
    cacheSVGInfo[key].result = result
    return result
}
