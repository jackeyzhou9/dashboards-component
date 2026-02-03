import dayjs from 'dayjs'
import { getDefaultHistoryItem } from './contents'

/** 历史记录 */
export interface HistoryList {
    id: string // 唯一标识
    name: string // 名称
}

/** 历史记录 */
export type HistoryItem = HistoryList & ReturnType<typeof getDefaultHistoryItem>

/** 图表类型 */
export enum InfluxChartCategory {
    Line = 'line',
    Bar = 'bar',
    Table = 'table'
}

/** 可选时间间隔 */
export enum InfluxTimeInterval {
    Minute15 = '15m',
    Minute30 = '30m',
    Hour1 = '1h',
    Hour3 = '3h',
    Hour6 = '6h',
    Hour12 = '12h',
    Hour24 = '24h',
    Date2 = '2d',
    Date7 = '7d',
    Date30 = '30d'
}
/** 时间间隔映射 */
export const InfluxTimeIntervalMap = {
    [InfluxTimeInterval.Minute15]: () => [dayjs().subtract(15, 'minute'), dayjs()],
    [InfluxTimeInterval.Minute30]: () => [dayjs().subtract(30, 'minute'), dayjs()],
    [InfluxTimeInterval.Hour1]: () => [dayjs().subtract(1, 'hour'), dayjs()],
    [InfluxTimeInterval.Hour3]: () => [dayjs().subtract(3, 'hour'), dayjs()],
    [InfluxTimeInterval.Hour6]: () => [dayjs().subtract(6, 'hour'), dayjs()],
    [InfluxTimeInterval.Hour12]: () => [dayjs().subtract(12, 'hour'), dayjs()],
    [InfluxTimeInterval.Hour24]: () => [dayjs().subtract(24, 'hour'), dayjs()],
    [InfluxTimeInterval.Date2]: () => [dayjs().subtract(2, 'day'), dayjs()],
    [InfluxTimeInterval.Date7]: () => [dayjs().subtract(7, 'day'), dayjs()],
    [InfluxTimeInterval.Date30]: () => [dayjs().subtract(30, 'day'), dayjs()]
}

/** 时间配置 */
export enum TimeConfigCategory {
    Custom = 'Custom',
    Relative = 'Relative'
}
export interface PorpertyObj {
    key: string
    type: string
}
export interface RanksType {
    rows?: PorpertyObj[]
    columns?: PorpertyObj[]
    valueList?: PorpertyObj[]
}
