import { getEventDefaultItem } from './contents'

/** 面板点击事件列表项 */
export type PanelClickEventItemType = ReturnType<typeof getEventDefaultItem>

/** 面板点击事件类型 */
export enum PanelClickEventTypeEnum {
    /** 面板显示/隐藏 */
    PanelShowHide = 'panelShowHide',
    /** IOT 控制 */
    IotControl = 'iotControl',
    /** 数据类型 控制 */
    DataControl = 'dataControl'
}
