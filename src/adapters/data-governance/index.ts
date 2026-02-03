/**
 * Data governance helper index stub
 */
import dayjs, { Dayjs } from 'dayjs'
import { aggTimeUnitOptions, InfluxAggUnit } from './contents'

export * from './contents'

// 定义时间单位等级
export const timeUnitLevelArr = aggTimeUnitOptions.map(v => v.value)

// 格式化 InfluxDB 聚合时间
export function formatInfluxAggTime(timeRange: (string | Dayjs)[]) {
    const start = dayjs(timeRange[0])
    const end = dayjs(timeRange[1] || new Date())
    const diff = end.diff(start, 'day')
    
    let aggTime = 10
    let timeUnit = InfluxAggUnit.Minute
    
    // 30 天内, 10 分钟
    if (diff <= 30) {
        aggTime = 10
        timeUnit = InfluxAggUnit.Minute
    }
    // 90 天内, 1 小时
    else if (diff <= 90) {
        aggTime = 1
        timeUnit = InfluxAggUnit.Hour
    }
    // 大于 90 天, 1 天
    else {
        aggTime = 1
        timeUnit = InfluxAggUnit.Date
    }
    return { aggTime, timeUnit }
}

