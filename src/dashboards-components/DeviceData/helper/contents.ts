import { QueryListItem } from '../components/QueryForm/helpers/types'
import { InfluxChartCategory, InfluxTimeInterval } from './types'
import { v4 as uuidv4 } from 'uuid'

/** 图表模式 */
export const chartModeOptions = [
    { label: 'lineChart', value: InfluxChartCategory.Line },
    { label: 'barChart', value: InfluxChartCategory.Bar },
    { label: 'list', value: InfluxChartCategory.Table }
] as const

/** 时间间隔 */
export const lastTimeOptions = [
    { label: 'lastFifteenMinutes', value: InfluxTimeInterval.Minute15 },
    { label: 'lastThirtyMinutes', value: InfluxTimeInterval.Minute30 },
    { label: 'pastHour', value: InfluxTimeInterval.Hour1 },
    { label: 'pastThreeHour', value: InfluxTimeInterval.Hour3 },
    { label: 'pastSixHour', value: InfluxTimeInterval.Hour6 },
    { label: 'pastTwelveHour', value: InfluxTimeInterval.Hour12 },
    { label: 'pastTwentyFourHour', value: InfluxTimeInterval.Hour24 },
    { label: 'pastTwoDays', value: InfluxTimeInterval.Date2 },
    { label: 'pastSevenDays', value: InfluxTimeInterval.Date7 },
    { label: 'pastThirtyDays', value: InfluxTimeInterval.Date30 }
] as const

// 获取默认历史记录
export function getDefaultHistoryItem() {
    return {
        id: uuidv4(),
        name: '',
        chartType: InfluxChartCategory.Line,
        timeRange: [] as string[],
        lastTime: InfluxTimeInterval.Minute15,
        useCustomTime: false,
        sqlForm: [] as QueryListItem[]
    }
}
