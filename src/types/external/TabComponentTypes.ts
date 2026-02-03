import { getDefaultModel, getDefaultTabItem } from './contents'

export enum TabDirection {
    Horizontal = 'horizontal', // 水平
    Vertical = 'vertical' // 垂直
}
export enum TabStyleEnum {
    Line = 'line',
    Group = 'group',
    Segmented = 'segmented'
}

export type TabItemType = ReturnType<typeof getDefaultTabItem>

/** tab 组件的配置 */
export type TabComponentOptionsType = ReturnType<typeof getDefaultModel>
