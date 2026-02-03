import { LegendOptionsType } from './types'

export const DefaultIcon = 'emptyCircle'
export const legendDefaultObj: {
    [key: string]: LegendOptionsType['lengendConfig']
} = {
    bottom: {
        left: 20,
        bottom: '1%',
        orient: 'horizontal'
    },
    right: {
        top: 20,
        right: '1%',
        orient: 'vertical'
    }
}
export const legendDefault = 'bottom'

// 默认线类型
export const lineTypeDefault = 'solid'
// 默认pie图
export const pieTypeDefault = 'base'
// 默认仪表盘
export const gaugeTypeDefault = 'base'
// 默认状态组件设置
export const statusTypeDefault = 'base'
// 默认状态组件对齐方式
export const justifyContentDefault = 'center'
// 默认状态组件的圆角
export const statusBgRadiusDefault = 10
// 默认状态组件的圆默认文本区域比例
export const StatusTextSizeDefault = 50
// 默认标签位置
export const labelPositionDefault = 'outside'
// 默认主题
export const themeTypeDefault = 'westeros'
// 默认背景图是配方式
export const bcLayoutDefault = 'contain'
// 默认字体大小
export const fontSizeDefault = 14
// 默认标题颜色
export const titleColoreDefault = '#868B91'
// 默认值颜色
export const ValueColorDefault = '#1B1D1F'
// 默认轴颜色
export const AxleColorDefault = '#eee'
// 自定义图表默认图形颜色
export const CusetomizeChartColor = '#4166ff'
// 自定义图表默认图形颜色
export const CusetomizeBgColor = '#f7f7f7'
// 自定义图表默认图形圆角
export const CusetomizeBgRadius = 12
// 自定义图表默认内容/标题对齐方式
export const CusetomizeContentJustification = 'left'
// 自定义图表默认字体大小
export const CusetomizeContentFontSize = 16
// 自定义图表默认标题大小
export const CusetomizeTitleFontSize = 16
// 表格内容对齐方式
export const TableTextAlignDefault = 'left'
//  图文状态组件的默认内容--------
// 图标默认大小
export const ImgAndText_IconSize = 30
// 上下对齐方式
export const ImgAndText_AlignUpAndDown = 'start'
// 左右对齐方式
export const ImgAndText_Justified = 'left'

export const getJustificationList = $t => {
    return [
        {
            value: 'left',
            label: $t('leftJustifying')
        },
        {
            value: 'center',
            label: $t('horizontallyCentered')
        },
        {
            value: 'right',
            label: $t('rightAlignment')
        }
    ]
}
export const formatDecimal = (number, decimalPlaces) => {
    // 将数字转换为字符串
    const str = number.toString()
    // 查找小数点的位置
    const decimalIndex = str.indexOf('.')
    // 如果 decimalPlaces 为 0，直接返回整数部分
    if (decimalPlaces === 0) {
        return str.split('.')[0] // 取小数点前的部分
    }
    // 如果存在小数点
    if (decimalIndex !== -1) {
        // 截取小数点后指定位数
        const truncatedStr = str.slice(0, decimalIndex + decimalPlaces + 1)
        // 计算当前小数位数
        const currentDecimalPlaces = truncatedStr.length - decimalIndex - 1
        // 如果小数位数不足，补零
        if (currentDecimalPlaces < decimalPlaces) {
            const zerosToAdd = decimalPlaces - currentDecimalPlaces
            return truncatedStr + '0'.repeat(zerosToAdd)
        }
        return truncatedStr
    }
    // 如果没有小数点且 decimalPlaces > 0，补零
    return `${str}.${'0'.repeat(decimalPlaces)}`
}
export const formatNumberRoundOff = (val, decimal, isRoundOff) => {
    if (isNaN(+decimal)) {
        decimal = 2
    }
    if (!val) {
        return val
    }
    if (isNaN(+val)) {
        return val
    }
    return isRoundOff
        ? decimal
            ? val.toFixed(decimal)
            : Math.round(val)
        : formatDecimal(val, decimal)
}
export const defaultPredefineColors = [
    '#ff4500',
    '#ff8c00',
    '#ffd700',
    '#90ee90',
    '#00ced1',
    '#1e90ff',
    '#c71585',
    'hsl(181, 100%, 37%)',
    'hsv(51, 100, 98)',
    'rgb(255, 120, 0)',
    '#c7158577',
    'rgba(255, 69, 0, 0.68)',
    'hsva(120, 40, 94, 0.5)',
    'hsla(209, 100%, 56%, 0.73)'
]
export const replateCreateEmpty = str => {
    return str.replace('createEmpty: false)', 'createEmpty: true)')
}
export const formatCreateEmptyData = data => {
    return data.map((ele: any) => ({
        ...ele,
        _value: ele._value ?? 0
    }))
}
export const commonWarningFormat = (list, currentValue) => {
    let obj = {}
    if (currentValue === '' || currentValue === undefined || currentValue === null) {
        return obj
    }
    list.forEach(ele => {
        if (ele.value !== '') {
            const endValueFlag = ele.endValue !== ''
            const value = isNaN(+ele.value) ? ele.value : +ele.value
            const endValue = isNaN(+ele.endValue) ? ele.endValue : +ele.endValue
            const curValue = isNaN(+currentValue) ? currentValue : +currentValue
            const commonSet = () => {
                obj = {
                    ...ele
                }
            }
            switch (ele.limit) {
                case '⊇':
                    if (endValueFlag && curValue >= value && curValue <= endValue) {
                        commonSet()
                    }
                    break
                case '⊄':
                    if (endValueFlag && (curValue < value || curValue > endValue)) {
                        commonSet()
                    }
                    break
                case '≠':
                    if (curValue !== value) {
                        commonSet()
                    }
                    break
                case '=':
                    if (curValue === value) {
                        commonSet()
                    }
                    break
                case '≤':
                    if (curValue <= value) {
                        commonSet()
                    }
                    break
                case '≥':
                    if (curValue >= value) {
                        commonSet()
                    }
                    break
            }
        }
    })
    return obj
}
