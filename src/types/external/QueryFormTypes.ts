import { getDefaultFormState, getDefaultQuery } from './contents'
/** 查询模式 */
export enum InfluxEditMode {
    Form = 'form',
    Query = 'query'
}

/** 聚合时间单位 */
export enum InfluxAggUnit {
    Minute = 'm',
    Hour = 'h',
    Date = 'd',
    Month = 'mo',
    Year = 'y'
}

/** 聚合方法 */
export enum InfluxAggFunc {
    Max = 'max',
    Min = 'min',
    Mean = 'mean',
    Spread = 'spread',
    First = 'first',
    Last = 'last'
}

/** 查询语句表单 */
export type QueryListItem = ReturnType<typeof getDefaultQuery>

/** 表单数据 */
export type FormStateType = ReturnType<typeof getDefaultFormState>
