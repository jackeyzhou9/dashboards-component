
export enum TimeModeEnum {
    List = 'list',
    Cycle = 'cycle'
}

export enum TimeCycleEnum {
    Year = 'year',
    Month = 'month',
    Date = 'date',
    Custom = 'custom',
    Relative = 'relative'
}

export enum TimeUnitEnum {
    Year = 'year',
    Month = 'month',
    Week = 'week',
    Day = 'day'
}

export enum TimeRelativeEnum {
    Year = 'year',
    Quarter = 'quarter',
    Month = 'month'
}

export interface TimeListItemType {
    id: string
    title: string
    cycle: TimeCycleEnum
    date?: string | null
    dateRange?: string[]
    count?: number
    unit?: TimeUnitEnum
    completionCycle?: boolean
    [key: string]: any
}

export interface TimeComponentOptionsType {
    mode: TimeModeEnum
    listConfig: TimeListItemType[]
    count?: number
    type?: TimeRelativeEnum
    defaultDate?: string | null
    isDefaultSelect?: boolean
    tabCount?: number
    isAdaptive?: boolean
    isFull?: boolean
    horizontalAlign?: string
    verticalAlign?: string
    textSize?: number
    textSelectedColor?: string
    textSelectedBold?: boolean
    textColor?: string
    textBold?: boolean
    bgSelectedColor?: string
    bgColor?: string
    borderRadius?: number
    inputBgColor?: string
    inputTextColor?: string
    defaultTab?: string | null
    [key: string]: any
}
