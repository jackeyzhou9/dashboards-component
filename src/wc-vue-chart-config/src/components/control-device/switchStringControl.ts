// 字符串类型的开关

import * as fabric from 'fabric'
import {
    clearObject,
    setReadonlyObject,
    clearGroupObject,
    cusDebounce,
    scaleObject
} from '../lib/util'
import {
    SwichStringColorPaths,
    SwitchStringDefaultStyle,
    SwichStringStyleType
} from '@/defaultCompData'
import { translateColor } from '../lib/colorFilter'
import { getI18n } from './segmenterControl2'
export const switchStringControl = async (element: any, self: any, instruct) => {
    scaleObject(element, self.zoom)
    // 经过颜色过滤器处理后的样式
    const newStyleObj: SwichStringStyleType = translateColor(
        element.filter,
        element.style,
        SwitchStringDefaultStyle,
        SwichStringColorPaths
    )
    const { id, left, top, height, scaleX } = element
    // 需要根据 文字的宽度 来决定 整个边框的宽度
    // 所以先创建文字对象
    const { enumList, controlKeys } = getI18n(instruct, ['OFF', 'ON'])
    // 是否是群控
    const groupControl = instruct.groupControl
    const valueMap = self.valueMap
    // 初始值
    let initValue = enumList[0]

    if (groupControl) {
        // 若是群控则拿到 上一次控制的值,若拿不到则取第一个
        initValue = valueMap[element.id] || enumList[0]
    } else {
        // 若不是群控则取最小值
        initValue = enumList[0]
    }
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
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    stringSwitchGroup.set({
        id: `${id}_string_switch_group`,
        parentId: id,
        value: initValue
    })
    setReadonlyObject(stringSwitchGroup)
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
        // scaleX: scaleX,
        // scaleY: scaleY,
        originX: 'center',
        originY: 'center',
        hoverCursor: 'default',
        moveCursor: 'default',
        id: `${id}_string_swich_rect`
    })

    setReadonlyObject(stringSwichRect)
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
            setReadonlyObject(pathLine)
            stringSwitchGroup.add(pathLine)
        }

        // 计算文字的位置  每个文字的位置为 每个竖线的位置 - 一个间隔 - 文字宽度的一半
        const textLeft = lineLeft - textPadding * scaleX - textMaxWidth / 2
        clearObject(self.canvas, `${id}_string_switch_text_${enumList[i]}`)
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
            value: enumList[i],
            controlKeys: controlKeys[i]
        })
        setReadonlyObject(textObj)
        // 文字不能放在组内 不然不能点击
        self.canvas.add(textObj)

        textObj.on('mousedown', _e => {
            // _e.target.controlKeys
            updateStringSwitchTextColor(id, self.canvas, newStyleObj)
            textObj?.set &&
                textObj.set({
                    fill: newStyleObj.content.value.selectTextColor
                    // shadow: {
                    //     color: 'rgba(0,0,0,0.3)',
                    //     blur: 3 * scaleX,
                    //     offsetX: 0,
                    //     offsetY: 0
                    // }
                })
            stringSwitchGroup.set({
                value: textObj['value']
            })
            // 发送指令
            debouncedSendInstruct(self, _e.target?.controlKeys || textObj['value'], id)
        })
    }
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

// 修改当前文字的颜色 并将之前选中的 文字改为默认颜色
const updateStringSwitchTextColor = (id, canvas: any, newStyleObj: SwichStringStyleType) => {
    // 找出当前选中文字的value
    const switchGroup = canvas.getObjects().find(item => item.id === `${id}_string_switch_group`)
    const preValue = switchGroup.value
    const textObj = canvas
        .getObjects()
        .find(item => item.id === `${id}_string_switch_text_${preValue}`)
    textObj?.set &&
        textObj.set({
            fill: newStyleObj.content.value.defaultTextColor,
            shadow: {}
        })
}
// 创建防抖处理的 sendInstruct 方法
const debouncedSendInstruct = cusDebounce((self: any, value: any, id: string) => {
    self.sendInstruct(value, id)
}, 500)

// 更新开关
export const updateSwitchStringControl = (canvas, instruct, obj, value, zoom = 1) => {
    const { enumI18n, locale } = getI18n(instruct)
    value = enumI18n?.[value]?.[locale] || value
    scaleObject(obj, zoom)
    const newStyleObj: SwichStringStyleType = translateColor(
        obj.filter,
        obj.style,
        SwitchStringDefaultStyle,
        SwichStringColorPaths
    )
    updateStringSwitchTextColor(obj.id, canvas, newStyleObj)
    const textObj = canvas
        .getObjects()
        .find(item => item.id === `${obj.id}_string_switch_text_${value}`)

    textObj?.set &&
        textObj.set({
            fill: newStyleObj.content.value.selectTextColor
            // shadow: {
            //     color: 'rgba(0,0,0,0.3)',
            //     blur: 3 * obj.scaleX,
            //     offsetX: 0,
            //     offsetY: 0
            // }
        })

    const switchGroup = canvas
        .getObjects()
        .find(item => item.id === `${obj.id}_string_switch_group`)
    switchGroup.set({
        value
    })
    canvas.requestRenderAll()
}
