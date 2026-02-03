<script setup lang="ts">
import { onErrorCaptured, onMounted, onUnmounted, ref, watch } from 'vue'
import 'element-plus/dist/index.css'
import {
    GridItemStyleType,
    ConfigType,
    ConfigAttributeType,
    TooltipOptionsType,
    ChartOptionsType,
    LegendOptionsType,
    GraphStylesType,
    DataSourceOptionsType,
    CurrentOptionsType,
    TimeConfigType,
    ThemeConfigType,
    GridItemReizeName,
    IFrameOptionsType,
    BaseOptionsType,
    ChartType,
    DataOptionsType,
    AxleType,
    FloorPlanOptionsType,
    DataSourceType,
    ControllerOptionsType,
    BIMPlanOptionsType
} from '../../types'
import { TimeComponentOptionsType } from '../../dashboards-components/TimeComponent/helpers/types'
import { TabComponentOptionsType } from '../../dashboards-components/TabComponent/helpers/types'

import WcChartEchart from './components/wc-chart-echart.vue'
import WcChartText from './components/wc-chart-text.vue'
import WcChartTable from './components/wc-chart-table.vue'
import wcTableCustomize from './components/wc-table-customize.vue'
import WcChartCanvas from './components/wc-chart-canvas.vue'
import wcChartStatus from './components/wc-chart-status.vue'
import wcChartIframe from './components/wc-chart-iframe.vue'
import wcChartFloorPlan from './components/wc-chart-floor-plan.vue'
import wcChartBimPlan from './components/wc-chart-bim-plan.vue'
import WcChartController from './components/wc-chart-controller.vue'
import chartCustomize from './components/wc-chart-customize.vue'
import wcChartTabComponent from './components/wc-chart-tab-component.vue'
import wcChartTimeComponent from './components/wc-chart-time-component.vue'
import wcImgTextStatus from './components/wc-img-text-status.vue'
import { queryInflux, getListTaskAlert, getDeviceStatistics } from '../../lib/api'

import { initConfigTypeData, MQTT_Key } from '../../lib/common'
import { fetchAndDecompressGzipJson } from '@/lib/oss'

import useCacheStore from './useCacheStore'
import { encoderData } from '../../dashboards-components/DeviceData/helper/utils'
import { formatCreateEmptyData, replateCreateEmpty } from "@/defaultDefine"
import { cloneDeep, debounce } from 'lodash-es'
import moment from 'moment'
import { computed } from 'vue'
import { apiInstance } from '@/service/initApi'
import useTranslate from '../../hook/useTranslate'
import { useDashboardsStore } from '../../dashboards-components/dashboardsStore'
import { v4 as uuidV4 } from 'uuid'
import { subscribeMqtt, unsubscribeAllByObjectId } from './components/useMqtt'
const { $t } = useTranslate()
interface Props {
    dashboardId: number
    config: Record<string, any> | undefined
    edit?: string // 可否编辑
    defaultgridstyle?: GridItemStyleType // 默认的样式
    header?: string // header 是请求相关的配置
    activeStyle?: Record<string, any> // 当前样式
    timeConfig?: TimeConfigType // 时间配置的JSON
    globalTime?: any // 全局时间编辑页面使用,
    valueMap?: Record<string, any> // 控制设备的时候 群控组件 上一次控制的值
    currentStyle?: { width: number; height: number } | null // 当前样式
    isEditAttribute?: boolean // 当前样式
    cacheData?: boolean // 是否缓存数据
    ratioPlan?: number
    ControllerOptions?: ControllerOptionsType // 控制组件配置
    isDragging?: boolean // 是否拖拽
    isResizing?: boolean // 是否缩放
    zoom?: number // 缩放比例
}
interface Emits {
    (e: 'configChange', value: ConfigType): void
    (e: 'changeTableWidth', value: ConfigType): void
    (e: 'sendData', value: unknown[]): void
    (e: 'GetShowData', value: unknown[]): void
    (e: 'getSendCurTableKey', value: string): void
}

onErrorCaptured(err => {
    console.error('wc-vue-chart-config', err)
})
const emit = defineEmits<Emits>()
const prop = defineProps<Props>()
const configObj = ref<ConfigType | any>({})
const dashboardsStore = useDashboardsStore()
const ratioPlan = computed(() => prop.ratioPlan || 1)
// 默认宽高
const defaultRect = ref<{ width: number; height: number }>({
    width: 1000,
    height: 800
})

const rootboxElement = ref()
const dataViewDisplay = ref<boolean>(false)
const defaultGridStyleObj = ref<GridItemStyleType>({
    borderRadius: 3,
    borderColor: '#c3c3c3',
    borderWidth: 1,
    borderStyle: 'solid',
    titleColor: '',
    contentColor: '',
    disableScrollBars: false,
    backgroundColor: '',
    width: 0,
    height: 0,
    titleBarColor: ''
})
const panelEdit = ref<boolean>(eval(prop.edit || 'false'))
const currentOptions = ref<CurrentOptionsType>({
    ChartOptions: configObj.value?.ChartOptions as ChartOptionsType,
    TooltipOptions: configObj.value?.TooltipOptions as TooltipOptionsType,
    LegendOptions: configObj.value?.LegendOptions as LegendOptionsType,
    GraphStyles: configObj.value?.GraphStyles as GraphStylesType,
    ThemeOptions: configObj.value?.ThemeOptions as ThemeConfigType,
    DataSourceOptions: configObj.value?.DataSourceOptions as DataSourceOptionsType,
    IFrameOptions: configObj.value?.IFrameOptions as IFrameOptionsType,
    FloorPlanOptions: configObj.value?.FloorPlanOptions as FloorPlanOptionsType,
    BaseOptions: configObj.value?.BaseOptions as BaseOptionsType,
    DataOptions: configObj.value?.DataOptions as DataOptionsType,
    AxleOptions: configObj.value?.AxleOptions as AxleType,
    DataSourceConfig: configObj.value?.DataSourceConfig as DataSourceType,
    BIMPlanOptions: configObj.value?.BIMPlanOptions?.bimModelUrl
        ? (configObj.value?.BIMPlanOptions as BIMPlanOptionsType)
        : {
              bimModelUrl: '',
              defaultPerspConfig: null,
              perspectiveConfig: {
                  list: [],
                  group: []
              },
              eventListMap: {},
              statusListMap: {}
          },
    TabComponentOptions: configObj.value?.TabComponentOptions as TabComponentOptionsType,
    TimeComponentOptions: configObj.value?.TimeComponentOptions as TimeComponentOptionsType
})

const dataViewList = ref<any[]>([])
const headerObj = ref(JSON.parse(prop.header || '{}'))
const currentActiveStyle = ref<any | null>(prop.activeStyle || null)
const loading = ref<boolean>(false)

const dataChangeType = ref<'default' | 'moving' | 'scaling'>('default')
// 11-25日调整界面布局导致个别字段换位置。处理旧位置的数据
const oldDataFormat = () => {
    const hasOwnPropertySelf = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key)
    if (
        !hasOwnPropertySelf(configObj.value.TooltipOptions, 'dataZoomOpen') &&
        configObj.value.GraphStyles?.dataZoomOpen
    ) {
        configObj.value.TooltipOptions!.dataZoomOpen = configObj.value.GraphStyles?.dataZoomOpen
        delete configObj.value.GraphStyles?.dataZoomOpen
    }
    if (
        !hasOwnPropertySelf(configObj.value.TooltipOptions, 'xAxisZoom') &&
        configObj.value.GraphStyles?.xAxisZoom
    ) {
        configObj.value.TooltipOptions!.xAxisZoom = configObj.value.GraphStyles?.xAxisZoom
        delete configObj.value.GraphStyles?.xAxisZoom
    }
    if (
        !hasOwnPropertySelf(configObj.value.TooltipOptions, 'dataZoom') &&
        configObj.value.GraphStyles?.dataZoom
    ) {
        configObj.value.TooltipOptions!.dataZoom = configObj.value.GraphStyles?.dataZoom
        delete configObj.value.GraphStyles?.dataZoom
    }
    if (
        configObj.value.TooltipOptions!.markLineShow &&
        !configObj.value.DataOptions?.markLineShow
    ) {
        configObj.value.DataOptions!.markLineShow = true
        configObj.value.DataOptions!.markLine = configObj.value.TooltipOptions!.markLine
        delete configObj.value.TooltipOptions?.markLine
        delete configObj.value.TooltipOptions?.markLineShow
    }
    if (
        !hasOwnPropertySelf(configObj.value.DataOptions, 'yUnit') &&
        configObj.value.GraphStyles?.yUnit
    ) {
        configObj.value.DataOptions!.yUnit = configObj.value.GraphStyles?.yUnit
        delete configObj.value.GraphStyles?.yUnit
    }
}
const setCurrentOptions = async () => {
    currentOptions.value = {
        ChartOptions: configObj.value?.ChartOptions as ChartOptionsType,
        TooltipOptions: configObj.value?.TooltipOptions as TooltipOptionsType,
        LegendOptions: configObj.value?.LegendOptions as LegendOptionsType,
        GraphStyles: configObj.value?.GraphStyles as GraphStylesType,
        ThemeOptions: configObj.value?.ThemeOptions as ThemeConfigType,
        DataSourceOptions: configObj.value?.DataSourceOptions as DataSourceOptionsType,
        IFrameOptions: configObj.value?.IFrameOptions as IFrameOptionsType,
        FloorPlanOptions: configObj.value?.FloorPlanOptions as FloorPlanOptionsType,
        BaseOptions: configObj.value?.BaseOptions as BaseOptionsType,
        DataOptions: configObj.value?.DataOptions as DataOptionsType,
        AxleOptions: configObj.value?.AxleOptions as AxleType,
        DataSourceConfig: configObj.value?.DataSourceConfig as DataSourceType,
        BIMPlanOptions: configObj.value?.BIMPlanOptions?.bimModelUrl
            ? (configObj.value?.BIMPlanOptions as BIMPlanOptionsType)
            : {
                  bimModelUrl: '',
                  defaultPerspConfig: null,
                  perspectiveConfig: {
                      list: [],
                      group: []
                  },
                  eventListMap: new Map(),
                  statusListMap: new Map()
              },
        TabComponentOptions: configObj.value?.TabComponentOptions as TabComponentOptionsType,
        TimeComponentOptions: configObj.value?.TimeComponentOptions as TimeComponentOptionsType
    }
    if (configObj.value?.BIMPlanDataOssUrl) {
        const option = await fetchAndDecompressGzipJson(configObj.value.BIMPlanDataOssUrl)
        currentOptions.value.BIMPlanOptions = option as BIMPlanOptionsType
    } else if (configObj.value.BIMPlanOptions?.bimModelUrl) {
        currentOptions.value.BIMPlanOptions = configObj.value.BIMPlanOptions as BIMPlanOptionsType
    }
    oldDataFormat()
}
// 获取值的map
const valueMap = computed(() => {
    return prop.valueMap || {}
})
// 获取面板的时间配置
const panelTimeConfig = computed(() => {
    if (!configObj.value?.id || !dashboardsStore.timeConfigList?.length) return null
    const list = cloneDeep(dashboardsStore?.timeConfigList || [])
    list.sort((a, b) => a.last_update_time - b.last_update_time)
    const resultMap = {}
    // 获取所有时间配置
    for (const item of list) {
        // 将所有面板的时间配置整理成一个map
        for (const panel of item?.relatedPanel || []) {
            resultMap[panel.id] = {
                id: panel.id,
                dateRange: item.dateRange,
                isDefault: panel.isDefault || false
            }
        }
    }
    // 变成字符串，防止watch多次触发
    if (resultMap[configObj.value.id]) {
        return JSON.stringify(resultMap[configObj.value.id])
    }
    return null
})
watch(
    () => panelTimeConfig.value,
    async () => {
        if (!panelTimeConfig.value) return
        /**
         * @param {Object} config 时间配置
         * @param {string} config.id 面板id
         * @param {boolean} config.isDefault 是否默认使用这个时间组件的时间，若为true，则使用这个时间组件的时间，若为false，则使用全局的时间
         * @param {string[]} config.dateRange 时间范围
         */
        resetCache()
        // 清空数据
        dataViewList.value = []
        await queryDataView()
    },
    { deep: true }
)

watch(
    () => prop.config,
    () => {
        configObj.value = cloneDeep(prop.config || {})
        if (
            [ChartType.Bar, ChartType.Timeseries].includes(configObj.value.type as ChartType) &&
            configObj.value!.DataSourceOptions!.dataSoureUid === 'inside'
        ) {
            dataViewList.value = []
        }
        initConfigTypeData(configObj.value)
        setCurrentOptions()
        getLayoutDefaultGridItemStyle()
    },
    { deep: true }
)
watch(
    () => prop.currentStyle,
    newValue => {
        defaultRect.value = newValue || { width: 1000, height: 800 }
    }
)
watch(
    () => prop.defaultgridstyle,
    () => {
        defaultGridStyleObj.value = prop.defaultgridstyle || null
    }
)
watch(
    () => prop.timeConfig,
    (newVal, oldVal) => {
        resetCache()
        //  timeRefresh （自动刷新数据时间）
        queryDataView(oldVal?.timeRefresh === newVal?.timeRefresh)
    },
    {
        deep: true
    }
)

watch(
    () => defaultGridStyleObj.value,
    () => {
        getLayoutDefaultGridItemStyle()
    }
)
watch(
    () => prop.edit,
    () => {
        panelEdit.value = eval(prop.edit || 'false')
    }
)
watch(
    () => prop.header,
    newHeader => {
        headerObj.value = JSON.parse(newHeader || '{}')
    },
    { immediate: true } // 初始化时也执行一次
)
watch(
    () => prop.activeStyle,
    () => {
        const oldTitleStyleVisible = currentActiveStyle.value?.titleStyleVisible
        currentActiveStyle.value = prop.activeStyle || null
        // 标题位置发生变化才需要通知变化视图大小
        if (oldTitleStyleVisible !== currentActiveStyle.value?.titleStyleVisible) {
            window.dispatchEvent(
                new CustomEvent(GridItemReizeName, {
                    detail: null
                })
            )
        }
    }
)
const visibleHeader = () => {
    if (!currentActiveStyle.value) return true
    return currentActiveStyle.value.titleStyleVisible
}
const onWcSearchCommon = e => {
    console.log(e)
}
// 默认GridItemStyles
const getLayoutDefaultGridItemStyle = () => {
    const style: string[] = ['.box > .header {']
    if (defaultGridStyleObj.value.titleColor) {
        style.push(`border-bottom: 1px solid ${defaultGridStyleObj.value.titleColor};`)
        style.push(`background-color: ${defaultGridStyleObj.value.titleColor};`)
    }
    style.push('}')
    const root = document.querySelector('#wcConfig') as Element
    if (!root) {
        return
    }
    let styleEl = root.querySelector('#getLayoutDefaultGridItemStyle')
    if (!styleEl) {
        styleEl = document.createElement('style')
        styleEl.id = 'getLayoutDefaultGridItemStyle'
        root.appendChild(styleEl)
    }

    styleEl.textContent = `${style.join('')}`
}
const onAttributeConfigChange = (attr: ConfigAttributeType, ev: any) => {
    const options: any = ev
    if (!options) return
    configObj.value[attr] = options
    if (attr === 'TableOptions') {
        emit('changeTableWidth', configObj.value)
    }
    emit('configChange', configObj.value)
}
const onChartOptionsChange = (ev: any) => {
    configObj.value['ChartOptions'] = ev.ChartOptions
    emit('configChange', configObj.value)
}
// 获取Influx Data
const queryInfluxData = async (sql: string): Promise<any[]> => {
    const data: any = await queryInflux(sql, headerObj.value)
    return data
}
const myEchart = ref()
const myFloorPlan = ref()
const tabComponentRef = ref()
const timeComponentRef = ref()
const myTable = ref()
const myBimPlan = ref()
// 使用内联 worker 代替外部文件，避免打包问题
const createWorker = () => {
    const workerCode = `onmessage = function() { postMessage(''); }`
    const blob = new Blob([workerCode], { type: 'application/javascript' })
    return new Worker(URL.createObjectURL(blob))
}
import { ElLoading } from 'element-plus'
import ClockPanel from './components/clock-panel.vue'

const refMap = {
    tab_component: tabComponentRef,
    time_component: timeComponentRef,
    floor_plan: myFloorPlan
}

const STARTTIMEFLAG = 'v.timeRangeStart'
const ENDTIMEFLAG = 'v.timeRangeStop'
const judgeIsTime = (str: string) => {
    return str.includes(STARTTIMEFLAG) || str.includes(ENDTIMEFLAG)
}
const paramsPage = ref<{
    page: string
    total: number
}>({
    page: '1',
    total: 0
})

const isRquest = ref(false)
const changePage = page => {
    paramsPage.value.page = page
    resetCache()
    queryDataView()
}

const sqlDataList = ref<unknown[]>([])
let isFirst = true
// 请求标记id
let RequestFlag = ''
// 查询数据
const queryDataView = debounce(async (isChangeTime = false) => {
    isRquest.value = true
    const { DataSourceOptions } = configObj.value
    let cacheFlag = false
    const cacheRequestFlag = uuidV4()
    RequestFlag = cacheRequestFlag
    //  mqtt的方式
    if (configObj.value.type === ChartType.imgTextComponent) {
        queryMQTT()
        return
    }
    let queryObj
    // 在需要缓存的页面 ，有缓存数据先用缓存的
    if (prop.cacheData && store.cacheChartObj[configObj.value.id]) {
        const { list, sqlList } = useCache()
        queryObj = {
            queryData: list,
            showData: list
        }
        sqlDataList.value = sqlList
        cacheFlag = true
    } else if (DataSourceOptions?.dataSoureUid === 'externalData') {
        queryObj = await queryExternalData(DataSourceOptions)
    } else if (DataSourceOptions?.dataSoureUid === 'structuredDataSource') {
        queryObj = await queryStructuredData(DataSourceOptions)
    } else if (
        DataSourceOptions?.dataSoureUid === 'carbonEmission' ||
        DataSourceOptions?.dataSoureUid === 'unstructuredDataSource'
    ) {
        queryObj = await queryCarbonEmissionData(DataSourceOptions)
    } else if (DataSourceOptions?.dataSoureUid === 'inside') {
        queryObj = await queryInside(DataSourceOptions)
    } else {
        queryObj = await queryInfluxDb({ isChangeTime, DataSourceOptions })
    }
    // 避免最后一次请求速度快，上一次请求慢，赋值错误
    if (RequestFlag === cacheRequestFlag) {
        emit('sendData', queryObj.queryData)
        emit('GetShowData', queryObj?.showData ?? [])
        dataViewList.value = queryObj?.showData ?? []
        // 是否缓存数据
        if (prop.cacheData && !cacheFlag) resetCache(dataViewList.value, sqlDataList.value)
        isRquest.value = false
    }
    isFirst = false
})
const onQueryInspector = async e => {
    soure = e?.detail?.source || ''
    // 新增在编辑页面点击查询时清空数据，出现加载中标记
    if (e?.detail?.isClear) {
        dataViewList.value = []
        emit('sendData', [])
        emit('GetShowData', dataViewList.value)
    }
    // 编辑页面运行查询 只针对某个图表请求
    if (configObj.value.id === e.detail.id || !e.detail?.id) {
        resetCache()
        await queryDataView()
    }
}
const setSerieName = serieNames => {
    configObj.value!.ChartOptions.serieNames = serieNames
    emit('configChange', configObj.value)
}
const setChartValueMap = chartValueMap => {
    configObj.value!.ChartOptions.chartValueMap = chartValueMap
    emit('configChange', configObj.value)
}

onMounted(async () => {
    configObj.value = cloneDeep(prop.config || {})
    initConfigTypeData(configObj.value)
    setCurrentOptions()
    headerObj.value = JSON.parse(prop.header || '{}')
    currentActiveStyle.value = prop.activeStyle || null
    window.addEventListener('wc-search-common', onWcSearchCommon)
    getLayoutDefaultGridItemStyle()
    panelEdit.value = eval(prop.edit || 'false')
    await queryDataView()
    window.removeEventListener('queryInspector', onQueryInspector)
    window.addEventListener('queryInspector', onQueryInspector)
    dataViewDisplay.value = true
})

onUnmounted(() => {
    window.removeEventListener('wc-search-common', onWcSearchCommon)
    window.removeEventListener('queryInspector', onQueryInspector)
})
const isEmptyType = [
    ChartType.Bar,
    ChartType.Timeseries,
    ChartType.Gauge,
    ChartType.Pie,
    ChartType.statusCustom,
    ChartType.customChart,
    ChartType.TablePanel
]
const hasData = () => {
    return Array.isArray(dataViewList.value) ? dataViewList.value.length : Object.keys(dataViewList)
}
const getSendCurTableKey = key => {
    emit('getSendCurTableKey', key)
}
const store = useCacheStore()
const resetCache = (list = null, sqlList = null) => {
    store.cacheChartObj[configObj.value.id] = list
    store.cacheChartObj[`${configObj.value.id}-sqlDataList`] = sqlList
}
const useCache = () => {
    return {
        list: store.cacheChartObj[configObj.value.id],
        sqlList: store.cacheChartObj[`${configObj.value.id}-sqlDataList`]
    }
}
async function queryExternalData(sourceConfig) {
    const bodyParams = {
        queryConfig: sourceConfig.ExternalDataQueryList.map(ele => ({
            name: ele.name,
            queryParams: ele.condition ? formatQuery(ele.condition) : '',
            dataConfig: [
                {
                    uuid: ele.dataSetList?.[0]?.uuid,
                    keyList: ele.keysList
                }
            ]
        }))
    }
    if (sourceConfig.ExternalDataQueryList.every(ele => !ele.dataSetList.length)) {
        return {
            queryData: [],
            showData: []
        }
    }
    const encoder = sourceConfig.ExternalDataQueryList?.[0]?.encode
    try {
        let data = await apiInstance.bp.listExternalDataSourceDataV2(bodyParams, {
            customOptions: {
                loading: false
            }
        })
        const queryData = cloneDeep(data)
        data = judgeDataString(data)
        return {
            queryData,
            showData: encoderData($t, encoder, data)
        }
    } catch (_) {
        console.log(_)
    }
}
async function queryStructuredData({ structuredDataQueryList }) {
    const encoder = structuredDataQueryList?.[0]?.encode
    try {
        let data = await apiInstance.bp.queryStructuredDataV2({
            queryConfig: structuredDataQueryList.map(ele => ({
                name: ele.name,
                query: formatQuery(ele.query)
            }))
        })
        const queryData = cloneDeep(data)
        data = judgeDataString(data)
        return {
            queryData,
            showData: encoderData($t, encoder, data)
        }
    } catch (_) {
        console.log(_)
    }
}
async function queryCarbonEmissionData({
    carbonEmissionQueryList,
    unstructuredDataQueryList,
    dataSoureUid
}) {
    const queryList = {
        unstructuredDataSource: unstructuredDataQueryList,
        carbonEmission: carbonEmissionQueryList
    }[dataSoureUid]
    const key = {
        unstructuredDataSource: 'key',
        carbonEmission: 'uuid'
    }[dataSoureUid]
    const bodyParams = {
        queryConfig: queryList.map(ele => ({
            name: ele.name,
            queryParams: ele.condition ? formatQuery(ele.condition) : '',
            dataConfig: [
                {
                    uuid: ele.dataSetList[0].parentObj.uuid,
                    keyConfig: [
                        {
                            key: ele.dataSetList[0][key],
                            fieldList: ele.keysList
                        }
                    ]
                }
            ]
        }))
    }
    const encoder = queryList?.[0]?.encode
    try {
        let data = await apiInstance.bp[
            dataSoureUid === 'unstructuredDataSource'
                ? 'queryUnstructuredDataV2'
                : 'queryCustomTableDataV2'
        ](bodyParams, {
            customOptions: {
                loading: false
            }
        })
        const queryData = cloneDeep(data)
        data = judgeDataString(data)
        let enData = encoderData($t, encoder, data) ?? []
        // 碳排放需要处理
        if (dataSoureUid === 'carbonEmission') {
            enData = enData.map(ele => {
                // 手动将Unit拼进去
                Object.keys(ele).forEach(key => {
                    if (ele[`${key}/Unit`]) {
                        ele[key] = `${ele[key]} ${ele[`${key}/Unit`]}`
                    }
                })
                return ele
            })
        }
        return {
            queryData,
            showData: enData
        }
    } catch (_) {
        console.log(_)
    }
}
let mqttDataObj = {}
// MQTT请求数据
function queryMQTT() {
    const { DataSourceOptions } = configObj.value
    const soureKey = DataSourceOptions.dataSoureUid ?? 'influxdb'
    const key = {
        unstructuredDataSource: 'unstructuredDataQueryList', // 非结构化
        structuredDataSource: 'structuredDataQueryList', // 结构化
        carbonEmission: 'carbonEmissionQueryList', // 碳排放
        externalData: 'ExternalDataQueryList', // 外部数据源
        influxdb: 'queryConfigList' // 设备数据（influxdb）
    }[soureKey]
    let mqttList = []
    const encoder = DataSourceOptions?.mqttEncoder ?? ''
    const list = cloneDeep(DataSourceOptions[key])
    if (soureKey === 'influxdb' && list.length) {
        const deciveObj = list[0]
        mqttList = deciveObj?.deviceList?.map(ele => ({
            mqttId: ele.platform === 'Lora' ? ele.deviceCustomId : ele.deviceId,
            uuid: ele.deviceId,
            keys: ele?.deviceProfile?.filter(ele =>
                deciveObj?.form?.instructionList.includes(ele.key)
            )
        }))
    } else if (soureKey === 'externalData' || soureKey === 'structuredDataSource') {
        list.forEach(element => {
            mqttList.push(
                ...element.dataSetList.map(ele => ({
                    mqttId: ele.uuid,
                    uuid: ele.uuid,
                    keys: ele.choosedKeys ?? []
                }))
            )
        })
    } else if (soureKey === 'carbonEmission' || soureKey === 'unstructuredDataSource') {
        list.forEach(element => {
            mqttList.push(
                ...element.dataSetList.map(ele => ({
                    mqttId: ele.parentObj.uuid,
                    uuid: soureKey === 'unstructuredDataSource' ? ele.key : ele.uuid,
                    keys: ele.choosedKeys ?? []
                }))
            )
        })
    }
    const baseId = configObj.value.id
    mqttDataObj = {}
    mqttList?.forEach(async ele => {
        const callBackId = `${baseId} ${ele.mqttId}`
        await unsubscribeAllByObjectId(callBackId)
        subscribeMqtt(
            ele.mqttId,
            callBackId,
            item => {
                const data = {
                    ...(item?.oldData ?? {}),
                    ...(item?.newData ?? {})
                }
                if (soureKey === 'carbonEmission' || soureKey === 'unstructuredDataSource') {
                    // 碳排放，非结构化数据
                    mqttDataObj[ele.uuid] = data?.[ele.uuid] ?? {}
                } else if (soureKey === 'structuredDataSource') {
                    // 结构化数据
                    const keyObj = {}
                    ele.keys.forEach(element => {
                        keyObj[element] = data[element].value
                    })
                    mqttDataObj[ele.uuid] = keyObj
                } else if (soureKey === 'externalData') {
                    // 外部数据源
                    mqttDataObj[ele.uuid] = data?._default ?? {}
                } else if (soureKey === 'influxdb') {
                    mqttDataObj[ele.uuid] = item?.status ?? {}
                }
                formatMQTTData(encoder)
            },
            soureKey !== 'influxdb'
        )
    })
}
// 格式化mqtt的数据
const formatMQTTData = debounce(encoder => {
    const baseData = []
    Object.keys(mqttDataObj).forEach(ele => {
        // 暂时没有数组形式的
        if (Array.isArray(mqttDataObj[ele])) {
            baseData.push(
                ...mqttDataObj[ele].map(mapEle => ({
                    ...mapEle,
                    [MQTT_Key]: ele
                }))
            )
        } else {
            baseData.push({
                ...mqttDataObj[ele],
                [MQTT_Key]: ele
            })
        }
    })
    const resultData = encoder ? encoderData($t, encoder, baseData) : (baseData ?? [])
    emit('sendData', baseData)
    emit('GetShowData', resultData ?? [])
    dataViewList.value = resultData ?? []
}, 500)
async function queryInside(sourceConfig) {
    let data: any = ''
    try {
        switch (sourceConfig.insideSource) {
            case 'alarmList':
                data = await getListTaskAlert(headerObj.value, prop.dashboardId, {
                    zoneNodeId: [...sourceConfig.insideObj.positionsSel].pop(),
                    processStatus: sourceConfig.insideObj.statusSel,
                    period: sourceConfig.insideObj.cycleSel,
                    isCascaded: sourceConfig.insideObj.isCascaded || false,
                    pageSize: `${configObj.value.TableOptions?.pageSize}`,
                    ...paramsPage.value
                })
                paramsPage.value.total = data.totalCount
                data = data.list.map(ele => ({
                    path: ele.path,
                    taskId: ele._source.taskId,
                    taskName: ele._source.taskName,
                    expression: ele._source.workSetting.expression || '--',
                    tags: ele._source.workSetting.tags.map(ele => ele.name).join(',') || '--',
                    tagsColor: ele._source.workSetting.tags?.[0]?.color || '',
                    executionState: $t(
                        {
                            completed: 'executed',
                            delay_added: 'delayPendingExecution',
                            delay_reset: 'delayHasBeenRemade',
                            delay_removed: 'delayCancelled',
                            delay_expression_check_failed: 'delayExecutionFailed:'
                        }[ele._source.workSetting.status]
                    ),
                    processStatus: $t(ele._source.processStatus),
                    triggerType: $t(ele._source.triggerType)
                }))
                break
            case 'equipment':
                data = await getDeviceStatistics(headerObj.value, {
                    zoneNodeId: [...sourceConfig.insideObj.positionsSel].pop(),
                    isCascaded: sourceConfig.insideObj.isCascaded || false
                })
                // dataViewList.value = data
                break
            case 'alarm':
                data = await getListTaskAlert(headerObj.value, prop.dashboardId, {
                    zoneNodeId: [...sourceConfig.insideObj.positionsSel].pop(),
                    isCascaded: sourceConfig.insideObj.isCascaded || false,
                    period: sourceConfig.insideObj.cycleSel
                })
                // dataViewList.value = data
                break
        }
    } catch (err) {
        console.log(err)
        switch (sourceConfig.insideSource) {
            case 'alarmList':
                data = []
                break
            case 'equipment':
            case 'alarm':
                data = {}
                break
        }
    }
    return {
        queryData: data,
        showData: data
    }
}
let soure = ''
async function queryInfluxDb({ isChangeTime, DataSourceOptions }) {
    // 当全局时间改变的时候，只能对带有使用全局时间标识的图表进行重置
    if (isChangeTime && !DataSourceOptions?.queryConfigList?.some(ele => judgeIsTime(ele.rawSql))) {
        return {
            queryData: dataViewList.value,
            showData: dataViewList.value
        }
    }
    let resultAll: unknown[] = []
    sqlDataList.value = []
    for (const conf of DataSourceOptions?.queryConfigList || []) {
        if (conf.rawSql) {
            let sql = conf.rawSql
            loading.value = soure !== 'refresh-query'
            const createEmpty = conf?.form?.createEmpty
            sql = formatQuery(sql)
            let result = []
            try {
                result = await queryInfluxData(sql)
            } catch (_) {}
            loading.value = false
            let resultData = conf.encoder ? encoderData($t, conf.encoder, result) : result || []
            // 当创建空表格的时候。将null处理成0
            if (createEmpty) {
                resultData = formatCreateEmptyData(resultData)
            }
            sqlDataList.value.push(result || [])
            resultAll = [...resultAll, ...(resultData as any[])]
        }
    }
    soure = ''
    return {
        queryData: sqlDataList.value,
        showData: resultAll
    }
}

const workerComon = callback => {
    const loading = ElLoading.service({
        lock: true,
        text: $t('exportingInProgress'),
        background: 'rgba(255, 255, 255, 0.5)'
    })
    const myWorker = createWorker()
    // 创建worker
    myWorker.postMessage('') // 发送数据到worker
    myWorker.onmessage = () => {
        callback && callback()
        // 通过settimeout生成一个新的宏任务，这样就可以在执行完下载任务才会调用
        setTimeout(() => {
            loading.close()
            myWorker.terminate()
        }, 0)
    }
}
const formatQuery = (query, conf?) => {
    let sql = query
    if (judgeIsTime(sql)) {
        sql = conf && conf.mode === 'form' ? replateCreateEmpty(sql) : sql
        const globalTime = prop.globalTime || ''
        const timeConfigObj: TimeConfigType =
            prop.timeConfig === null || !prop.timeConfig
                ? {
                      lastTime: globalTime || '5',
                      useTimeInterval: Array.isArray(globalTime),
                      timeInterval: globalTime,
                      timeZone: '',
                      timeRefresh: 10
                  }
                : prop.timeConfig

        let start = moment().subtract(timeConfigObj.lastTime, 'minute').toISOString()
        let stop = moment().toISOString()
        if (timeConfigObj.useTimeInterval && timeConfigObj.timeInterval.length) {
            start = timeConfigObj.timeInterval[0]
            stop = timeConfigObj.timeInterval[1]
        }
        if (panelTimeConfig.value) {
            const config = JSON.parse(panelTimeConfig.value)
            // 是否为默认值,不为默认值时第二次可执行
            if (((isFirst && config.isDefault) || !isFirst) && config.dateRange?.length) {
                start = moment(config.dateRange?.[0] ?? start).toISOString()
                stop = moment(config.dateRange?.[1] ?? stop).toISOString()
            }
        }
        sql = sql.replaceAll(STARTTIMEFLAG, start)
        sql = sql.replaceAll(ENDTIMEFLAG, stop)
    }
    return sql
}
const judgeDataString = sendData => {
    let newData = sendData
    if (typeof newData === 'string' || !newData) {
        try {
            newData = JSON.parse(newData)
        } catch (_) {
            newData = {}
        }
    }
    return newData
}
defineExpose({
    downloadEchart: () => {
        workerComon(() => {
            myEchart.value && myEchart.value.downloadEchart()
        })
    },
    downloadExcel: () => {
        workerComon(() => {
            myEchart.value && myEchart.value.downloadExcel()
            myTable.value && myTable.value.downloadExcel()
        })
    },
    getPanelId: () => {
        return configObj.value.id
    },
    validate: () => {
        const elRef = refMap[configObj.value.type]
        if (elRef && elRef.value?.validate) {
            return elRef.value?.validate()
        }
        return true
    },
    onSave: () => {
        const elRef = refMap[configObj.value.type]
        if (elRef && elRef.value?.onSave) {
            return elRef.value?.onSave()
        }
        return true
    },
    onBimSave: () => {
        return myBimPlan.value?.onSave()
    }
})
</script>

<template>
    <div
        class="box relative"
        id="wcConfig"
        ref="rootboxElement"
        :class="visibleHeader() ? 'show-header' : ''"
        v-bind="$attrs"
    >
        <div
            class="box-body"
            v-if="dataViewDisplay && (!isEmptyType.includes(configObj?.type) || hasData())"
        >
            <wc-chart-text
                v-if="configObj?.type === ChartType.TextPanel"
                :TextOptions="configObj.TextOptions"
                :edit="panelEdit"
                :defaultRect="prop.currentStyle || { width: 1000, height: 800 }"
                class="content"
            >
            </wc-chart-text>

            <wc-chart-table
                v-else-if="configObj?.type === ChartType.TablePanel"
                ref="myTable"
                :TableOptions="configObj.TableOptions"
                :baseInfo="configObj.baseInfo"
                :dataViewList="dataViewList"
                :sqlDataList="sqlDataList"
                :options="currentOptions"
                :isRquest="isRquest"
                :isEditAttribute="isEditAttribute"
                :DataSourceOptions="configObj.DataSourceOptions"
                @configChange="ev => onAttributeConfigChange('TableOptions', ev)"
                class="content"
                :total="paramsPage.total"
                :edit="panelEdit"
                @changePage="changePage"
                @setSerieName="setSerieName"
                @setChartValueMap="setChartValueMap"
            >
            </wc-chart-table>
            <wc-chart-canvas
                v-else-if="configObj?.type === ChartType.canvasPanel"
                class="content"
                :CanvasOptions="configObj.CanvasOptions"
                :edit="panelEdit"
                :header="headerObj"
                :dataViewList="dataViewList"
                :defaultRect="prop.currentStyle || { width: 1000, height: 800 }"
                @configChange="ev => onAttributeConfigChange('CanvasOptions', ev)"
            >
            </wc-chart-canvas>
            <wc-chart-controller
                v-else-if="configObj?.type === 'controller'"
                class="content"
                :dashboardId="prop.dashboardId"
                :ControllerOptions="prop.ControllerOptions"
                :edit="panelEdit"
                :header="headerObj"
                :dataChangeType="dataChangeType"
                @configChange="ev => onAttributeConfigChange('ControllerOptions', ev)"
                @dataChange="ev => (dataChangeType = ev)"
                :valueMap="valueMap"
                :defaultRect="prop.currentStyle || { width: 1000, height: 800 }"
                :ratioPlan="ratioPlan"
            ></wc-chart-controller>
            <div v-else-if="configObj?.type === 'none'" class="nonecontent">
                <slot></slot>
            </div>
            <wc-chart-status
                v-else-if="configObj?.type === ChartType.statusCustom"
                :options="currentOptions"
                :dataViewList="dataViewList"
                :DataSourceConfig="configObj.DataSourceConfig"
                :edit="panelEdit"
                @chartoptionschange="ev => onChartOptionsChange(ev)"
            />
            <wc-chart-iframe
                v-else-if="configObj?.type === 'iframe'"
                :options="currentOptions.IFrameOptions"
            />
            <wc-chart-floor-plan
                v-else-if="configObj?.type === 'floor_plan'"
                :edit="panelEdit"
                ref="myFloorPlan"
                :grid="configObj.grid"
                @configChange="ev => onAttributeConfigChange('FloorPlanOptions', ev)"
                :options="currentOptions.FloorPlanOptions"
                :panelId="configObj.id"
            />
            <wc-chart-bim-plan
                v-else-if="configObj?.type === 'bim_plan'"
                :edit="panelEdit"
                ref="myBimPlan"
                :key="configObj.id"
                :grid="configObj.grid"
                :options="currentOptions.BIMPlanOptions"
                :panelId="configObj.id"
                :dashboardId="prop.dashboardId"
            />
            <chart-customize
                v-else-if="configObj?.type === ChartType.customChart"
                :GraphStyles="currentOptions.GraphStyles"
                :DataSourceOptions="configObj.DataSourceOptions"
                :ChartOptions="configObj.ChartOptions"
                :dataViewList="dataViewList"
                :DataSourceConfig="configObj.DataSourceConfig"
                :edit="panelEdit"
                @chartoptionschange="ev => onChartOptionsChange(ev)"
            />
            <wc-table-customize
                v-else-if="configObj?.type === ChartType.tableCustomize"
                :header="headerObj"
                :edit="panelEdit"
                :customTableConfig="configObj.customTableConfig"
                :serieNamesConfig="configObj?.ChartOptions?.serieNames"
                :chartValueMap="configObj?.ChartOptions?.chartValueMap"
                :TableOptions="configObj.TableOptions"
                @setSerieName="setSerieName"
                @selectCurTableKey="getSendCurTableKey"
                @setChartValueMap="setChartValueMap"
                @configChange="ev => onAttributeConfigChange('customTableConfig', ev)"
            />
            <wc-chart-tab-component
                v-else-if="configObj?.type === ChartType.tabComponent"
                ref="tabComponentRef"
                :edit="panelEdit"
                :panelId="configObj.id"
                :options="currentOptions.TabComponentOptions"
                :isDragging="isDragging"
                :isResizing="isResizing"
                :zoom="zoom"
                @configChange="ev => onAttributeConfigChange('TabComponentOptions', ev)"
            />
            <wc-chart-time-component
                v-else-if="configObj?.type === ChartType.timeComponent"
                ref="timeComponentRef"
                :edit="panelEdit"
                :panelId="configObj.id"
                :options="currentOptions.TimeComponentOptions"
                :zoom="zoom"
                @configChange="ev => onAttributeConfigChange('TimeComponentOptions', ev)"
            />
            <wc-img-text-status
                v-else-if="configObj?.type === ChartType.imgTextComponent"
                :edit="panelEdit"
                :dataViewList="dataViewList"
                :panelId="configObj.id"
                :mqttEncoder="configObj.DataSourceOptions?.mqttEncoder"
                :defaultRect="prop.currentStyle || { width: 1000, height: 800 }"
                :ImgTextOptions="configObj.ImgTextOptions"
                :clickEventList="configObj.clickEventList"
            />

            <ClockPanel
                v-else-if="configObj?.type === ChartType.clockComponent"
                :clockConfig="configObj.ClockOptions"
                :edit="panelEdit"
                :defaultRect="prop.currentStyle || { width: 1000, height: 800 }"
            />

            <template v-else>
                <wc-chart-echart
                    v-if="currentOptions.ChartOptions"
                    ref="myEchart"
                    class="content"
                    :edit="panelEdit"
                    :type="configObj.type || 'none'"
                    :options="currentOptions"
                    :DataSourceOptions="configObj.DataSourceOptions"
                    :DataSourceConfig="configObj.DataSourceConfig"
                    :dataViewList="dataViewList"
                    @chartoptionschange="ev => onChartOptionsChange(ev)"
                />
            </template>
        </div>
        <div
            class="absolute top-0 left-0 w-[100%] h-[100%] flex flex-col justify-center items-center bg-transparent"
            v-else
        >
            <img
                v-if="isRquest"
                src="./components/icons/loading.gif"
                style="max-width: 20%; max-height: 20%; margin-bottom: 16px"
            />
            <img
                v-else
                class="w50% h50% max-w-200px max-h-200px"
                src="../../dashboards-components/DeviceData/components/chart/icon/nodata.svg"
                alt=""
            />
            <span class="text-[#1B1D1F] font-size-14px">{{
                isRquest ? $t('loading') : $t('noData')
            }}</span>
        </div>
    </div>
</template>
<style></style>
