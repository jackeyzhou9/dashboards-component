import {
    DescItem,
    PointItem
} from './types/external/FloorPlanTypes'
import {
    FormStateType,
    InfluxEditMode
} from './types/external/QueryFormTypes'
import { LayoutItem } from './grid-layout/helpers/types'
import {
    PanelConfigType,
    GlobalConfigType,
    PanelBaseInfoType,
    BaseInfoType,
    SizeInfoType
} from './wc-vue-grid-style-sider/index'

export type {
    PanelConfigType,
    GlobalConfigType,
    PanelBaseInfoType,
    BaseInfoType,
    SizeInfoType
}
export type ActiveGridItemStyleType = PanelConfigType & {
    isFloat?: boolean
    active?: boolean
}
import { PerspectiveDataType } from './types/external/BIMModelTypes'
import { TabComponentOptionsType } from './types/external/TabComponentTypes'
import { TimeComponentOptionsType } from './types/external/TimeComponentTypes'
import { Img_Text_Config_Type } from './wc-vue-chart-attribute/components/imgTextOptions/imgTextConfig.vue'
import { BgType } from './wc-vue-chart-attribute/components/imgTextOptions/backgroundComp.vue'
import { PanelClickEventItemType } from './types/external/PanelEventTypes'

export const max_width = 1000 // 最大宽度
export const max_height = 1000 // 最大高度

export const GridItemReizeName = 'gridItemResize' // Grid 拖拽大小事件名称

// 字体集合
export const FontFamilyOptions = [
    'serif',
    'cursive',
    'emoji',
    'fangsong',
    'fantasy',
    'math',
    'monospace',
    'system-ui'
]
// DataView
export interface DataViewType {
    group: string
    columns: string[]
    values: number[]
}
// TreeView
export interface TreeDataViewType {
    [key: string]: { list: any[] }
}

// 全局配置
export type GridItemStyleType = GlobalConfigType
/** Chart 类型 */
export type ModelType =
    | 'timeseries_panel'
    | 'bar_chart'
    | 'gauge'
    | 'pie_chart'
    | 'table_panel'
    | 'text_panel'
    | 'form_panel'
    | 'canvas'
    | 'controller'
    | 'map_panel'
    | 'status_custom'
    | 'iframe'
    | 'floor_plan'
    | 'custom_chart'
    | 'table_customize'
    | 'tab_component'
    | 'time_component'
    | 'img_text_component'
    | 'clock_component'
    | 'none'
    | 'bim_plan'
// 默认的_model_type
export const default_model_type = 'timeseries_panel'

// Input 类型
export type InputType = 'input' | 'select' | 'checkbox'
// 属性选项
export const PropertyTypeValueOptions: OptionType[] = [
    { value: 'display-name', label: '别名' },
    { value: 'display-unit', label: '单位' },
    { value: 'bind-function', label: '方法' },
    { value: 'style-color', label: '颜色' },
    { value: 'value-range', label: '范围' }
]
// 属性类型值
export type PropertyTypeValue =
    | 'display-name'
    | 'display-unit'
    | 'bind-function'
    | 'style-color'
    | 'value-range'
// 属性类型
export interface PropertyType {
    type: PropertyTypeValue
    displayName?: string
    color?: string
    unit?: string
    bindFunction?: FunctionType
    valueRange?: ValueRangeType
}
// Override类型
export interface OverrideType {
    id: string
    serieName: string
    fieldType: 'fields-name' | 'fields-type'
    properties: PropertyType[]
    hide?: boolean
}
export interface ValueRangeType {
    min: number
    max: number
}
// Chart值的映射
export interface ChartValueMapType {
    [serieName: string]: {
        displayName?: string
        bindFunction?: FunctionType
        hide?: boolean
        yOpen?: boolean
        color?: string
        unit?: string
        yUnit?: string
        valueRange?: ValueRangeType
        isInside?: boolean
        timeFormat?: string
        picture?: string
        isRoundOff?: boolean
        chartType?: ChartType.Timeseries | ChartType.Bar
        tableWidth: number
        tableAaption: boolean
        internationalDataFormat?: boolean
        yMax?: number
        yMin?: number
    } & MarkLineType &
        DataZoomType &
        GaugeBaseType &
        StatusCustomType &
        AlertSetType
}
// Chart选择的配置
export interface ChartOptionsType {
    serieNames: string[]
    chartValueMap: ChartValueMapType
    Overrides: OverrideType[]
}
/** Panel的配置 */
export interface PanelOptionsType {
    description?: string
    hidden?: boolean
    title?: string
}
/** 平面地图的配置 */
export interface FloorPlanOptionsType {
    mapUrl: string // 地图
    descList: DescItem[] // 图例列表
    pointList: PointItem[] // 点列表
    isShowZoom?: boolean // 是否显示缩放按钮
    isShowSearch?: boolean // 是否显示搜索按钮
    isShowLabel?: boolean // 是否显示标签
    isShowLabelImmediately?: boolean // 是否立即展示标签
    defaultSelectPoint?: string // 默认选中的点
    isCanZoom?: boolean // 是否可以缩放
    isCanPan?: boolean // 是否可以平移
    selectIsPan?: boolean // 选中是否平移
    pointIconSize?: number // 点图标大小
}
// echarts legend的配置
export type PlacementType = 'bottom' | 'right' | 'left' | 'top'
export type AlignmentNameType = 'bottom' | 'top' | 'center'
export interface LegendOptionsType {
    visibility?: boolean
    placement?: PlacementType
    alignmentName?: AlignmentNameType
    icon?: IconType
    textColor?: string
    lengendConfig?: {
        left?: number | string
        bottom?: number | string
        top?: number | string
        right?: number | string
        orient?: 'horizontal' | 'vertical'
    }
}
export type TooltipOptionsType = {
    mode?: 'cross' | 'shadow' | 'line' | 'hidden'
} & DataZoomType
//
export interface OptionType {
    label: string
    value: string
    i18n?: string
}
// 表单Item类型
export interface FormItemType {
    type: string
    label: string
    attr: string
    options?: OptionType[]
}
// Form表单的类型
export interface FormOptionsType {
    formList?: FormItemType[]
}
// Text配置
export interface TextOptionsType {
    text: string
    style: {
        color: string
        fontFamily: string
        fontSize: number
        fontWeight: boolean
        justifyContent: string
        alignItems: string
    }
}
type LineType = 'solid' | 'dashed' | 'dotted'
interface BaseGraph {
    interpolation?: 'smooth' | 'linear'
    graphWidth?: number
    fillOpacity?: number
    lineType?: LineType
    displayToolbox?: boolean
}
interface barGraph {
    isTotal?: boolean
    isShowTotalLabel?: boolean
}
interface pieGraph {
    // pieConfig?: {
    //     [key: string]: {
    //         radius?: [string, string]
    //         itemStyle?: { borderRadius: number; borderColor: string; borderWidth: number }
    //     }
    // }
    pieType?: string
    labelPosition?: 'outside' | 'inside' | 'center'
    pieLabelShow?: boolean
    pieLabelLineShow?: boolean
}
export interface DataZoomType {
    dataZoomOpen?: boolean
    xAxisZoom?: boolean
    dataZoom?: {
        start?: number
        end?: number
        bottom?: number
        type?: string
        disable?: boolean
    }[]
}
export interface MarkLineType {
    markLineShow?: boolean
    markLine?: {
        color?: string
        yAxis: string | number
        type: LineType
    }[]
}
export interface GaugeBaseType {
    decimal?: number
    timeShow?: boolean
    gaugeTitleShow?: boolean
    gaugeType?: string
}
export type StatusCustomType = {
    statusType?: string
    statusIcon?: string
    justifyContent?: string
    statusTextSize?: number
    textAaption?: boolean
    bgRadius?: number
    bgColor?: string
}
export interface AlertSetType {
    alertSetting?: boolean
    alertList?: ({
        value: string
        endValue?: string
        limit: string
        title: string
        img: string
        color: string
        titleColor: string
        unitColor: string
        isUnit: boolean
        isExpand: boolean
    } & FillColorType)[]
}
export interface FontType {
    titleFontSize?: number
    valueFontSize?: number
    titleColor?: string
    valueColor?: string
    unitFontSize?: number
    unitColor?: string
}

export type BaseOptionsType = FontType & {
    statusImgSize?: number
    statusCloums?: number
    imgAaption?: boolean
    cloumsAaption?: boolean
    statusTextSize?: number
    textAaption?: boolean
}
export type IconType =
    | 'emptyCircle'
    | 'circle'
    | 'rect'
    | 'roundRect'
    | 'triangle'
    | 'diamond'
    | 'pin'
    | 'arrow'
    | 'none'
export interface PointType {
    showSymbol?: boolean
    symbolSize?: number
    symbol?: IconType
}
// Echarts Graph的样式配置
export type GraphStylesType = BaseGraph &
    PointType &
    barGraph &
    pieGraph & {
        dataVolume?: number
        isSelfAdaption?: boolean
        customGraph?: CustomGraphType
    }
export type FillColorType = {
    fillChart?: {
        type: string
        color: string[]
    }
    fillBg?: {
        type: string
        color: string[]
    }
}
export type CustomGraphType = {
    chartType: string
    valueColor: string
    titleColor: string
    unitColor: string
    justifyContent: string
    justifyTitle: string
    cloums: number
    cloumsAaption: boolean
    displayIcon: boolean
    displayTitle: boolean
    displayGraphic: boolean
    imgAaption: boolean
    bgRadius: number
    statusImgSize: number
    contentFontSize: number
    titleFontSize: number
} & FillColorType
export interface ThemeConfigType {
    type: 'westeros' | 'macarons'
}
// Object源类型
export type ObjectSourceNameType =
    | 'Slider'
    | 'Segmenter'
    | 'TemperatureControl'
    | 'Level'
    | 'SwitchString'
    | 'SwitchBoolean1'
    | 'SwitchBoolean2'
    | 'SwitchBoolean3'
    | 'SendComd'
    | 'NumControl'
    | 'Status1'
    | 'Status2'
    | 'Status3'
    | 'Status4'
    | 'Status5'
    | 'Status6'
    | 'Status7'
    | 'Status8'
    | 'UpdateTime'
    | 'StatusCompLevel'
    | 'StatusCompVertical'
    | 'NumSlider1'
// 特定的公共组件类型
export type SpecificCommonComponentType =
    | 'TemperatureControl'
    | 'Slider'
    | 'Segmenter'
    | 'Level'
    | 'SwitchString'
    | 'SwitchBoolean1'
    | 'SwitchBoolean2'
    | 'SwitchBoolean3'
    | 'SendComd'
    | 'NumControl'
    | 'NumSlider1'
// 特定的公共组件集合
export const SpecificCommonComponents: SpecificCommonComponentType[] = [
    'TemperatureControl',
    'Slider',
    'Segmenter',
    'Level',
    'SwitchString',
    'SwitchBoolean1',
    'SwitchBoolean2',
    'SwitchBoolean3',
    'SendComd',
    'NumControl',
    'NumSlider1'
]

// 状态组建集合
export const StatusComponents: string[] = [
    'Status1',
    'Status2',
    'Status3',
    'Status4',
    'Status5',
    'Status6',
    'Status7',
    'Status8',
    'UpdateTime',
    'StatusCompLevel',
    'StatusCompVertical',
    'NumSlider1'
]
// Object 的源，可以生成多个Object
export interface ObjectSourceType {
    id: string
    url: string
    name: ObjectSourceNameType
    path: string
    component?: string
    category: 'controller' | 'status' | 'status_update_time' // 控制组件 或者 状态组件 更新时间状态组件
    text?: string
    options?: { [key: string]: string }
    type?: string
}

export interface CompDataType {
    label: string
    list: ObjectSourceType[]
}
// 绑定类型
export type FunctionType = 'NONE' | 'SUM' | 'AVG' | 'COUNT' | 'MAX' | 'MIN' | 'LAST' | 'OLD' | ''
export const FunctionOptions: OptionType[] = [
    // none
    {
        value: 'NONE',
        label: 'NONE'
    },
    // 总和
    {
        value: 'SUM',
        label: 'SUM'
    },
    // 平均
    {
        value: 'AVG',
        label: 'AVG'
    },
    // 个数
    {
        value: 'COUNT',
        label: 'COUNT'
    },
    // 最大的
    {
        value: 'MAX',
        label: 'MAX'
    },
    // 最小的
    {
        value: 'MIN',
        label: 'MIN'
    },
    // 最新的
    {
        value: 'LAST',
        label: 'LAST'
    },
    // 最老的
    {
        value: 'OLD',
        label: 'OLD'
    }
]
// Object 是http://fabricjs.com/ 里的对像
export interface ObjectType {
    name: ObjectSourceNameType
    url: string
    path: string
    top: number
    left: number
    width: number
    height: number
    zoomX: number
    zoomY: number
    opacity: number
    angle: number
    scaleX: number
    scaleY: number
    id: string
    component: string
    sid?: string
    text?: string
    value?: any
    options?: any
    type?: string // 值的类型
    layout?: string // 是居中还是铺满,
    fontFamily?: string
    fontSize?: number
    color?: string
    bindSerie?: boolean
    bindSerieName?: string
    bindFunction?: FunctionType
    category?: 'controller' | 'status' | 'status_update_time'
    filter?: {
        // 滤镜
        enable: boolean
        hueRotate: number
    }
    style?: any
    alarmList?: AlarmDataType[]
}

export interface AlarmDataType {
    id: string
    limit: string
    alarmValue: any
    content: string
    style: {
        contentColor: string
        unitColor: string
        progressBarColor: string
        unitShow: boolean
        [key: string]: any
    }
}

/** 群组指令 */
export interface GroupInstructionType {
    objectId: string
    deviceList: string[]
    instructionInfo: any // 指令的信息 i18n icon
    updateTime: number
    cmd?: string // 发送的指令
    template?: any
    sendInstruct?: any
    value?: string | number | boolean // 发送的值
    state?: string // 状态
    groupControl?: boolean // 是否单控，默认是单控 false
    controlType?: string // 控制类型
    selectiveType?: '' | 'scene' // scene目前只有场景
    taskChoice?: string[] // scene目前只有场景
}
/** 控制器Options */
export interface ControllerOptionsType {
    width: number
    height: number
    isDefaultRect: boolean
    background?: ObjectType
    ObjectList: ObjectType[]
    ObjectSourceList: ObjectSourceType[]
    ObjectActiveId?: string
    GroupInstructions: GroupInstructionType[]
    zoom: number
}
// 拖拽数据
export interface DataTransferType {
    offsetX: number
    offsetY: number
    width: number
    height: number
    naturalWidth: number
    naturalHeight: number
    ObjectSource: ObjectSourceType
}
// 列Type
export interface ColumnType {
    column: string
    aggregatin: string
    alias: string
}
// Query Config Type
export interface QueryConfigType {
    name: string
    rawSql: string
    uuid: any
    encoder: string
    form: FormStateType
    mode: InfluxEditMode
    contentHidden?: boolean
}
// 数据源配置
export interface DataSourceOptionsType {
    dataSoureUid: string
    insideSource: string
    insideObj?: {
        listSelected?: { label: string; value: string }[]
        positionsSel?: string[]
        statusSel?: string[]
        cycleSel?: ''
    }
    queryConfigList?: QueryConfigType[]
    ExternalDataQueryList?: ExternalDataQueryListType[]
    carbonEmissionQueryList?: ExternalDataQueryListType[]
    structuredDataQueryList?: ExternalDataQueryListType[]
    unstructuredDataQueryList?: ExternalDataQueryListType[]
    mqttEncoder?: string
}
// 当前OptionsType
export interface CurrentOptionsType {
    ChartOptions: ChartOptionsType
    TooltipOptions: TooltipOptionsType
    LegendOptions: LegendOptionsType
    GraphStyles: GraphStylesType
    ThemeOptions: ThemeConfigType
    DataSourceOptions: DataSourceOptionsType
    IFrameOptions: IFrameOptionsType
    FloorPlanOptions: FloorPlanOptionsType
    TabComponentOptions: TabComponentOptionsType
    TimeComponentOptions: TimeComponentOptionsType
    BaseOptions: BaseOptionsType
    DataOptions: DataOptionsType
    AxleOptions: AxleType
    BIMPlanOptions: BIMPlanOptionsType
    DataSourceConfig: DataSourceType
}
// 背景类型
export interface backgroundType {
    id: string
    name: string
    path: string
    url: string
    isLoading?: boolean
    layout: 'contain' | 'fill' | 'cover' | 'none' | 'scale-down'
}
// Canvas画布的类型
export interface CanvasOptionsType {
    background?: backgroundType
    ObjectSourceList?: ObjectSourceType[]
    ObjectList?: ObjectType[]
    ObjectActiveId?: string

    width: number
    height: number
    serieNames?: string[]
}
// Config属性类型
export type ConfigAttributeType =
    | 'PanelOptions'
    | 'FloorPlanOptions'
    | 'TooltipOptions'
    | 'ChartOptions'
    | 'LegendOptions'
    | 'FormOptions'
    | 'TextOptions'
    | 'ClockOptions'
    | 'GraphStyles'
    | 'ControllerOptions'
    | 'DataSourceOptions'
    | 'ValueOptions'
    | 'CanvasOptions'
    | 'TableOptions'
    | 'ThemeOptions'
    | 'IFrameOptions'
    | 'BaseOptions'
    | 'DataOptions'
    | 'AxleOptions'
    | 'customTableConfig'
    | 'TabComponentOptions'
    | 'TimeComponentOptions'
    | 'DeviceType'
    | 'ChartType'
    | 'MapType'
    | 'FloorPlan'
    | 'IFrameType'
    | 'Other'
    | 'QueryComponent'
    | 'ImgTextOptions'

// 大类
export type BigModelType = keyof typeof classify
// 不显示右侧配置项
export const noAttr = ['bim_plan']

// 不显示底下配置项
export const noSource = [
    'canvas',
    'text_panel',
    'iframe',
    'floor_plan',
    'bim_plan',
    'none',
    'tab_component',
    'time_component'
]
// 大类配数据
export const classify: Record<
    | 'DeviceType'
    | 'ChartType'
    | 'MapType'
    | 'FloorPlan'
    | 'IFrameType'
    | 'Other'
    | 'BIMPlan'
    | 'QueryComponent',
    ModelType[]
> = {
    DeviceType: ['controller'],
    ChartType: [
        'timeseries_panel',
        'bar_chart',
        'gauge',
        'pie_chart',
        'table_panel',
        'form_panel',
        'custom_chart',
        'table_customize'
    ],
    FloorPlan: ['floor_plan'],
    MapType: ['map_panel'],
    IFrameType: ['iframe'],
    Other: ['status_custom', 'canvas', 'text_panel', 'img_text_component', 'clock_component'],
    BIMPlan: ['bim_plan'],
    QueryComponent: ['tab_component', 'time_component']
}
// 时间配置
export interface TimeConfigType {
    timeZone: string // 时区
    timeInterval: string[] // 区间
    useTimeInterval: boolean // 是否用区间
    lastTime: number // 最后时间
    timeRefresh: number // 多少秒刷新一次
}
type TableColor = {
    headlineBgColor: string
    headlineTextColor: string
    columnHeadBgColor: string
    columnHeadTextColor: string
    contentBgColor: { color: string }[]
    contentTextColor: { color: string }[]
}
// 表格配置
export type TableOptionsType = {
    dataType: 'group' | 'original' // 类型：分组 | 原始
    groupNames?: string[] // 【组名】
    displayNames: { [groupName: string]: string } // 别名
    pageSize: number
    extensionConfig: {
        rows?: { key: string; type: string }[]
        columns?: { key: string; type: string }[]
        valueList?: { key: string; type: string }[]
    }
    timeFormat: string
    textAlign: string
    borderLineColor: string
    borderLineWidth: number
    enableAutomaticScrolling: boolean
    autoWrapText: boolean
    showScrollbar: boolean
    adaptiveContentWidth: boolean
    rollingRows: number
    rollingInterval: number
    bodyFontSize: number
} & TableColor
// 地图配置
export interface MapOptionsType {
    //
}

// IFrame配置
export interface IFrameOptionsType {
    url: string // url
    // 参数
    params: {
        key: string
        value: string
    }[]
}

/* config  的类型  */
export interface ConfigType {
    id?: string // id
    parentId?: string | null // 父id
    order?: number // 排序
    version?: string // 版本
    type?: ModelType // Model类型
    baseInfo?: PanelBaseInfoType | null // 基本信息
    grid?: LayoutItem // Grid的信息
    activeStyle?: PanelConfigType | null
    PanelOptions?: PanelOptionsType // 面板 options
    FloorPlanOptions?: FloorPlanOptionsType // 平面地图 options
    TabComponentOptions?: TabComponentOptionsType // 标签组件 options
    TimeComponentOptions?: TimeComponentOptionsType // 时间组件 options
    TooltipOptions?: TooltipOptionsType // Echarts Tooltip
    ChartOptions?: ChartOptionsType // Echar options
    LegendOptions?: LegendOptionsType // Ehcar lengend
    FormOptions?: FormOptionsType // 表单 options
    TextOptions?: TextOptionsType // 文本 optiosn
    ClockOptions?: ClockOptionsType // 钟表 option
    GraphStyles?: GraphStylesType // Echarts 图型样式
    ThemeOptions?: ThemeConfigType // 主题配置
    ControllerOptions?: ControllerOptionsType // 控制器 options
    DataSourceOptions?: DataSourceOptionsType // 数据源 options
    CanvasOptions?: CanvasOptionsType
    TableOptions?: TableOptionsType
    MapOptions?: MapOptionsType
    IFrameOptions?: IFrameOptionsType
    BaseOptions?: BaseOptionsType
    DataOptions?: DataOptionsType
    AxleOptions?: AxleType
    BIMPlanOptions?: BIMPlanOptionsType
    BIMPlanDataOssUrl?: string
    DataSourceConfig?: DataSourceType
    customTableConfig?: any
    ImgTextOptions?: ImgTextOptionsType
    clickEventList?: PanelClickEventItemType[]
}

export enum ChartType {
    Timeseries = 'timeseries_panel',
    Bar = 'bar_chart',
    Gauge = 'gauge',
    Pie = 'pie_chart',
    TablePanel = 'table_panel',
    TextPanel = 'text_panel',
    FormPanel = 'form_panel',
    canvasPanel = 'canvas',
    statusCustom = 'status_custom',
    customChart = 'custom_chart',
    tableCustomize = 'table_customize',
    iframe = 'iframe',
    floorPlan = 'floor_plan',
    mapPanel = 'map_panel',
    controller = 'controller',
    tabComponent = 'tab_component',
    timeComponent = 'time_component',
    imgTextComponent = 'img_text_component',
    clockComponent = 'clock_component',
    none = 'none'
}
export enum DashboardsTypeList {
    ChartType = 'ChartType',
    FloorPlan = 'FloorPlan',
    Other = 'Other',
    DeviceType = 'DeviceType',
    IFrameType = 'IFrameType',
    BIMPlan = 'BIMPlan',
    QueryComponent = 'QueryComponent'
}
export type DataOptionsType = {
    yUnit: string
    decimal: number
    isRoundOff: boolean
    timeFormat: string
    visualMap?: VisualMapType
} & MarkLineType
interface AxleColorType {
    color: string
    show: boolean
}
export interface VisualMapType {
    isOpen: boolean
    areaList: {
        start: number | string
        end: number | string
        color: string
    }[]
}
export type AxleType = {
    xAxle?: AxleColorType
    xAxleGridLine?: AxleColorType
    xAxleCoordinates?: AxleColorType
    yAxle?: AxleColorType
    yAxleGridLine?: AxleColorType
    yAxleCoordinates?: AxleColorType
    yMax?: number
    yMin?: number
}

export interface PerspectiveList {
    id: string
    isMainPersp: boolean
    perspectiveData: PerspectiveDataType
    eventList: EventItem[]
    codeStr: {
        enterCodeStr: string // 进入视角的编码字符串
        exitCodeStr: string // 退出视角的编码字符串
    } // 编码器的字符串
    nodeList: any[]
}
export interface PerspGroup {
    id: string
    parentId: string
    children: PerspGroup[]
}

export interface PerspectiveGroup {
    id: string
    name: string
    isMainPerspGroup: boolean
    groupData: PerspGroup[]
}

export interface PerspectiveConfig {
    list: PerspectiveList[]
    group: PerspectiveGroup[]
}
/**
 * BIM 模型配置
 */
export interface BIMPlanOptionsType {
    bimModelUrl: string
    defaultPerspConfig: {
        perspectiveData: PerspectiveDataType
        nodeList: any[]
        codeStr: {
            enterCodeStr: string
            exitCodeStr: string
        }
    } | null
    perspectiveConfig: PerspectiveConfig
    eventListMap: Object
    statusListMap: Object
}

/**
 * BIM模型分类
 */
export const BIMModelSuffixList = ['gltf', 'flb', 'obj', 'ply', 'splat', 'babylon', 'bin']

/**
 * BIM图片分类
 */
export const BIMImageCategoryList = ['image/jpeg', 'image/png']
export type DataSourceType = {
    groupKey?: undefined | string | string[]
    xKey?: undefined | string | string[]
    valKey?: undefined | string | string[]
}
export type ExternalFormStateType = {
    aggFunc: string
    createEmpty: boolean
    time: number
    timeUnit: string
}
export type ExternalDataQueryListType = {
    uuid: string
    encode: string
    selList: { checkKey?: string | number; list: { label: string; value: string }[] }[]
    name: string
    keysList: string[]
    condition: string
    conditionType?: string
    query?: string
    isCodeEditor?: boolean
    formState?: ExternalFormStateType

    dataSetList: {
        keys: { key: string; name: string }[]
        name: string
        value: string
        label: string
        labels?: {
            name: string
            id: number | string
        }[]
        parentObj?: {
            value: string
            label: string
            id: string
        }
        choosedKeys?: string[]
        zoneNode?: {
            id: string
        }
    }[]
}

export interface EventItem {
    eventType: string
    showPanelList?: string[]
    hidePanelList?: string[]
    perspectiveList?: string[]
    deviceList?: string[]
}

// Removed duplicate ImgTextOptionsType

export interface ClockTextConfig {
    customTimeConfig: {
        isCustomTime: boolean
        encoderStr: string
    }
    baseConfig: {
        timeZone: string
        lang: 'zh-cn' | 'zh-tw' | 'en'
        dateFormat: string
    }
    styleConfig: {
        fontSize: number
        fontColor: string
        fontWeight: boolean
        alignItems: AlignItemsType
    }
}

export interface DialTemplateConfig {
    dial: 'arabic' | 'roman'
    dialSize: number
    dayTime: {
        time: string
        showNumber: boolean
        numberColor: string
        showScale: boolean
        scaleColor: string
        backgroundColor: string
        secondColor: string
        hmColor: string
    }
    nightTime: {
        time: string
        showNumber: boolean
        numberColor: string
        showScale: boolean
        scaleColor: string
        backgroundColor: string
        secondColor: string
        hmColor: string
    }
}

export interface DialCustomConfig {
    dayTime: {
        time: string
        dialUrl: string
        secondColor: string
        hmColor: string
    }
    nightTime: {
        time: string
        dialUrl: string
        secondColor: string
        hmColor: string
    }
    pointerSize: number
    dialWidth: number
    dialHeight: number
}

export interface AlignItemsType {
    justified: 'left' | 'center' | 'right'
    alignUpAndDown: 'top' | 'center' | 'bot'
    left: number
    right: number
    top: number
    bot: number
}

export interface ClockDialConfig {
    dialType: 'template' | 'custom'
    baseConfig: {
        timeZone: string
    }
    templateConfig: DialTemplateConfig
    customConfig: DialCustomConfig
    alignItems: AlignItemsType
}

export interface ClockOptionsType {
    type: 'text' | 'dial'
    textConfig: ClockTextConfig
    dialConfig: ClockDialConfig
}
export enum IMG_URL_TYPE_CONSTANT {
    upload = 'UPLOAD',
    url = 'URL',
    dataSource = 'DATASOURE'
}

// ... existing content ...

// Added interfaces for Dashboard Store

export interface DashboardApi {
    getDashboard(id: string, options?: any, customOptions?: any): Promise<any>
    getResourceDashboard(id: string, options?: any, customOptions?: any): Promise<any>
    updateDashboard(id: string | number, data: any): Promise<any>
    deleteDashboard(id: string | number): Promise<any>
    [key: string]: any
}



export interface I18nInterface {
    t(key: string): string
    tt(key: string): () => string
    locale: any
}

export interface ConfigType extends Partial<PanelConfigType> {
    children?: ConfigType[]
    [key: string]: any
}

export interface DirItemType {
    id: string
    parentId: string | null
    name: string
    order?: number
    isDir: boolean
    hide?: boolean
    status?: any
    children?: DirItemType[]
}

export interface TimeConfigType {
    timeRefresh: number
    [key: string]: any
}

export interface DashboardState {
    id: string | number | null
    copyId: string
    version: number | null
    baseInfo: BaseInfoType
    panelConfigList: ConfigType[]
    dirList: DirItemType[]
    globalConfig: GlobalConfigType | null
    timeConfig: TimeConfigType | null
    panelConfig: any
    panelBaseInfo: any
    sizeInfo: SizeInfoType | null
    valueMap: Record<string, any>
    oldValueMap: Record<string, any>
    [key: string]: any
}

export interface DashboardOptions {
    api: DashboardApi
    i18n?: I18nInterface
    getAuthInfo?: () => { token: string; company: string; locale: string }
    [key: string]: any
}

export interface ClockOptionsType {
    type: string // 'text' | 'dial'
    textConfig: any
    dialConfig: any
}

export interface ClockTextConfig {
    customTimeConfig: {
        isCustomTime: boolean
        encoderStr: string
    }
    [key: string]: any
}



// Removed duplicate IMG_URL_TYPE_CONSTANT


export interface ImgTextOptionsType {
    bg_config?: {
        bgHide?: boolean
        url?: string
        bgColor?: string
        layout?: string
        bgAlert?: boolean
        bgAlertList?: any[]
    }
    img_text_config?: any[]
    [key: string]: any
}
export type RightExtraBtn = any
export type tempStyleType = any; export type segmenterStyleType = any; export type sliderStyleType = any; export type numStyleType = any; export type switchStrStyleType = any;
