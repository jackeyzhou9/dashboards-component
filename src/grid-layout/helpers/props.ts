import { CSSProperties, PropType } from 'vue'
import { LayoutItem } from './types'

/** 布局属性 */
export const layoutProps = {
    // 是否适配
    autoSize: {
        type: Boolean,
        default: false
    },
    // 宽度
    width: {
        type: Number,
        required: true
    },
    // 高度
    height: {
        type: Number,
        required: true
    },
    // 是否可拖拽
    isDraggable: {
        type: Boolean,
        default: true
    },
    // 是否可调整大小
    isResizable: {
        type: Boolean,
        default: true
    },
    // 表示栅格中的元素在拖拽时是否绑定在容器中
    isBounded: {
        type: Boolean,
        default: false
    },
    // 是否可编辑
    isEdit: {
        type: Boolean,
        default: true
    },
    // 布局信息
    layout: {
        type: Array as PropType<LayoutItem[]>,
        required: true
    },
    // 选中的布局项
    selectedKeys: {
        type: Array as PropType<string[]>,
        default: () => []
    },
    // 内容区样式
    contentWarpStyle: {
        type: Object as PropType<CSSProperties>,
        default: null
    }
}

/** 布局子项属性 */
export const layoutItemProps = {
    // 是否可拖拽
    isDraggable: {
        type: Boolean,
        default: null
    },
    // 是否可调整大小
    isResizable: {
        type: Boolean,
        default: null
    },
    // 是否编辑
    isEdit: {
        type: Boolean,
        default: null
    },
    // 是否缩放
    isScale: {
        type: Boolean,
        default: false
    },
    // 是否隐藏
    hide: {
        type: Boolean,
        default: false
    },
    /** 状态，用作特殊处理 */
    status: {
        type: String as PropType<'hide' | 'show'>
    },
    // 最小高
    minH: {
        type: Number,
        default: 1
    },
    // 最小宽
    minW: {
        type: Number,
        default: 1
    },
    // 最大高
    maxH: {
        type: Number,
        default: Infinity
    },
    // 最大宽
    maxW: {
        type: Number,
        default: Infinity
    },
    // x轴位置
    x: {
        type: Number,
        required: true
    },
    // y轴位置
    y: {
        type: Number,
        required: true
    },
    // 宽度
    w: {
        type: Number,
        required: true
    },
    // 高度
    h: {
        type: Number,
        required: true
    },
    // id
    id: {
        type: String,
        required: true
    },
    // 层级
    z: {
        type: Number,
        default: 0
    },
    // 拖动属性
    dragOption: {
        type: Object,
        default: () => ({})
    },
    // 调整大小属性
    resizeOption: {
        type: Object,
        default: () => ({})
    },
    // 表示栅格元素中哪些子元素无法触发拖拽事件
    dragIgnoreFrom: {
        type: String,
        default: 'a, button'
    },
    // 表示栅格元素中哪些子元素可以触发拖拽事件
    dragAllowFrom: {
        type: String,
        default: '.vgl-item__drag-item'
    },
    // 表示栅格元素中哪些子元素无法触发缩放事件
    resizeIgnoreFrom: {
        type: String,
        default: 'a, button'
    },
    // 强制栅格元素在缩放时保持其纵横比
    preserveAspectRatio: {
        type: Boolean,
        default: false
    },
    // 自定义样式
    customStyle: {
        type: Object,
        default: () => ({})
    }
}
