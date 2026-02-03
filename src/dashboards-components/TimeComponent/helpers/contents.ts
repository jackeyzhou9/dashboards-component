import {
    TimeListItemType,
    TimeCycleEnum,
    TimeModeEnum,
    TimeUnitEnum,
    TimeRelativeEnum
} from './types'
import { v4 as uuidv4 } from 'uuid'

export function getDefaultListConfig() {
    return {
        id: uuidv4(), // 唯一标识
        title: null as string | null, // 名称
        cycle: TimeCycleEnum.Year, // 周期
        date: null as string | null, // 日期
        dateRange: [] as string[], // 日期范围
        count: 1, // 数量
        unit: TimeUnitEnum.Year, // 单位
        completionCycle: false // 完成周期，表示是否是完成周期，如 完成月 完成周 完成天 完成年
    }
}

export function getDefaultModel() {
    return {
        mode: TimeModeEnum.List,
        relatedPanel: null as { id: string; isDefault: boolean }[] | null, // 关联面板
        /* --- 组件一的配置 --- */
        listConfig: [] as TimeListItemType[], // 列表配置
        defaultTab: null as string | null, // 默认选中的tab
        /* --- 组件二的配置 --- */
        count: 1, // 数量
        type: TimeRelativeEnum.Quarter, // 单位
        defaultDate: null as string | null, // 默认选中的日期
        isDefaultSelect: false, // 是否默认选中
        /* --- 样式配置 --- */
        tabCount: 4, // 显示的tab数量
        isFull: true, // 是否铺满
        isAdaptive: false, // 是否自适应
        horizontalAlign: 'left', // 横向对齐方式
        verticalAlign: 'top', // 纵向对齐方式
        textSize: 12, // 文字大小
        textBold: false, // 文字是否加粗
        textSelectedBold: false, // 选中文字是否加粗
        textColor: '#1B1D1F', // 文字颜色
        textSelectedColor: '#FFFFFF', // 选中文字颜色
        borderRadius: 2, // 边框圆角
        bgColor: '#F6F6F6', // 背景颜色
        bgSelectedColor: '#4166FF', // 选中背景颜色
        /* --- 输入框配置 --- */
        inputBgColor: '#E2E4F0', // 输入框背景颜色
        inputTextColor: '#1B1D1F' // 输入框文字颜色
    }
}

export const relativeUnitMap: Record<TimeUnitEnum, string> = {
    [TimeUnitEnum.Year]: 'y',
    [TimeUnitEnum.Month]: 'M',
    [TimeUnitEnum.Week]: 'w',
    [TimeUnitEnum.Day]: 'd'
} as const
