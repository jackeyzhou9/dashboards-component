/**
 * 绘制level 控件
 */

import { Group, Circle, IText, Line, Textbox } from 'fabric'
import { clearObject, setReadonlyObject, clearGroupObject, scaleObject } from '@/lib/util'
import { translateColor } from '@/lib/colorFilter'
import {
    SegmentColorPaths,
    LevelDefaultStyle,
    SegmentStyleType
} from '@/defaultCompData'
import { getI18n } from '../../control-device/segmenterControl2'

export const drawLevelControl = (element, self, instruct) => {
    scaleObject(element, self.zoom)
    const { top, left, scaleX, scaleY, id } = element
    // 首先绘制一个圆圈,后面绘制 横线加一个圆圈 每个圆圈下面对应刻度
    // 枚举列表

    // 经过颜色过滤器处理后的样式
    const newStyleObj: SegmentStyleType = translateColor(
        element.filter,
        element.style,
        LevelDefaultStyle,
        SegmentColorPaths
    )
    const { enumList } = getI18n(instruct, ['1', '2', '3', '4'])
    // 初始值
    const initValue = enumList[0]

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

    const group = new Group([], {
        id: `${element.id}`,
        left: element.left,
        top: element.top,
        parentId: element.id,
        originX: 'center',
        originY: 'center',
        scaleX: element.scaleX,
        scaleY: element.scaleY
    })
    for (let i = 0; i < enumList.length; i++) {
        const levelValue = enumList[i]
        // 每个枚举的 left 值
        const segmentLeft =
            left - totalWidth / 2 + radius * scaleX * i + lineLength * i + radius * scaleX
        // 创建一个组
        clearObject(self.canvas, `${id}_levelgroup_${levelValue}`)
        const levelGroup = new Group([], {
            originX: 'center',
            originY: 'center',
            id: `${id}_levelgroup_${levelValue}`,
            parentId: id,
            value: levelValue,
            hoverCursor: 'pointer',
            moveCursor: 'default'
        })
        setReadonlyObject(levelGroup)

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
            fontSize: 6,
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
            moveCursor: 'default',
            scaleX: element.scaleX,
            scaleY: element.scaleY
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
                        i < initIndex
                            ? newStyleObj.style.value.color
                            : newStyleObj.style.background.color,
                    strokeWidth: 1 * scaleX,
                    hoverCursor: 'default',
                    moveCursor: 'default',
                    id: `${id}_level_line_${enumList[i + 1]}`,
                    parentId: id
                }
            )
            setReadonlyObject(line)
            levelGroup.add(line)
        }
        group.add(levelGroup)
    }
    self.canvas.add(group)
    return group
}

// 计算文字最大的宽度
const calculateTheMaximumWidthOfTheText = (enumList, ele, fontSize) => {
    let maxWidth = 0
    enumList.forEach(item => {
        const levelText = new Textbox(String(item), {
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
