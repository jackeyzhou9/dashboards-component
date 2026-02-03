import dayjs from 'dayjs'
import { v4 as uuidv4 } from 'uuid'
import type { 
    DataViewType, 
    TreeDataViewType, 
    CurrentOptionsType, 
    OverrideType, 
    PropertyType,
    DataSourceType,
    ClockOptionsType,
    ClockDialConfig,
    ClockTextConfig,
    AlignItemsType,
    ConfigType,
    PanelOptionsType,
    TooltipOptionsType,
    LegendOptionsType,
    ChartOptionsType,
    GraphStylesType,
    ControllerOptionsType,
    DataSourceOptionsType
} from '@/types'
import { classify, default_model_type } from '@/types'

// 生成随机UUID
export const generateRandomUID = () => {
    return uuidv4()
}

let element_ui_css: string = ''
// 获取'element-plus/index.css'
export const fetchElementUICSS = async (): Promise<string> => {
    if (element_ui_css) return element_ui_css
    const element_plush_css_url = '/element-plus/index.css'
    const browserScrollBarUrl = '/element-plus/browserScrollBar.css'
    element_ui_css = await fetch(element_plush_css_url).then(res => res.text())
    if (navigator.userAgent.includes('Windows')) {
        const browserScrollBarCss = await fetch(browserScrollBarUrl).then(res => res.text())
        element_ui_css = element_ui_css.concat(browserScrollBarCss)
    }
    return element_ui_css
}

// 获取分类
export const getClassify = (type: string): string | undefined => {
    const key: string | undefined = Object.keys(classify).find(k => (classify as any)[k].includes(type))
    return key
}

// 判断是否为字符串
const checkString = (str: any) => {
    return str && typeof str === 'string'
}

// 源数据转成Echart需要的数据
export const groupData = (
    dataViewList: any,
    dataSourceConfig?: DataSourceType
): {
    GroupDataView: DataViewType[]
    TreeDataView: TreeDataViewType
    GroupNames: string[]
} => {
    const group_data: { [key: string]: { list: any[] } } = {}
    if (Array.isArray(dataViewList)) {
        dataViewList?.forEach((item: any) => {
            if (item) {
                let key: string = item?.i18n
                    ? item.i18n
                    : `${item?.appliceation_name ?? item.application_name ?? ''}-${item?.dev_eui}:${item?.device_name}-${item?._measurement}`
                if (checkString(dataSourceConfig?.groupKey)) {
                    key = item?.[dataSourceConfig?.groupKey as string]
                }
                if (key) {
                    if (!group_data[key]) group_data[key] = { list: [] }
                    group_data[key].list.push({ ...item })
                }
            }
        })
    }

    const group_data_view: DataViewType[] = []
    const group_names = Object.keys(group_data)
    const getXVal = (item: any) => {
        let xVal = item._time ? dayjs(item._time).format('YYYY-MM-DD HH:mm:ss') : item._key
        if (checkString(dataSourceConfig?.xKey) && dataSourceConfig?.xKey !== '_time') {
            xVal = item[dataSourceConfig?.xKey as string] ?? null
        }
        return xVal
    }
    const getValue = (item: any) => {
        let _value = item._value
        if (checkString(dataSourceConfig?.valKey)) {
            _value = item[(dataSourceConfig as any).valKey as string] ?? null
        }
        return _value
    }
    group_names.forEach(group => {
        const columns: string[] = []
        const values: number[] = []
        group_data[group].list?.forEach((item: any) => {
            const keyVal = getXVal(item)
            columns.push(keyVal)
            values.push(getValue(item))
        })
        group_data_view.push({ group, columns, values })
    })
    return { GroupDataView: group_data_view, TreeDataView: group_data, GroupNames: group_names }
}

export const insideFormatData = (
    dataViewList: any,
    serieNamesArr: any
): {
    GroupDataView: DataViewType[]
    TreeDataView: TreeDataViewType
    GroupNames: string[]
} => {
    const formatInside = (obj: any, serieNames: any): TreeDataViewType => {
        const sendData: TreeDataViewType = {}
        serieNames &&
            serieNames.forEach((ele: any) => {
                sendData[ele.label] = {
                    list: [
                        {
                            _value: obj[ele.value]
                        }
                    ]
                }
            })
        return sendData
    }
    const TreeDataView = formatInside(dataViewList, serieNamesArr)
    const GroupDataView: DataViewType[] = []
    const GroupNames = serieNamesArr?.map((ele: any) => ele.label) || []
    return { TreeDataView, GroupDataView, GroupNames }
}

// 保留多少小数点
const toFixed = (num: number, count: number): number => {
    return Math.round(num * Math.pow(10, count)) / Math.pow(10, count)
}

// 统计 'SUM' | 'AVG' | 'COUNT' | 'MAX' | 'MIN' | 'LAST' | 'OLD'
export const DataViewStatistics = {
    // 默认取最后一个有值的
    NONE(data: DataViewType): number | null {
        if (data.values?.length) {
            const reverseList = JSON.parse(JSON.stringify(data.values)).reverse()
            return reverseList.find((ele: any) => ele !== null) || reverseList[0]
        } else {
            return null
        }
    },
    // 总数
    SUM(data: DataViewType): number {
        let sum: number = data.values.reduce((sum, v) => sum + v)
        sum = toFixed(sum, 2)
        return sum
    },
    // 平均
    AVG(data: DataViewType): number {
        let avg: number = data.values.reduce((sum, v) => sum + v) / data.values.length
        avg = toFixed(avg, 2)
        return avg
    },
    // 个数
    COUNT(data: DataViewType): number {
        return data.values.length
    },
    // 最大的
    MAX(data: DataViewType): number {
        let max = data.values[0]
        data.values.forEach(item => (max = Math.max(max, item)))
        return max
    },
    // 最小的
    MIN(data: DataViewType): number {
        let min = data.values[0]
        data.values.forEach(item => (min = Math.min(min, item)))
        return min
    },
    // 最新一个
    LAST(data: DataViewType): number {
        return data.values[data.values.length - 1] || 0
    },
    // 最老一个
    OLD(data: DataViewType): number {
        return data.values[0] || 0
    }
}

interface GaugeValueType {
    value: number
    time: string | number
}

// 统计 'SUM' | 'AVG' | 'COUNT' | 'MAX' | 'MIN' | 'LAST' | 'OLD'
export const TreeDataViewStatistics = {
    // 总数
    SUM(list: { _value: number; _time: string }[], valKey = '_value'): GaugeValueType {
        let sum: number = 0
        list.forEach((item: any) => (sum += item[valKey]))
        sum = toFixed(sum, 2)
        return { value: sum, time: 0 }
    },
    // 平均
    AVG(list: { _value: number; _time: string }[], valKey = '_value'): GaugeValueType {
        let sum: number = 0
        list.forEach((item: any) => (sum += item[valKey]))
        let avg: number = sum / list.length
        avg = toFixed(avg, 2)
        return { value: avg, time: 0 }
    },
    // 个数
    COUNT(list: { _value: number; _time: string }[]): GaugeValueType {
        return { value: list.length, time: 0 }
    },
    // 最大的
    MAX(list: { _value: number; _time: string }[], valKey = '_value'): GaugeValueType {
        if (!list?.length) return { value: 0, time: 0 }
        let max = (list[0] as any)[valKey]
        let time = list[0]._time
        list.forEach((item: any) => {
            max = Math.max(max, item[valKey])
            if (max === item[valKey]) {
                time = item._time
            }
        })
        return { value: max, time: time }
    },
    // 最小的
    MIN(list: { _value: number; _time: string }[], valKey = '_value'): GaugeValueType {
        if (!list?.length) return { value: 0, time: 0 }
        let min = (list[0] as any)[valKey]
        let time = list[0]._time
        list.forEach((item: any) => {
            min = Math.min(min, item[valKey])
            if (min === item[valKey]) {
                time = item._time
            }
        })
        return { value: min, time: time }
    },
    // 最新一个
    LAST(list: { _value: number; _time: string }[], valKey = '_value'): GaugeValueType {
        if (list?.length) {
            let currentData = list[0]
            list.forEach((item: any) => {
                if (new Date(currentData._time).getTime() < new Date(item._time).getTime()) {
                    currentData = item
                }
            })
            return { value: (currentData as any)[valKey], time: currentData._time }
        } else {
            return { value: 0, time: 0 }
        }
    },
    // 最老一个
    OLD(list: { _value: number; _time: string }[], valKey = '_value'): GaugeValueType {
        if (list?.length) {
            let currentData = list[0]
            list.forEach((item: any) => {
                if (new Date(currentData._time).getTime() > new Date(item._time).getTime()) {
                    currentData = item
                }
            })
            return { value: (currentData as any)[valKey], time: currentData._time }
        } else {
            return { value: 0, time: 0 }
        }
    },
    // 默认取最后一个有数据的值
    NONE(list: { _value: number; _time: string }[], valKey = '_value'): GaugeValueType {
        if (list?.length) {
            const reverseList = JSON.parse(JSON.stringify(list)).reverse()
            const currentData = reverseList.find((ele: any) => ele[valKey] !== null) || reverseList[0]
            return { value: currentData[valKey], time: currentData._time }
        } else {
            return { value: 0, time: 0 }
        }
    }
}

// 获取最新的数据
export const getNewValue = (list: { _value: number; _time: string }[]) => {
    if (list?.length) {
        let currentData = list[0]
        list.forEach(item => {
            if (new Date(currentData._time).getTime() < new Date(item._time).getTime()) {
                currentData = item
            }
        })
        return {
            value: currentData._value,
            time: currentData._time
        }
    } else {
        return {
            value: 0,
            time: 0
        }
    }
}

// 获取覆盖
export const getOverride = (serieName: string, options: CurrentOptionsType) => {
    const overridy: OverrideType | undefined = options?.ChartOptions?.Overrides?.find(
        (o: any) => o.serieName === serieName && o.fieldType === 'fields-name'
    )
    return overridy
}

// 获取覆盖By显示的名称
export const getOverrideByDisplayName = (displayName: string, options: CurrentOptionsType) => {
    const override: OverrideType | undefined = options?.ChartOptions?.Overrides?.find((o: any) => {
        if (
            o.properties.find((pro: any) => pro.type === 'display-name' && pro.displayName === displayName)
        )
            return true
        return false
    })
    return override
}

// 获取值值
export const getChartValKey = (
    serieName: string,
    options: CurrentOptionsType,
    key = 'unit'
): string => {
    let val: string = ''

    const serieNameKey = encodeURIComponent(serieName)
    if (options.ChartOptions?.chartValueMap && options.ChartOptions?.chartValueMap[serieNameKey]) {
        const chartValueMap = options.ChartOptions?.chartValueMap[serieNameKey]
        if (chartValueMap) {
            val = (chartValueMap as any)[key] || ''
        }
    }
    return val
}

// 获取单位By显示的名称
export const getUnitByDisplayName = (displayName: string, options: CurrentOptionsType): string => {
    const override = getOverrideByDisplayName(displayName, options)
    const unitItem: any = override?.properties?.find((item: any) => item.type === 'display-unit')
    return unitItem?.unit || ''
}

// 获取别名
export const getDisplayName = (
    serieName: string,
    options: CurrentOptionsType
): string | undefined => {
    const overridy: OverrideType | undefined = options?.ChartOptions?.Overrides?.find(
        (o: any) => o.serieName === serieName && o.fieldType === 'fields-name'
    )
    if (!overridy) return
    const { properties } = overridy
    const pro: PropertyType | undefined = properties?.find((pro: any) => pro.type === 'display-name')
    return pro?.displayName
}

// Amount format helper (stub)
const getAmountFormat = (value: any) => value

// 创建一个 Tooltip
export const createTooltip = (params: any, options: CurrentOptionsType) => {
    if (params?.length) {
        const date = params[0].axisValue
        return `
            <div class="tooltip">
                <div class="date">${date}</div>
                ${params
                    .map((item: any) => {
                        const displayName =
                            getChartValKey(item.seriesName, options, 'displayName') ||
                            item.seriesName
                        const unit = getChartValKey(item.seriesName, options, 'unit')

                        const value = options?.ChartOptions?.chartValueMap?.[
                            encodeURIComponent(item.seriesName)
                        ]?.internationalDataFormat
                            ? getAmountFormat(item.value)
                            : item.value
                        return `
                        <div class="item">
                            <div class="mark-name">
                                <i class="marker">${item.marker}</i>
                                <span class="name">${displayName}</span>
                            </div>
                            <div class="val-unit">
                                <span>${value ?? '--'}</span>
                                <span class="unit">${unit}</span>
                            </div>
                        </div>
                    `
                    })
                    .join('')}
            </div>
        `
    } else if (params) {
        const { data } = params
        const seriesid = data.name
        const displayName = getChartValKey(seriesid, options, 'displayName') || seriesid
        const unit = getChartValKey(seriesid, options, 'unit')
        const value = options?.ChartOptions?.chartValueMap?.[encodeURIComponent(seriesid)]
            ?.internationalDataFormat
            ? getAmountFormat(data.value)
            : data.value
        return `
        <div class="tooltip">
            <div class="item">
                <div class="mark-name">
                    <i class="marker">${params.marker}</i>
                    <span class="name">${displayName}</span>
                </div>
                <div class="val-unit">
                    <span>${value ?? '--'}</span>
                    <span class="unit">${unit ?? ''}</span>
                </div>
            </div>
        </div>
        `
    }
}

export const initConfigTypeData = (data: ConfigType) => {
    if (!data) {
        data = {} as ConfigType
    }
    if (!data.id) {
        data.id = generateRandomUID()
    }
    if (!data.type) {
        data.type = default_model_type
    }
    if (!data.PanelOptions) {
        data.PanelOptions = {
            description: '',
            hidden: false,
            title: ''
        } as PanelOptionsType
    }
    if (!data.TooltipOptions) {
        data.TooltipOptions = {
            mode: 'shadow'
        } as TooltipOptionsType
    }
    if (!data.LegendOptions) {
        data.LegendOptions = {
            visibility: true
        } as LegendOptionsType
    }
    if (!data.ChartOptions) {
        data.ChartOptions = {
            serieNames: [],
            chartValueMap: {},
            Overrides: []
        } as ChartOptionsType
    }
    if (!data.ChartOptions.chartValueMap) data.ChartOptions.chartValueMap = {}
    if (!data.ChartOptions.serieNames) data.ChartOptions.serieNames = []
    if (!data.ChartOptions.Overrides) data.ChartOptions.Overrides = []
    if (!data.FormOptions) {
        data.FormOptions = {
            formList: []
        }
    }
    if (!data.GraphStyles) {
        data.GraphStyles = {
            interpolation: 'linear',
            lineWidth: 1,
            lineColor: '#3d71d9',
            fillOpacity: 0,
            fillColor: '#3d71d9'
        } as GraphStylesType
    }
    if (!data.ControllerOptions) {
        data.ControllerOptions = {
            width: 0,
            height: 0,
            isDefaultRect: false,
            ObjectList: [],
            ObjectSourceList: [],
            GroupInstructions: []
        } as ControllerOptionsType
    }
    if (!data.ControllerOptions.ObjectList) data.ControllerOptions.ObjectList = []
    if (!data.ControllerOptions.ObjectSourceList) data.ControllerOptions.ObjectSourceList = []
    if (!data.ControllerOptions.GroupInstructions) data.ControllerOptions.GroupInstructions = []
    if (!data.DataSourceOptions) {
        data.DataSourceOptions = {
            dataSoureUid: 'influxdb',
            queryConfigList: []
        } as DataSourceOptionsType
    }
    if (!data.CanvasOptions) {
        data.CanvasOptions = {
            ObjectSourceList: [],
            ObjectList: [],
            width: 500,
            height: 500
        }
    }
    if (!data.TextOptions) {
        data.TextOptions = {
            text: '',
            style: {
                fontFamily: '',
                fontSize: 12,
                color: '',
                fontWeight: false,
                justifyContent: '',
                alignItems: ''
            }
        }
    }
    if (!data.TableOptions) {
        data.TableOptions = {
            dataType: 'original',
            pageSize: 5,
            displayNames: {},
            extensionConfig: {}
        }
    }
    if (!data.DataOptions) {
        data.DataOptions = {
            yUnit: '',
            isRoundOff: false,
            decimal: 2,
            timeFormat: 'YYYY-MM-DD HH:mm:ss'
        }
    }
}

export const filterExistedColor = (colorArr: any[], existedColor: any[]) => {
    return colorArr.filter(ele => existedColor.every(eve => eve.color !== ele))
}

export const queryInspector = (id?: string | number | undefined, isClear?: boolean) => {
    const query = new CustomEvent('queryInspector', {
        detail: { source: 'edit-panel', id, isClear }
    })
    setTimeout(() => {
        window.dispatchEvent(query)
    }, 0)
}

export const MQTT_Key = 'name_MQTT'

export const urlReg = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/

export const DefaultIframeConfig = {
    url: '',
    scrolling: 'no'
}

/**
 * 获取默认的时钟配置
 * @returns
 */
export function getClockDefaultConfig(): ClockOptionsType {
    return {
        type: 'text',
        textConfig: {
            baseConfig: {
                timeZone: dayjs.tz?.guess?.() || 'Asia/Shanghai',
                lang: 'zh-cn',
                dateFormat: 'YYYY-MM-DD HH:mm:ss'
            },
            styleConfig: {
                fontSize: 12,
                fontColor: '#000',
                fontWeight: false,
                alignItems: {
                    justified: 'left',
                    alignUpAndDown: 'top',
                    left: 0,
                    right: 0,
                    top: 0,
                    bot: 0
                }
            },
            customTimeConfig: {
                isCustomTime: false,
                encoderStr: ''
            }
        },
        dialConfig: {
            dialType: 'template',
            templateConfig: {
                dial: 'arabic',
                dialSize: 200,
                dayTime: {
                    time: '06:00',
                    showNumber: true,
                    numberColor: '#000',
                    showScale: true,
                    scaleColor: '#000',
                    backgroundColor: '#fff',
                    secondColor: '#4166ff',
                    hmColor: '#000'
                },
                nightTime: {
                    time: '18:00',
                    showNumber: true,
                    numberColor: '#000',
                    showScale: true,
                    scaleColor: '#000',
                    backgroundColor: '#fff',
                    secondColor: '#4166ff',
                    hmColor: '#000'
                }
            },
            customConfig: {
                dayTime: {
                    dialUrl: '',
                    time: '06:00',
                    secondColor: '#4166ff',
                    hmColor: '#000'
                },
                nightTime: {
                    dialUrl: '',
                    time: '18:00',
                    secondColor: '#4166ff',
                    hmColor: '#000'
                },
                pointerSize: 200,
                dialWidth: 200,
                dialHeight: 200
            },
            alignItems: {
                justified: 'left',
                alignUpAndDown: 'top',
                left: 0,
                right: 0,
                top: 0,
                bot: 0
            },
            baseConfig: {
                timeZone: dayjs.tz?.guess?.() || 'Asia/Shanghai'
            }
        }
    }
}

/**
 * 获取默认的文字时钟配置
 * @returns
 */
export function getTextClockDefaultConfig(): ClockTextConfig {
    return {
        baseConfig: {
            timeZone: dayjs.tz?.guess?.() || 'Asia/Shanghai',
            lang: 'zh-cn',
            dateFormat: 'YYYY-MM-DD HH:mm:ss'
        },
        styleConfig: {
            fontSize: 12,
            fontColor: '#000',
            fontWeight: false,
            alignItems: {
                justified: 'left',
                alignUpAndDown: 'top',
                left: 0,
                right: 0,
                top: 0,
                bot: 0
            }
        },
        customTimeConfig: {
            isCustomTime: false,
            encoderStr: ''
        }
    }
}

/**
 * 获取默认的表盘配置
 * @returns
 */
export function getDialDefaultConfig(): ClockDialConfig {
    return {
        dialType: 'template',
        templateConfig: {
            dial: 'arabic',
            dialSize: 200,
            dayTime: {
                time: '06:00',
                showNumber: true,
                numberColor: '#000',
                showScale: true,
                scaleColor: '#000',
                backgroundColor: '#fff',
                secondColor: '#4166ff',
                hmColor: '#000'
            },
            nightTime: {
                time: '18:00',
                showNumber: true,
                numberColor: '#000',
                showScale: true,
                scaleColor: '#000',
                backgroundColor: '#fff',
                secondColor: '#4166ff',
                hmColor: '#000'
            }
        },
        customConfig: {
            dayTime: {
                dialUrl: '',
                time: '06:00',
                secondColor: '#4166ff',
                hmColor: '#000'
            },
            nightTime: {
                dialUrl: '',
                time: '18:00',
                secondColor: '#4166ff',
                hmColor: '#000'
            },
            pointerSize: 200,
            dialWidth: 200,
            dialHeight: 200
        },
        alignItems: {
            justified: 'left',
            alignUpAndDown: 'top',
            left: 0,
            right: 0,
            top: 0,
            bot: 0
        },
        baseConfig: {
            timeZone: dayjs.tz?.guess?.() || 'Asia/Shanghai'
        }
    }
}

/**
 * 获取当前的「服务端时间戳」
 */
export function getServerNow(): number {
    const diff = Number(localStorage.getItem('server_time_diff') || 0)
    return Date.now() + diff
}

/**
 * 计算
 * @param config
 * @param param1
 * @param param2
 * @returns
 */
export function commonJustification(
    config: AlignItemsType,
    { width, height }: { width: number; height: number },
    { boxClientWidth, boxClientHeight }: { boxClientWidth: number; boxClientHeight: number }
) {
    let left = 0
    let top = 0
    const justified = config.justified ?? 'left'
    const alignUpAndDown = config.alignUpAndDown ?? 'top'
    const boxWidth = boxClientWidth ?? 0
    const boxHeight = boxClientHeight ?? 0
    switch (justified) {
        case 'center':
            left = boxWidth / 2 - width / 2
            break
        case 'left':
            left = 0
            break
        case 'right':
            left = boxWidth - width
            break
    }
    switch (alignUpAndDown) {
        case 'center':
            top = boxHeight / 2 - height / 2
            break
        case 'top':
            top = 0
            break
        case 'bot':
            top = boxHeight - height
            break
    }
    left = left + (config.left ?? 0) - (config.right ?? 0)
    top = top + (config.top ?? 0) - (config.bot ?? 0)
    return {
        left: `${left}px`,
        top: `${top}px`
    }
}

/**
 * 执行编码器的方法
 * @param functionCode
 * @param dataSource
 * @returns
 */
export const executeCode = (functionCode: string, dataSource: unknown) => {
    let retData: unknown | undefined = undefined
    try {
        const format = new Function('time', functionCode || '')
        retData = format(dataSource)
    } catch (err) {
        console.log(err)
    }
    return retData
}
