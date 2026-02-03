import { dayjs } from 'element-plus'
import { InfluxAggUnit, InfluxEditMode, QueryListItem } from './types'
import { timeUnitOptions } from './contents'

// 定义时间单位等级
export const timeUnitLevelArr = timeUnitOptions.map(v => v.value)
// 格式化 InfluxDB 聚合时间
export function formatInfluxAggTime(timeRange: string[], sqlForm?: QueryListItem[]) {
    if (!timeRange?.length || timeRange?.length < 2) {
        return { aggTime: 10, timeUnit: InfluxAggUnit.Minute }
    }
    // 判断时间范围是否是 30 天内
    const start = dayjs(timeRange[0])
    const end = dayjs(timeRange[1])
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
    // 如果有 sqlForm, 则更新时间粒度
    if (sqlForm?.length) {
        sqlForm.forEach(v => {
            if (v.mode === InfluxEditMode.Form) {
                const currentLevel = timeUnitLevelArr.indexOf(v.form.timeUnit)
                const newLevel = timeUnitLevelArr.indexOf(timeUnit)
                // 如果当前时间粒度小于新的时间粒度，则更新时间粒度，防止逆向更改
                if (
                    currentLevel < newLevel ||
                    (currentLevel === newLevel && +v.form.time < +aggTime)
                ) {
                    v.form.timeUnit = timeUnit
                    v.form.time = `${aggTime}`
                }
            }
        })
    }
    return { aggTime, timeUnit }
}
