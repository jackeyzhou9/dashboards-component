export interface BaseInfoType {
    name: string
    describe: string
    path: string
}

export interface GlobalConfigType {
    borderRadius: number
    borderWidth: number
    backgroundColor: string
    borderStyle: string
    borderColor: string
    titleColor: string
    titleBarColor: string
    contentColor: string
    disableScrollBars: boolean
    width: number
    height: number
}

export interface PanelConfigType {
    borderStyle: string
    borderColor: string
    borderWidth: number
    borderRadius: number
    titleStyleVisible: boolean
    titleColor: string
    titleBarColor: string
    contentColor: string
    titleTextSize: number
    titleIsBold: boolean
    x: number
    y: number
    w: number
    h: number
}

export interface DirConfigType {
    x: number
    y: number
    w: number
    h: number
}

export interface PanelBaseInfoType {
    name: string
    describe: string
}

export interface SizeInfoType {
    width: number
    height: number
}

export interface PositionInfoType {
    x: number
    y: number
    w: number
    h: number
}
