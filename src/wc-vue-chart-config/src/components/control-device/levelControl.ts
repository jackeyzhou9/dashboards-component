/**
 * 绘制level 控件
 */

import { Group, Circle, IText, Line } from 'fabric'
import {
    clearObject,
    setReadonlyObject,
    clearGroupObject,
    cusDebounce,
    scaleObject
} from '../lib/util'
import { SegmentColorPaths, LevelDefaultStyle, SegmentStyleType } from '@/defaultCompData'
import { translateColor } from '../lib/colorFilter'
import { getI18n } from './segmenterControl2'
export const drawLevelControl = (element, self, instruct) => {
    scaleObject(element, self.zoom)
    const { top, left, scaleX, scaleY, id } = element
    // 首先绘制一个圆圈,后面绘制 横线加一个圆圈 每个圆圈下面对应刻度
    // 经过颜色过滤器处理后的样式
    const newStyleObj: SegmentStyleType = translateColor(
        element.filter,
        element.style,
        LevelDefaultStyle,
        SegmentColorPaths
    )
    const { enumList, controlKeys } = getI18n(instruct, ['1', '2', '3', '4'])

    // 是否是群控
    const groupControl = instruct.groupControl
    const valueMap = self.valueMap
    // 初始值
    let initValue = enumList[0]

    if (groupControl) {
        // 若是群控则拿到 上一次控制的值,若拿不到则取最小值
        initValue = valueMap[element.id] || enumList[0]
    } else {
        // 若不是群控则取最小值
        initValue = enumList[0]
    }

    // 获取初始值的索引 当前索引和当前索引之前的档位都选中
    const initIndex = enumList.indexOf(initValue)

    // 文字与文字之间的间隔 这个固定
    const textPadding = 20
    // 每个圆的半径 radius 固定
    const radius = 4
    // 先计算出 最大文字的宽度  已经缩放之后的
    const textMaxWidth = calculateTheMaximumWidthOfTheText(enumList, element, 6)
    // 边框总长度  需要手动算 每个文字的总宽度 * 枚举列表的长度 + 文字间的间隔 * (枚举列表的长度 - 1)
    const totalWidth =
        (textMaxWidth + textPadding * scaleX) * enumList.length - textPadding * scaleX
    // 每个横线的长度 即每个球之间的距离 这个需要手动算
    // 每个横线的长度 = (总长度 - 球的直径 * 枚举列表的长度) / (枚举列表的长度 - 1)
    const lineLength =
        (totalWidth - radius * 2 * scaleX * enumList.length + 50) / (enumList.length - 1)

    // 边框总高度
    const totalHeight = 20

    for (let i = 0; i < enumList.length; i++) {
        const levelValue = enumList[i]
        // 每个枚举的 left 值
        const segmentLeft =
            left - totalWidth / 2 + radius * scaleX * i + radius * scaleX + lineLength * i
        // 创建一个组
        clearObject(self.canvas, `${id}_levelgroup_${levelValue}`)
        const levelGroup = new Group([], {
            left: segmentLeft,
            top: top,
            originX: 'center',
            originY: 'center',
            hoverCursor: 'pointer',
            moveCursor: 'default'
        })
        levelGroup.set({
            id: `${id}_levelgroup_${levelValue}`,
            parentId: id,
            value: levelValue,
            controlKey: controlKeys[i]
        })
        setReadonlyObject(levelGroup)
        self.canvas.add(levelGroup)

        // 创建每一个level
        clearGroupObject(levelGroup, `${id}_level_circle_${levelValue}`)
        const circle = new Circle({
            left: segmentLeft,
            top: top - (totalHeight * scaleX) / 2 + radius * scaleX,
            radius: radius,
            fill:
                i <= initIndex ? newStyleObj.style.value.color : newStyleObj.style.background.color,
            originX: 'center',
            originY: 'center',
            scaleX,
            scaleY,
            parentId: `${id}_levelgroup_${levelValue}`,
            id: `${id}_level_circle_${levelValue}`,
            value: levelValue,
            hoverCursor: 'default',
            moveCursor: 'default'
        })
        setReadonlyObject(circle)
        levelGroup.add(circle)

        // 在每个圆下面绘制文字
        clearGroupObject(levelGroup, `${id}_level_text_${levelValue}`)
        const levelText = new IText(String(levelValue), {
            fontSize: 6 * scaleX,
            textAlign: 'center',
            fill:
                i <= initIndex
                    ? newStyleObj.content.value.selectTextColor
                    : newStyleObj.content.value.defaultTextColor,
            fontFamily: 'PingFang',
            id: `${id}_level_text_${levelValue}`,
            parentId: `${id}_levelgroup_${levelValue}`,
            originX: 'center',
            originY: 'center',
            left: segmentLeft,
            top: top + (totalHeight * scaleX) / 2 - radius * scaleX,
            hoverCursor: 'pointer',
            moveCursor: 'default'
        })
        setReadonlyObject(levelText)
        levelGroup.add(levelText)

        if (i < enumList.length - 1) {
            // 画横线
            // 使用 new fabric.Line([x1, y1, x2, y2], options) 来创建一个线段对象，其中 [x1, y1, x2, y2] 表示线段的起点和终点的坐标。options 可以包含一些其他的配置属性，例如线段的颜色、宽度等。
            clearObject(self.canvas, `${id}_level_line_${enumList[i + 1]}`)
            const line = new Line(
                [
                    segmentLeft + radius * scaleX,
                    top - (totalHeight * scaleX) / 2 + radius * scaleX,
                    segmentLeft + lineLength,
                    top - (totalHeight * scaleX) / 2 + radius * scaleX
                ],
                {
                    stroke:
                        i <= initIndex
                            ? newStyleObj.style.value.color
                            : newStyleObj.style.background.color,
                    strokeWidth: 0.5 * scaleX,
                    hoverCursor: 'default',
                    moveCursor: 'default',
                    id: `${id}_level_line_${enumList[i + 1]}`,
                    parentId: id
                }
            )
            setReadonlyObject(line)
            self.canvas.add(line)
        }

        levelGroup.on('mousedown', event => {
            const { target } = event
            if (target && target.value) {
                setAllLevelsSelected(
                    instruct,
                    element,
                    target?.controlKey || target.value,
                    self.canvas
                )
                // 发送指令
                debouncedSendInstruct(self, target?.controlKey || target.value, id)
            }
        })
    }
}

// 计算文字最大的宽度
const calculateTheMaximumWidthOfTheText = (enumList, ele, fontSize) => {
    let maxWidth = 0
    enumList.forEach(item => {
        const levelText = new IText(String(item), {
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

// 创建防抖处理的 sendInstruct 方法
const debouncedSendInstruct = cusDebounce((self: any, value: any, id: string) => {
    self.sendInstruct(value, id)
}, 500)

// 设置所有档位的选中状态
export const setAllLevelsSelected = (instruct, element, levelValue, canvas, zoom = 1) => {
    const { enumList, enumI18n, locale } = getI18n(instruct)
    levelValue = enumI18n?.[levelValue]?.[locale] || levelValue

    scaleObject(element, zoom)
    const id = element.id
    // 枚举列表

    // 经过颜色过滤器处理后的样式
    const newStyleObj: SegmentStyleType = translateColor(
        element.filter,
        element.style,
        LevelDefaultStyle,
        SegmentColorPaths
    )
    // 找到当前点击的 group value
    const curValueIndex = enumList.indexOf(levelValue)
    for (let i = 0; i < enumList.length; i++) {
        // 当前档位和当前档位之前的 都选中 当前档位之后的取消选中
        if (i <= curValueIndex) {
            const value = enumList[i]
            const group = canvas.getObjects().find(item => {
                return item.id === `${id}_levelgroup_${value}`
            })
            const curLevelCircle = group.getObjects().find(item => {
                return item.id === `${id}_level_circle_${value}`
            })
            // 当前档位的文字
            const curLevelText = group.getObjects().find(item => {
                return item.id === `${id}_level_text_${value}`
            })
            // 当前档位的线段
            const curLevelLine = canvas.getObjects().find(item => {
                return item.id === `${id}_level_line_${value}`
            })
            curLevelCircle.set({
                fill: newStyleObj.style.value.color
            })
            curLevelText.set({
                fill: newStyleObj.content.value.selectTextColor
            })
            curLevelLine?.set({
                stroke: newStyleObj.style.value.color
            })
        } else {
            // 恢复未选中
            const value = enumList[i]
            const group = canvas.getObjects().find(item => {
                return item.id === `${id}_levelgroup_${value}`
            })
            const curLevelCircle = group.getObjects().find(item => {
                return item.id === `${id}_level_circle_${value}`
            })
            // 当前档位的文字
            const curLevelText = group.getObjects().find(item => {
                return item.id === `${id}_level_text_${value}`
            })
            // 当前档位的线段
            const curLevelLine = canvas.getObjects().find(item => {
                return item.id === `${id}_level_line_${value}`
            })
            curLevelCircle.set({
                fill: newStyleObj.style.background.color
            })
            curLevelText.set({
                fill: newStyleObj.content.value.defaultTextColor
            })
            curLevelLine?.set({
                stroke: newStyleObj.style.background.color
            })
        }
    }
}
