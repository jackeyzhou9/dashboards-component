// 字符串类型的开关

import * as fabric from 'fabric'
import { clearObject, clearGroupObject, scaleObject } from '@/lib/util'
import { translateColor } from '@/lib/colorFilter'
import {
    SwichStringColorPaths,
    SwitchStringDefaultStyle,
    SwichStringStyleType
} from '@/defaultCompData'
import { getI18n } from '../../control-device/segmenterControl2'

export const switchStringControl = async (element: any, self: any, instruct) => {
    scaleObject(element, self.zoom)
    // 经过颜色过滤器处理后的样式
    const newStyleObj: SwichStringStyleType = translateColor(
        element.filter,
        element.style,
        SwitchStringDefaultStyle,
        SwichStringColorPaths
    )

    const { id, left, top, height, scaleX, scaleY } = element
    // 需要根据 文字的宽度 来决定 整个边框的宽度
    // 所以先创建文字对象
    const { enumList } = getI18n(instruct, ['OFF', 'ON'])
    // 初始值
    const initValue = enumList[0]
    // 获取文字的最大宽度
    const textMaxWidth = calculateTheMaximumWidthOfTheText(enumList, element, 8)
    // 每个文字距离两边间距 的距离为 7
    const textPadding = 7
    // 竖线宽度
    const verticalLineWidth = 1
    const verticalLineHeight = 10
    // 总宽度
    const totalWidth =
        (textMaxWidth + textPadding * scaleX * 2) * enumList.length + verticalLineWidth * scaleX

    // 创建之前 先删除该组
    clearObject(self.canvas, `${id}_string_switch_group`)
    // 先创建一个组 组里可以 保存当前选中的文字
    const stringSwitchGroup = new fabric.Group([], {
        left: left,
        top: top,
        originX: 'center',
        originY: 'center',
        scaleX,
        scaleY
    })

    stringSwitchGroup.set({
        id: `${id}`,
        parentId: id,
        value: initValue
    })

    self.canvas.add(stringSwitchGroup)

    // 先清除
    clearGroupObject(stringSwitchGroup, `${id}_string_swich_rect`)
    // 首先绘制 外边框
    const stringSwichRect = new fabric.Rect({
        left: left,
        top: top,
        fill: '',
        stroke: newStyleObj.style.border.color,
        strokeWidth: 0.6 * scaleX,
        width: totalWidth,
        height: height * scaleX,
        rx: (height * scaleX) / 2, // 圆角的水平半径
        ry: (height * scaleX) / 2, // 圆角的垂直半径
        originX: 'center',
        originY: 'center',
        hoverCursor: 'default',
        moveCursor: 'default',
        id: `${id}_string_swich_rect`
    })
    stringSwitchGroup.add(stringSwichRect)

    // 画竖线
    for (let i = 0; i < enumList.length; i++) {
        // 计算每条竖线的 位置
        // 每个竖线的位置为 两个间隔加一个文字的宽度
        const lineLeft = left - totalWidth / 2 + (textMaxWidth + textPadding * scaleX * 2) * (i + 1)
        if (i < enumList.length - 1) {
            const lineKey = `${id}_string_swich_line_${enumList[i]}`
            // 先清除
            clearGroupObject(stringSwitchGroup, lineKey)
            const pathLine = new fabric.Line(
                [
                    lineLeft,
                    top - (verticalLineHeight * scaleX) / 2,
                    lineLeft,
                    top + (verticalLineHeight * scaleX) / 2
                ],
                {
                    stroke: newStyleObj.style.border.color,
                    strokeWidth: verticalLineWidth * scaleX,
                    id: lineKey
                }
            )

            stringSwitchGroup.add(pathLine)
        }

        // 计算文字的位置  每个文字的位置为 每个竖线的位置 - 一个间隔 - 文字宽度的一半
        const textLeft = lineLeft - textPadding * scaleX - textMaxWidth / 2
        clearGroupObject(stringSwitchGroup, `${id}_string_switch_text_${enumList[i]}`)
        const textObj = new fabric.IText(`${enumList[i]}`, {
            left: textLeft,
            top: top,
            fontSize: 8 * scaleX,
            fontFamily: 'PingFang',
            fill:
                initValue === enumList[i]
                    ? newStyleObj.content.value.selectTextColor
                    : newStyleObj.content.value.defaultTextColor,
            originX: 'center',
            originY: 'center',
            hoverCursor: 'pointer',
            moveCursor: 'default',
            id: `${id}_string_switch_text_${enumList[i]}`,
            value: enumList[i]
        })

        // 文字不能放在组内 不然不能点击
        stringSwitchGroup.add(textObj)
    }

    return stringSwitchGroup
}

// 计算文字最大的宽度
const calculateTheMaximumWidthOfTheText = (enumList, ele, fontSize) => {
    let maxWidth = 0
    enumList.forEach(item => {
        const levelText = new fabric.IText(String(item), {
            fontSize: fontSize * ele.scaleX,
            textAlign: 'center',
            fill: '',
            fontFamily: 'PingFang',
            originX: 'center',
            originY: 'center',
            left: ele.left,
            top: ele.top
        })
        const textRect = levelText.getBoundingRect()
        maxWidth = textRect.width > maxWidth ? textRect.width : maxWidth
    })

    return maxWidth
}
