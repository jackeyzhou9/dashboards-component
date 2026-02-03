
export enum TabDirection {
    Horizontal = 'horizontal',
    Vertical = 'vertical'
}

export enum TabStyleEnum {
    Line = 'line',
    Group = 'group',
    Segmented = 'segmented'
}

export interface TabItemType {
    id: string
    title: string
    showIcon?: boolean
    selectedIcon?: string
    unselectedIcon?: string
    [key: string]: any
}

export interface TabComponentOptionsType {
    tabStyle: TabStyleEnum
    direction: TabDirection
    autoLayout: boolean
    tabCount: number
    isAdaptive: boolean
    isFull: boolean
    width: number
    height: number
    horizontalAlign: string
    verticalAlign: string
    textAlign: string
    textWidth: number
    textWidthAuto: boolean
    textSize: number
    textSelectedColor: string
    textSelectedBold: boolean
    textColor: string
    textBold: boolean
    iconSize: number
    iconPosition: string
    lineTabConfig: {
        lineWidth: number
        lineColor: string
    }
    groupTabConfig: {
        borderWidth: number
        borderSelectedColor: string
        borderColor: string
        bgSelectedColor: string
        bgColor: string
        borderRadius: number
        fullBorderRadius: boolean
    }
    segmentedTabConfig: {
        borderRadius: number
        fullBorderRadius: boolean
        bgSelectedColor: string
        bgColor: string
    }
    [key: string]: any
}
