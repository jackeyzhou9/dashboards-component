import { getDefaultListConfig, getDefaultModel } from './contents'

// 时间选择器 - 选择器模式
export enum TimeModeEnum {
    List = 'list',
    Cycle = 'cycle'
}
// 时间选择器 - 时间周期
export enum TimeCycleEnum {
    Year = 'year',
    Month = 'month',
    Date = 'date',
    Custom = 'custom',
    Relative = 'relative'
}
// 时间选择器 - 时间单位
export enum TimeUnitEnum {
    Year = 'year',
    Month = 'month',
    Week = 'week',
    Day = 'day'
}
// 时间选择器 - 年、季度、月份
export enum TimeRelativeEnum {
    Year = 'year',
    Quarter = 'quarter',
    Month = 'month'
}

// 时间选择器 - 时间列表
export type TimeListItemType = ReturnType<typeof getDefaultListConfig>
/** 时间组件的配置 */
export type TimeComponentOptionsType = ReturnType<typeof getDefaultModel>
