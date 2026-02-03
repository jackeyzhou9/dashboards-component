// 地图列表
export interface MapItem {
    id: number | string // 地图 Id
    name: string // 地图名称
    image: string // 地图图片
    // 扩展信息
    extension?: Record<string, any>
    // 点列表
    points: PointItem[]
}

// 点列表
export interface PointItem {
    id?: number | string
    uuid: string
    name: string
    icon: string
    category: number
    devices: PointDevice[]
    forms: PointForm[]
    panel?: {
        unSelectHidePanel?: boolean // 未选中时隐藏面板
        showPanelList?: string[] // 显示的面板
        hidePanelList?: string[] // 隐藏的面板
        deviceList: PanelDeviceItem[] // 设备警报列表
    }
    extension: {
        coordinates?: [number, number]
        parentId?: string[]
        dashboardId?: string
        gatewayId?: string
        profileList?: string[]
        platform?: string
    }
    disabled?: boolean
}
// 点设备
export interface PointDevice {
    id: string
    extension: {
        states: string[] // 设备指令
        alarmSettings: AlarmSetting[] // 设备报警设置
    }
}
// 点表单
export interface PointForm {}

// 设备报警设置
export interface AlarmSetting {
    setThresholds: {
        id?: string
        value: string | number
        color: string
        __alarmThresholds__?: any
        __disabledAdd__?: any
        __isNumber__?: any
    }[]
    selectStatus: string
    alertIndex: number
    alarmSelectRule: '=' | '>' | '<' | '>=' | '<='
    __deviceStatus__?: any
    __disabledAlarmRules__?: any
}

// 图例列表
export interface DescItem {
    uuid: string
    icon: string
    desc: string
}

// 设备列表（面板平面地图）
export interface PanelDeviceItem {
    id: string // 设备 Id
    state: string // 设备指令
    // 设备报警设置
    alarmSettings: {
        value: string | number
        color: string
        index: number
        rule: '=' | '>' | '<' | '>=' | '<='
    }[]
}

// 设备列表（面板平面地图）
export interface PanelDeviceProps {
    id: string // 设备 Id
    devices: PanelDeviceItem[]
}

// 设备列表（面板平面地图）
export interface PanelDeviceInfo {
    id: string // 设备 Id
    name: string // 设备名称
    // 设备报警设置
    alarmSettings: {
        id: string // 指令名称
        icon: string // 指令图标
        label: string // 指令名称(国际化)
        value: string | number // 指令值
        color: string // 指令颜色
    }[]
}
