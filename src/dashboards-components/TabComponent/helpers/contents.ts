import { TabDirection, TabItemType, TabStyleEnum } from './types'
import { v4 as uuidv4 } from 'uuid'

export function getDefaultTabItem() {
    return {
        id: uuidv4(), // 唯一标识
        title: null as string | null, // 名称
        showPanelList: [] as string[], // 显示的面板列表
        hidePanelList: [] as string[], // 隐藏的面板列表
        showIcon: false, // 是否显示图标
        selectedIcon: null as string | null, // 选中图标
        unselectedIcon: null as string | null // 未选中图标
    }
}

export function getDefaultModel() {
    return {
        tabList: [] as TabItemType[], // tab 列表
        tabStyle: TabStyleEnum.Line, // 默认样式
        defaultSelectTab: '', // 默认选中的tab

        /* --- 通用配置 --- */
        direction: TabDirection.Horizontal, // 方向
        autoLayout: true, // 是否自适应布局
        width: 300, // tab的宽度
        height: 36, // tab的高度
        tabCount: 4, // 显示的tab数量
        isFull: true, // 是否铺满
        isAdaptive: false, // 是否自适应
        horizontalAlign: 'left' as 'left' | 'center' | 'right', // 横向对齐方式
        verticalAlign: 'top' as 'top' | 'center' | 'bottom', // 纵向对齐方式
        textAlign: 'left' as 'left' | 'center' | 'right', // 文字对齐方式
        textWidth: 100, // 文字宽度
        textWidthAuto: true, // 文字宽度是否自适应
        textSize: 12, // 文字大小
        textBold: false, // 文字是否加粗
        textSelectedBold: false, // 选中文字是否加粗
        textColor: '#1B1D1F', // 文字颜色
        textSelectedColor: '#4166FF', // 选中文字颜色
        iconSize: 12, // 图标大小
        iconPosition: 'left' as 'left' | 'right' | 'top' | 'bottom', // 图标位置

        /* --- 线条 tab 的配置 --- */
        lineTabConfig: {
            lineWidth: 2, // 线条宽度
            lineColor: '#4166FF' // 线条颜色
        },

        /* --- 分组 tab 的配置 --- */
        groupTabConfig: {
            borderWidth: 1, // 边框宽度
            borderColor: '#E2E4F0', // 边框颜色
            borderSelectedColor: '#4166FF', // 选中边框颜色
            bgColor: '#FFFFFF', // 背景颜色
            bgSelectedColor: '#FFFFFF', // 选中背景颜色
            borderRadius: 4, // 边框圆角
            fullBorderRadius: false // 是否纯圆角
        },

        /* --- 分段 tab 的配置 --- */
        segmentedTabConfig: {
            bgColor: '#F6F6F6', // 背景颜色
            bgSelectedColor: '#4166FF', // 选中背景颜色
            borderRadius: 2, // 边框圆角
            fullBorderRadius: false // 是否纯圆角
        }
    }
}
