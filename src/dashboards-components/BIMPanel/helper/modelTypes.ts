// Utility type - make some properties optional
type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>

// 可以自定义类别的排序优先级，例如先显示Mesh，再显示Light等
export const categoryOrder: any = {
    Mesh: 1,
    HemisphericLight: 2,
    UniversalCamera: 3
}

// 相机分类 轨道相机 通用相机 自由相机 跟随相机 飞行相机
export const cameraCategory = [
    'ArcRotateCamera',
    'UniversalCamera',
    'FreeCamera',
    'FollowCamera',
    'FlyCamera'
]
// 灯光分类 半球光 方向光 点光源 聚光灯 RectAreaLight
export const lightCategory = [
    'HemisphericLight',
    'DirectionalLight',
    'PointLight',
    'SpotLight',
    'RectAreaLight'
]
// 网格类型
export const meshCategory = ['Mesh', 'InstancedMesh', 'LinesMesh']

export interface PositionType {
    x: number
    y: number
    z: number
}
export interface RotationType {
    x: number
    y: number
    z: number
}

export interface ScalingType {
    x: number
    y: number
    z: number
}

// 节点信息
export interface NodeinfoType {
    id: string
    category: string
    name: string
    desc: string
    tag: string
    parentId: number
    nodeType: string
    isEnabled: boolean
    visibility: number
    texture: string
    color: string
    position: PositionType
    rotation: RotationType
    scaling: ScalingType
    isCustomNode: boolean
    customNodeInfo: any
}

export enum cursortype {
    position = 'position',
    rotation = 'rotation',
    scaling = 'scaling'
}

// 操作模式 基础信息 选择位置 选择自定义节点
export enum ACTION_MODE {
    NONE = 'NONE',
    BASE_INFO = 'BASE_INFO',
    SELECT_CUS_MESH = 'SELECT_CUS_MESH',
    PLACE_NODE = 'PLACE_NODE'
}

export interface CodeStrType {
    enterCodeStr: string // 进入视角的编码字符串
    exitCodeStr: string // 退出视角的编码字符串
}

// 视角列表的数据格式
export interface PerspectiveList {
    id: string
    isMainPersp: boolean
    perspectiveData: PerspectiveDataType
    nodeList: any[]
    eventList: EventItem[]
    codeStr: CodeStrType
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
    isEditing?: boolean
}

export interface PerspectiveConfig {
    list: PerspectiveList[]
    group: PerspectiveGroup[]
}

// 网格类型
export const PlanType = ['text_box_1', 'text_box_2', 'gui_label_1']

export interface LabelPlanBaseConfig {
    bubbleWidth: number
    bubbleHeight: number
    lineLength: number
    lineSpacing: number
    padding: { top: number; bottom: number; left: number; right: number }
    lineWidth: number
    lineColor: string // 连线颜色
    dotOuterColor: string // 圆点外圈颜色
    dotInnerColor: string // 圆点内圈颜色
    bubbleBorderColor: string // 气泡边框颜色
    bubbleBorderWidth: number // 气泡边框宽度 (像素)
    bubbleCornerRadius: number // 气泡圆角半径 (像素)
    bubbleBackgroundColor: string // 气泡背景颜色
    contentColor: string // 文本默认颜色
    bubbleAngle: number // 气泡平面绕 Z 轴旋转的角度 (弧度)
    dotRadius: number // 圆点半径 (像素)
}

const extraAttr = [
    'lineColor',
    'dotOuterColor',
    'dotInnerColor',
    'bubbleBorderColor',
    'bubbleBorderWidth',
    'bubbleCornerRadius',
    'bubbleBackgroundColor',
    'contentColor',
    'bubbleAngle',
    'dotRadius'
] as const

export type LabelPlanConfig = Optional<LabelPlanBaseConfig, (typeof extraAttr)[number]>

export interface LabelPlanData {
    id: string
    dataType: string
    content: string
    fontSize: number
    contentColor: string
    textAlign: string
    paddingTop: number
    deviceInfo?: {
        deviceId: string
        inst: string
        unit: string
        fontSize: number
        valueColor: string
    }
}

export interface EventItem {
    eventType: string
    showPanelList?: string[]
    hidePanelList?: string[]
    perspectiveId?: string
    deviceList?: string[]
}

export interface DeviceData {
    deviceList: any[]
    deviceProfile: any
    zoneTree: any[]
}

/**
 * 节点类型
 */
export const NODE_TYPE_OPTIONS = [
    {
        label: 'defaultNode',
        value: 'defaultNode'
    }
]

export type PerspectiveDataType = ReturnType<typeof getDefaultPerspInfo>
export function getDefaultPerspInfo() {
    return {
        id: '',
        category: 'ArcRotateCamera',
        name: '',
        desc: '',
        alpha: 0,
        beta: 0,
        radius: 0,
        target: {
            x: 0,
            y: 0,
            z: 0
        },
        position: {
            x: 0,
            y: 0,
            z: 0
        },
        minZ: 0,
        maxZ: 0,

        autoRotateData: {
            enabled: false,
            idleRotationSpeed: 0
        },
        angularSensibility: {
            x: 0,
            y: 0
        },
        betaLimit: {
            upper: null,
            lower: null
        },
        alphaLimit: {
            upper: null,
            lower: null
        },
        radiusLimit: {
            upper: null,
            lower: null
        },
        lowerTargetYLimit: -Infinity,
        panningSensibility: 100,
        wheelPrecision: 3
    }
}
