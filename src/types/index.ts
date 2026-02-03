/**
 * Dashboard API 接口定义
 * 使用方需要实现这些接口
 */

import type { Ref } from 'vue'

/** 仪表盘列表项 */
export interface DashboardListItem {
    id: number | string
    name: string
    path?: string
    description?: string
    category?: string
    config?: DashboardConfig
}

/** 仪表盘配置 */
export interface DashboardConfig {
    version?: string
    dirList?: DirItemType[]
    timeConfig?: TimeConfigType | null
    gridLayoutDefaultStyle?: GlobalConfigType | null
    sizeInfo?: SizeInfoType | null
    panelConfigList?: ConfigType[]
}

/** 仪表盘数据 */
export interface DashboardData {
    id: number | string
    name: string
    description?: string
    path?: string
    version?: number
    config?: DashboardConfig
    valueMap?: Record<string, any>
}

/** 仪表盘更新 DTO */
export interface DashboardUpdateDto {
    name?: string
    description?: string
    config?: DashboardConfig
}

/** 目录项类型 */
export interface DirItemType {
    id: string
    parentId: string | null
    name: string
    order?: number
    isDir: boolean
    hide?: boolean
    status?: 'hide' | 'show' | null
    children?: (DirItemType | ConfigType)[]
}

/** 时间配置类型 */
export interface TimeConfigType {
    timeRefresh: number
    dateRange?: string[]
    [key: string]: any
}

/** 全局配置类型 */
export interface GlobalConfigType {
    backgroundColor?: string
    borderColor?: string
    borderRadius?: number
    borderStyle?: string
    borderWidth?: number
    contentColor?: string
    titleColor?: string
    titleBarColor?: string
    width?: number
    height?: number
    disableScrollBars?: boolean
    [key: string]: any
}

/** 面板配置类型 */
export interface PanelConfigType {
    borderColor?: string
    borderRadius?: number
    borderStyle?: string
    borderWidth?: number
    contentColor?: string
    titleColor?: string
    titleBarColor?: string
    titleStyleVisible?: boolean
    titleIsBold?: boolean
    titleTextSize?: number
    [key: string]: any
}

/** 尺寸信息类型 */
export interface SizeInfoType {
    width: number
    height: number
}

/** 基础信息类型 */
export interface BaseInfoType {
    name: string
    describe?: string
    path?: string
}

/** 面板基础信息类型 */
export interface PanelBaseInfoType {
    name: string
    describe?: string
}

/** 网格项类型 */
export interface GridItemType {
    id: string
    x: number
    y: number
    w: number
    h: number
    z?: number
    hide?: boolean
    status?: 'hide' | 'show' | null
    [key: string]: any
}

/** 配置类型 (面板配置) */
export interface ConfigType {
    id: string
    type: string
    parentId?: string | null
    order?: number
    grid?: GridItemType
    baseInfo?: PanelBaseInfoType
    activeStyle?: PanelConfigType | null
    ChartOptions?: any
    CanvasOptions?: any
    ControllerOptions?: any
    BIMPlanOptions?: any
    [key: string]: any
}

/** 布局项类型 (Dashboard 使用) */
export interface DashboardLayoutItem {
    id: string
    x: number
    y: number
    w: number
    h: number
    z?: number
    [key: string]: any
}

/**
 * Dashboard API 接口
 * 使用方需要实现这个接口来提供数据
 */
export interface DashboardApi {
    /** 获取仪表盘列表 */
    listDashboard(params: { 
        pageSize: number
        category?: number | string 
    }): Promise<{ data: { list: DashboardListItem[] } }>

    /** 获取单个仪表盘详情 */
    getDashboard(
        id: number | string, 
        params?: { version?: number },
        options?: any
    ): Promise<{ data: DashboardData }>

    /** 获取资源仪表盘 (可选) */
    getResourceDashboard?(
        id: number | string,
        params?: { version?: number },
        options?: any
    ): Promise<{ data: DashboardData }>

    /** 更新仪表盘 */
    updateDashboard(
        id: number | string, 
        data: DashboardUpdateDto
    ): Promise<void>

    /** 删除仪表盘 */
    deleteDashboard(id: number | string): Promise<void>
}

/**
 * 认证信息接口
 */
export interface AuthInfo {
    token: string
    company: string
    locale: string
}

/**
 * 国际化接口
 */
export interface I18nInterface {
    t: (key: string, translate?: boolean) => string
    tt?: (key: string, translate?: boolean) => () => string
    locale?: Ref<string>
}

/**
 * Dashboard 配置选项
 */
export interface DashboardOptions {
    /** API 实现 */
    api: DashboardApi
    /** 获取认证信息 */
    getAuthInfo: () => AuthInfo
    /** 国际化 (可选，不提供则使用内置) */
    i18n?: I18nInterface
}

/**
 * Dashboard Store 状态
 */
export interface DashboardState {
    id: number | null
    copyId: string
    version: number | null
    baseInfo: BaseInfoType
    panelConfigList: ConfigType[]
    dirList: DirItemType[]
    globalConfig: GlobalConfigType | null
    timeConfig: TimeConfigType | null
    panelConfig: PanelConfigType | null
    panelBaseInfo: PanelBaseInfoType | null
    sizeInfo: SizeInfoType | null
    valueMap: Record<string, any>
    oldValueMap: Record<string, any>
}

/** 模型类型 */
export type ModelType = 
    | 'none'
    | 'floor_plan'
    | 'bar_chart'
    | 'timeseries_panel'
    | 'gauge'
    | 'pie_chart'
    | 'bim_plan'
    | string
