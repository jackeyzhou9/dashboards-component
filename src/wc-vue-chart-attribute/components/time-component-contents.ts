
import { TimeModeEnum, TimeCycleEnum, TimeUnitEnum } from './time-component-types'

export const getDefaultListConfig = () => ({
    id: Date.now().toString(),
    title: '',
    cycle: TimeCycleEnum.Year,
    date: null,
    dateRange: [],
    count: 1,
    unit: TimeUnitEnum.Year,
    completionCycle: false
})

export const getDefaultModel = () => ({
    mode: TimeModeEnum.List,
    listConfig: [],
    count: 1,
    type: 'year',
    defaultDate: null,
    isDefaultSelect: false,
    tabCount: 5,
    isAdaptive: false,
    isFull: false,
    horizontalAlign: 'left',
    verticalAlign: 'top',
    textSize: 14,
    textSelectedColor: '#333',
    textSelectedBold: false,
    textColor: '#666',
    textBold: false,
    bgSelectedColor: '#fff',
    bgColor: '#f0f0f0',
    borderRadius: 4,
    inputBgColor: '#fff',
    inputTextColor: '#333',
    defaultTab: null
})
