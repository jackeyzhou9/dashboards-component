import type { ModelType, GlobalConfigType } from '../types'

/** 忽略缩放的类型列表 */
export const ignoreScale: ModelType[] = [
    'none',
    'floor_plan',
    'bar_chart',
    'timeseries_panel',
    'gauge',
    'pie_chart',
    'bim_plan'
]

/** 数据版本 */
export const DATA_VERSION = '0.0.1'

/** 多语言配置 */
export const DASHBOARD_LANGUAGE = {
    en: {
        panelTips: 'Do you want to delete this panel[$1]',
        folderTips: 'Do you want to delete this folder[$1] and its contents',
        panel: 'Panel [$1]',
        warning: 'Warning',
        tips: 'Tips',
        addComponent: 'Add Component',
        addABlankComponent: 'Add a blank component',
        paste: 'Paste',
        export: 'Export',
        uploading: 'Uploading, please wait...',
        copySuccessful: 'Copy successful',
        copyAModuleFirst: 'Please copy a module first',
        idDoesNotExist: 'ID does not exist',
        unableToObtainLayoutInformation: 'Unable to obtain layout information',
        youCannotAddMultipleBlankComponents: 'You cannot add multiple blank components'
    },
    'zh-cn': {
        panelTips: '是否删除此面板[$1]',
        folderTips: '是否删除此文件夹[$1]及其内容',
        panel: '面板 [$1]',
        warning: '警告',
        tips: '提示',
        addComponent: '添加组件',
        addABlankComponent: '添加空白组件',
        paste: '粘贴',
        export: '导出',
        uploading: '正在上传，请稍候...',
        copySuccessful: '复制成功',
        copyAModuleFirst: '请先复制一个模块',
        idDoesNotExist: 'ID不存在',
        unableToObtainLayoutInformation: '无法获取布局信息',
        youCannotAddMultipleBlankComponents: '不能添加多个空白组件'
    },
    'zh-tw': {
        panelTips: '是否刪除此面板[$1]',
        folderTips: '是否刪除此文件夾[$1]及其內容',
        panel: '面板 [$1]',
        warning: '警告',
        tips: '提示',
        addComponent: '添加組件',
        addABlankComponent: '添加空白組件',
        paste: '粘貼',
        export: '導出',
        uploading: '正在上傳，請稍候...',
        copySuccessful: '複製成功',
        copyAModuleFirst: '請先複製一個模塊',
        idDoesNotExist: 'ID不存在',
        unableToObtainLayoutInformation: '無法獲取佈局信息',
        youCannotAddMultipleBlankComponents: '不能添加多個空白組件'
    }
}

/** 默认全局配置 */
export const DEFAULT_GLOBAL_CONFIG = (): GlobalConfigType => ({
    backgroundColor: '#f5f5f5',
    borderColor: '#e8e8e8',
    borderRadius: 4,
    borderStyle: 'solid',
    borderWidth: 1,
    contentColor: '#ffffff',
    titleColor: '#1b1d1f',
    titleBarColor: '#ffffff',
    disableScrollBars: false,
    width: 1920,
    height: 1080
})
