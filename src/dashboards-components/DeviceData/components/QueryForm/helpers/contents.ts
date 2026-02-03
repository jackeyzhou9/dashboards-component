import { FormStateType, InfluxAggFunc, InfluxAggUnit, InfluxEditMode } from './types'
import { v4 as uuidv4 } from 'uuid'

// 时间单位
export const timeUnitOptions = [
    { value: InfluxAggUnit.Minute, label: 'minute' },
    { value: InfluxAggUnit.Hour, label: 'hour' },
    { value: InfluxAggUnit.Date, label: 'day' },
    { value: InfluxAggUnit.Month, label: 'month' },
    { value: InfluxAggUnit.Year, label: 'year' }
]

// 聚合方法
export const aggFuncOptions = [
    { value: InfluxAggFunc.Max, label: 'maximumValue' },
    { value: InfluxAggFunc.Min, label: 'minimumValue' },
    { value: InfluxAggFunc.Mean, label: 'averageValue' },
    { value: InfluxAggFunc.Spread, label: 'maximumMinusMinimumValue' },
    { value: InfluxAggFunc.First, label: 'theFirstNonNullValue' },
    { value: InfluxAggFunc.Last, label: 'theLastNonNullValue' }
]

// 获取默认表单数据
export function getDefaultFormState() {
    return {
        time: '10',
        deviceList: [] as string[],
        instructionList: [] as string[],
        timeUnit: InfluxAggUnit.Minute,
        aggFunc: InfluxAggFunc.Max,
        createEmpty: false
    }
}

// 获取默认查询
export function getDefaultQuery() {
    return {
        uuid: uuidv4(),
        name: '',
        query: '',
        encoder: '',
        form: getDefaultFormState() as FormStateType,
        mode: InfluxEditMode.Form,
        extension: {} as any,
        __IS_ERROR__: false
    }
}
