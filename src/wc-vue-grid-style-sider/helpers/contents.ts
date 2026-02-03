import BaseIcon from '@/wc-vue-grid-style-sider/icons/base-icon.svg'
import GlobalIcon from '@/wc-vue-grid-style-sider/icons/global-icon.svg'
import PanelIcon from '@/wc-vue-grid-style-sider/icons/panel-icon.svg'

export const titleMap = {
    baseInfo: { icon: BaseIcon, title: '基本信息', key: 'baseInfo' },
    global: { icon: GlobalIcon, title: '全局配置', key: 'globalConfig' },
    panel: { icon: PanelIcon, title: '样式配置', key: 'styleConfig' },
    dir: { icon: GlobalIcon, title: '文件夹配置', key: 'dirConfig' }
}

export const borderStyleOptions = [
    { value: 'solid', label: 'solid' },
    { value: 'dotted', label: 'dotted' },
    { value: 'double', label: 'double' },
    { value: 'dashed', label: 'dashed' },
    { value: 'inset', label: 'inset' },
    { value: 'outset', label: 'outset' },
    { value: 'ridge', label: 'ridge' },
    { value: 'none', label: 'none' }
]

// 默认全局配置
export const DEFAULT_GLOBAL_CONFIG = () => ({
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'solid',
    backgroundColor: 'rgba(246, 247, 251, 1)',
    borderColor: 'rgba(226, 228, 240, 1)',
    titleColor: 'rgba(27, 29, 31, 1)',
    titleBarColor: 'rgba(255, 255, 255, 1)',
    contentColor: 'rgba(255, 255, 255, 1)',
    disableScrollBars: false,
    width: NaN,
    height: NaN
})

// 默认面板配置
export const DEFAULT_PANEL_CONFIG = () => ({
    name: '',
    describe: '',
    borderRadius: 10,
    borderWidth: 1,
    titleStyleVisible: true,
    borderStyle: 'solid',
    borderColor: 'rgba(226, 228, 240, 1)',
    titleColor: 'rgba(27, 29, 31, 1)',
    titleBarColor: 'rgba(255, 255, 255, 1)',
    contentColor: 'rgba(255, 255, 255, 1)',
    active: false,
    titleIsBold: false,
    titleTextSize: 12,
    x: null,
    y: null,
    w: null,
    h: null
})

// 默认文件夹配置
export const DEFAULT_DIR_CONFIG = () => ({
    x: null,
    y: null,
    w: null,
    h: null
})

// 背景颜色预制列表
export const BACKGROUND_COLOR_LIST = [
    '',
    'rgba(255, 255, 255, 1)',
    'rgba(246, 247, 251, 1)',
    'rgba(239, 239, 239, 1)',
    'rgba(18, 18, 18, 1)'
]

// 边框颜色预制列表
export const BORDER_COLOR_LIST = [
    '',
    'rgba(226, 228, 240, 1)',
    'rgba(216, 216, 216, 1)',
    'rgba(65, 102, 255, 1)',
    'rgba(87, 87, 87, 1)'
]

// 标题栏颜色预制列表
export const TITLE_BAR_COLOR_LIST = [
    '',
    'rgba(255, 255, 255, 1)',
    'rgba(250, 251, 254, 1)',
    'rgba(246, 248, 255, 1)',
    'rgba(42, 42, 42, 1)'
]

// 标题颜色预制列表
export const TITLE_COLOR_LIST = [
    'rgba(255, 255, 255, 1)',
    'rgba(200, 202, 216, 1)',
    'rgba(65, 102, 255, 1)',
    'rgba(134, 139, 145, 1)',
    'rgba(27, 29, 31, 1)'
]

// 内容颜色预制列表
export const CONTENT_COLOR_LIST = [
    '',
    'rgba(255, 255, 255, 1)',
    'rgba(245, 246, 249, 1)',
    'rgba(65, 102, 255, 1)',
    'rgba(29, 29, 29, 1)'
]
