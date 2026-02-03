/** 布局基础信息 */
export interface LayoutItemRequired {
    /** 宽度 */
    w: number
    /** 高度 */
    h: number
    /** x轴位置 */
    x: number
    /** y轴位置 */
    y: number
    /** 层级 */
    z: number
    /** id */
    id: string
}

/** 布局项 */
export interface LayoutItem extends LayoutItemRequired {
    /** 最小宽度 */
    minW?: number
    /** 最小高度 */
    minH?: number
    /** 最大宽度 */
    maxW?: number
    /** 最大高度 */
    maxH?: number
    /** 是否可拖动 */
    isDraggable?: boolean
    /** 是否可调整大小 */
    isResizable?: boolean
    /** 是否隐藏 */
    hide?: boolean
    /** 状态，用作特殊处理 */
    status?: 'hide' | 'show'
}

export interface BaseEventHandlerParams {
    id: string
    x: number
    y: number
    h: number
    w: number
    event: MouseEvent | null
}

export interface DragEventHandlerParams extends BaseEventHandlerParams {
    type: 'dragmove' | 'dragstart' | 'dragend'
    diffX?: number
    diffY?: number
}

export interface ResizeEventHandlerParams extends BaseEventHandlerParams {
    type: 'resizemove' | 'resizestart' | 'resizeend'
}
