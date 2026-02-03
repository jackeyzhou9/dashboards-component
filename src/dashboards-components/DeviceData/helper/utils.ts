import { InfluxAggFunc, InfluxAggUnit } from '../components/QueryForm/helpers/types'
import { HistoryItem, TimeConfigCategory } from './types'

// 本地数据转远程数据
export function formToRemoteData(detail: HistoryItem | null, name: string) {
    if (!detail || !name) return null
    return {
        name,
        config: {
            chartCategory: detail.chartType,
            timeConfig: {
                category: detail.useCustomTime
                    ? TimeConfigCategory.Custom
                    : TimeConfigCategory.Relative,
                startTime: detail.timeRange?.[0] || undefined,
                endTime: detail.timeRange?.[1] || undefined,
                interval: detail.lastTime || undefined
            },
            filterList:
                detail.sqlForm?.map(v => {
                    const formData = v.form
                    return {
                        uuid: v.uuid,
                        deviceList: formData.deviceList || [],
                        instructionList: formData.instructionList || [],
                        name: v.name,
                        editMode: v.mode,
                        query: v.query,
                        extension: v.extension || {},
                        aggregateConfig: {
                            every: Number(formData.time) || 10,
                            unit: formData.timeUnit || InfluxAggUnit.Minute,
                            func: formData.aggFunc || InfluxAggFunc.Max,
                            createEmpty: formData.createEmpty || false
                        },
                        encoder: v.encoder || undefined
                    }
                }) || []
        }
    }
}

// 远程数据转本地数据
export function remoteToFormData(detail: any): HistoryItem | null {
    if (!detail) return null
    const config = detail?.config
    const timeConfig = config?.timeConfig
    const useCustomTime = timeConfig?.category === TimeConfigCategory.Custom
    return {
        id: detail.id,
        name: detail.name,
        chartType: config?.chartCategory,
        useCustomTime,
        timeRange: useCustomTime
            ? [timeConfig?.startTime, timeConfig?.endTime].filter(Boolean)
            : [],
        lastTime: timeConfig.interval,
        sqlForm:
            config?.filterList?.map(v => {
                return {
                    uuid: v.uuid,
                    name: v.name,
                    mode: v.editMode,
                    query: v.query,
                    encoder: v.encoder,
                    extension: v.extension || {},
                    form: {
                        deviceList: v.deviceList,
                        instructionList: v.instructionList,
                        time: v.aggregateConfig?.every,
                        timeUnit: v.aggregateConfig?.unit,
                        aggFunc: v.aggregateConfig?.func,
                        createEmpty: v.aggregateConfig?.createEmpty
                    }
                }
            }) || []
    }
}

// 比较两个对象是否相等
export function isEqual(a: any, b: any) {
    // 两个对象的类型不同
    if (typeof a !== typeof b) return false
    // a不是对象
    if (typeof a !== 'object') return a === b
    // a是数组
    if (Array.isArray(a) && Array.isArray(b)) {
        return a.length === b.length && a.every((v, i) => isEqual(v, b[i]))
    }
    // a是对象
    if (Object.keys(a).length !== Object.keys(b).length) return false
    return Object.keys(a).every(k => isEqual(a[k], b[k]))
}
import { message } from 'ant-design-vue'
// 编码器格式化代码
export const encoderData = (t, functionCode: string, dataSource: unknown[]) => {
    let data: unknown[] | undefined = undefined
    try {
        const format = new Function('data', functionCode || '')
        data = format(dataSource)
        if (!Array.isArray(data)) {
            data = undefined
            message.warning(t('theReturnTypeMustBeAnArray'))
        }
    } catch (err) {
        console.log(err)
        data = undefined
        message.error(t('pleaseEnterTheCorrectCode'))
    }
    return data
}
// 找到前十条对象的keys
export const getPropertyListKeys = list => {
    const keys = Object.keys(list?.[0] || {})
    // 循环找十次看看能不能找不到不同的key
    for (let index = 0; index < Math.min(list.length, 10); index++) {
        const element = Object.keys(list[index] || {})
        element.forEach(element => {
            if (keys.every(ele => ele !== element)) {
                keys.push(element)
            }
        })
    }
    return keys
}
