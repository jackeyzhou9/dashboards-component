/**
 * Data governance helper contents stub
 */

export enum InfluxAggUnit {
    Minute = '1m',
    Hour = '1h',
    Date = '1d',
    Month = '1mo',
    Year = '1y'
}

export enum InfluxAggFunc {
    Max = 'max',
    Min = 'min',
    Mean = 'mean',
    Spread = 'spread',
    First = 'first',
    Last = 'last'
}

// 聚合时间单位
export const aggTimeUnitOptions = [
    { value: InfluxAggUnit.Minute, label: 'minute' },
    { value: InfluxAggUnit.Hour, label: 'hour' },
    { value: InfluxAggUnit.Date, label: 'day' },
    { value: InfluxAggUnit.Month, label: 'month' },
    { value: InfluxAggUnit.Year, label: 'year' }
] as const

// 聚合方法
export const aggFuncOptions = [
    { value: InfluxAggFunc.Max, label: 'maximumValue' },
    { value: InfluxAggFunc.Min, label: 'minimumValue' },
    { value: InfluxAggFunc.Mean, label: 'averageValue' },
    { value: InfluxAggFunc.Spread, label: 'maximumMinusMinimumValue' },
    { value: InfluxAggFunc.First, label: 'theFirstNonNullValue' },
    { value: InfluxAggFunc.Last, label: 'theLastNonNullValue' }
] as const

