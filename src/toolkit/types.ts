import { Component, CSSProperties, ShallowRef, VNode } from 'vue'
import { ManipulateType } from 'dayjs'

export interface MenuItem {
    title: string
    i18n: string
    key: string
    path: string | null
    iconClass?: string
    children: MenuItem[]
    permissionKey: string
    isLeaf?: boolean
}

export interface Breadcrumb {
    title: string | (() => string)
    i18n: string
    key: string
    path: string | null
}

export interface TableColumns {
    title: string | (() => string)
    i18n: string
    key?: string
    dataIndex: string | null
    icon?: Component | ShallowRef<Component> | null
    actions: Actions[] | null
    width?: number
    confirmMsg?: string | ((rowData: any) => string | Promise<string>)
    confirmOkCallback?: (rowData: any) => Promise<void> | void
    confirmCancelCallback?: (rowData: any) => Promise<void> | void
    className?: string
    align?: 'left' | 'right' | 'center'
    maxWidth?: number
    eventName?: string
    hidden?: boolean | (() => boolean)
    sorter?: boolean
    ellipsisLeft?: boolean
    sortOrder?: 'ascend' | 'descend' | null
    customRender?: (record: { text: string; record: any; index: number; column: any }) => string
    format?: (value: any, rowData: any) => string | VNode
}
export interface Actions {
    img?: string
    icon: Component | null
    action: (record: any, index: number) => void
    isShow?: (record: any, index: number) => boolean
    className?: string
    style?: CSSProperties
}

export interface TableSeach {
    searchBar: SearchBarType[]
    searchBtn: SearchBtnType[]
}

export interface SearchBarType {
    type: 'input' | 'select' | 'cascader' | 'dataTimeRange' | 'Radio'
    label: () => string
    value: any | null
    option: any | null
    placeholder: () => string
    contentStyle?: CSSProperties
    searchBoxStyle?: CSSProperties
    inputStyle?: CSSProperties
    hide?: boolean
    index: string // 索引
    mode?: 'multiple' | 'tags' | 'combobox' // select
    maxTagCount?: number
    maxRange?: [number, ManipulateType] // dataTimeRange
    additional?: {
        type: 'checkbox' | 'switch' | 'checkbox-text'
        value: any | null
        index: string
        hasParent?: boolean
        label: () => string
    }
    disabled?: boolean
    isRequire?: boolean
}

export interface SearchBtnType {
    label: (() => string) | null
    class: any
    icon: Component | null
    type?: 'primary' | 'default' | 'ghost' | 'dashed' | 'link' | 'text'
    danger?: boolean
    loading?: boolean
    menuList?: {
        label: () => string
        key: string
        icon?: Component
    }[]
    action: (params: SearchBarType[], item: SearchBtnType, key?: string) => void
}

export interface PaginationBar {
    currentIndex: number
    total: number
    pageSize: number
    showLessItems?: boolean
    showQuickJumper?: boolean
    change: (page, pageSize) => void
}

export interface RightExtraBtn {
    type: string
    label: string | (() => string)
    icon: Component | null
    action: (params?) => void
    style: any
    img?: string
}

export interface PermissionConfig {
    zoneId: number
    resource: {
        type: string
        dataType: string
        data: (string | number)[]
    }
    action: string
}

export interface PermissionData {
    wildcard: boolean
    operate: boolean
    categorys: Categorys[]
}

export interface Categorys {
    label: string
    type: number | string
    wildcard: boolean
    operate: boolean
    datas: ResourceData[]
}

export interface ResourceData {
    label: string
    id: number
    wildcard: boolean
    operate: boolean
}

export interface ActionType {
    taskAction: Action
    deviceAction: Action
    chartAction: Action
}

export interface Action {
    use: string
    list: string
    operate: string
}
export type TaskType = 'Alarm' | 'Perform' | 'Scene' | 'Timed'

// 触发类型：事件触发、场景触发
// trigger_type: event  or scene
export type TriggerType = 'event' | 'scene'

export enum TriggerTypeEnum {
    Event = 'event',
    Scene = 'scene'
}

// 已执行: completed
// 延时待执行: delay_added
// 延迟已重置：delay_reset
// 延迟已取消：delay_removed
// 延时执行不通过: delay_expression_check_failed

export enum ExecutionStatusEnum {
    Completed = 'completed',
    DelayAdded = 'delay_added',
    DelayReset = 'delay_reset',
    DelayRemoved = 'delay_removed',
    DelayExpressionCheckFailed = 'delay_expression_check_failed'
}

export const TriggerTypeI18n = {
    [TriggerTypeEnum.Event]: 'eventTrigger',
    [TriggerTypeEnum.Scene]: 'sceneTrigger'
}

/**
 * Implemented
Delayed Pending
Delay reset
Delay Canceled
Delayed execution failed
 */

export const ExecutionStatusI18n = {
    [ExecutionStatusEnum.Completed]: 'implemented',
    [ExecutionStatusEnum.DelayAdded]: 'delayedPending',
    [ExecutionStatusEnum.DelayReset]: 'delayReset',
    [ExecutionStatusEnum.DelayRemoved]: 'delayCanceled',
    [ExecutionStatusEnum.DelayExpressionCheckFailed]: 'delayedExecutionFailed'
}

// 通知分类
export enum NOTICE_TYPE {
    MailGroup = 0,
    SMSGroup = 1,
    NetWorkGroup = 2
}

// 通知分类的i8n
export const NOTICE_TYPE_I18N = {
    [NOTICE_TYPE.MailGroup]: 'mailboxGroup',
    [NOTICE_TYPE.NetWorkGroup]: 'http',
    [NOTICE_TYPE.SMSGroup]: 'smsGroup'
}

// 处理状态枚举
export const enum ProcessingStatusEnum {
    pending = 'pending',
    processing = 'processing',
    completed = 'completed',
    ignored = 'ignored',
    empty = 'empty'
}

// 处理状态列表
export const PROCESSING_STATUS_I18N = {
    [ProcessingStatusEnum.pending]: 'pending',
    [ProcessingStatusEnum.processing]: 'processing',
    [ProcessingStatusEnum.completed]: 'completed',
    [ProcessingStatusEnum.ignored]: 'ignored',
    [ProcessingStatusEnum.empty]: 'empty'
}

export interface CusNode {
    id: number
    parentId: number | null
    [key: string]: any // 允许其他属性
}

export interface CusTreeNode extends CusNode {
    children: CusTreeNode[]
}
// 选择设备组件  设备数据的类型
export interface SelectDeviceDataType {
    label: string
    value: string
    children: {
        key: string
        data: any
    }
    disabled: boolean
    profileCustomID: string
    description: string
    zoneId: string | number
    checked?: boolean
    deviceProfileName?: string
    customID?: string
}

export interface SelectDataProfileType {
    profileCustomID: string
    [propName: string]: any // 拓展属性
}

export interface LocaleNodeTreeType {
    label: string
    value: number
    fullPath: string
    id: string
    children: LocaleNodeTreeType[]
    areaId?: number
    parentId?: number | null
    path?: string
    name?: string
}

/**
 * 从外部调用的
 */
export const externalAccess = ['iot', 'app']

export const defaultPredefineColors = [
    '#ff4500',
    '#ff8c00',
    '#ffd700',
    '#90ee90',
    '#00ced1',
    '#1e90ff',
    '#c71585',
    'hsl(181, 100%, 37%)',
    'hsv(51, 100, 98)',
    'rgb(255, 120, 0)',
    '#c7158577',
    'rgba(255, 69, 0, 0.68)',
    'hsva(120, 40, 94, 0.5)',
    'hsla(209, 100%, 56%, 0.73)'
]
