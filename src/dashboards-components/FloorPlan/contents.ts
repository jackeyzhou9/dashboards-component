const iconMap = {}
const iconSelectMap = {}
const ignore = ['disabled']
const modules = import.meta.glob('./icons/pointIcons/*.svg', { eager: true })
Object.keys(modules).forEach(key => {
    const fileName = key.match(/\.\/icons\/pointIcons\/(.*)\.svg$/)?.[1] || ''
    const isRed = fileName.endsWith('_red')
    const name = toHump(fileName.replace(/_red$/, ''))
    if (ignore.includes(name)) return
    if (isRed) {
        iconSelectMap[name] = { fileName }
    } else {
        iconMap[name] = { fileName }
    }
})

// 横线转换为驼峰
function toHump(name: string) {
    return name.replace(/\-(\w)/g, (_all: string, letter: string) => letter.toUpperCase())
}

// 获取图标路径
function getIconUrl(fileName: string) {
    return new URL(`./icons/pointIcons/${fileName}.svg`, import.meta.url)?.href || ''
}

// 点图标列表
export const POINT_ICON_LIST = Object.keys(iconMap).map(key => {
    return {
        label: key,
        value: iconMap[key].fileName,
        selectUrl: getIconUrl(iconSelectMap[key].fileName),
        url: getIconUrl(iconMap[key].fileName),
        disabledUrl: getIconUrl('disabled')
    }
})

// 默认点图标
export const DEFAULT_POINT_ICON = POINT_ICON_LIST[0].url

// 默认点图标
export const DEFAULT_POINT_ICON_KEY = 'circular'

// 报警规则
export const ALARM_RULES = ['=', '>', '<', '>=', '<=']

// 报警颜色预设
export const ALARM_COLORS = ['#FFB65D', '#FF7D00', '#F76560', '#F53F3F', '#CB2634', '#A1151E']

// 点类型
// export enum PointCategory {
//     Device = 0,
//     ControlPanel = 1,
//     Gateway = 2,
//     File = 3
// }
