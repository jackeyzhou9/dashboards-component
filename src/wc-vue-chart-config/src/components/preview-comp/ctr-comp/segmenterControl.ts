/**
 * 绘制分段器
 */
import { Group, IText, Rect } from 'fabric'
import { clearObject, setReadonlyObject, clearGroupObject, scaleObject } from '@/lib/util'
import { translateColor } from '@/lib/colorFilter'
import {
    SegmentColorPaths,
    SegmenterDefaultStyle,
    SegmentStyleType
} from '@/defaultCompData'
import { getI18n } from '../../control-device/segmenterControl2'

export const setSegmenter2 = async (element, self, instruct) => {
    scaleObject(element, self.zoom)
    // 首先绘制 里面的边框
    // 创建一个带圆角的矩形
    const { top, left, zoomX, zoomY, opacity, angle, scaleX, scaleY, id, width, height } = element
    // 经过颜色过滤器处理后的样式
    const newStyleObj: SegmentStyleType = translateColor(
        element.filter,
        element.style,
        SegmenterDefaultStyle,
        SegmentColorPaths
    )
    const { enumList } = getI18n(instruct, ['1', '2', '3', '4'])
    const padding = 2
    // 初始值
    const initValue = enumList[0]

    // 绘制背景矩形
    clearObject(self.canvas, `${id}_bg`)
    // 创建控制组件组
    const contrGroup = new Group([], {
        left: element.left,
        top: element.top,
        originX: 'center',
        originY: 'center',
        scaleX: element.scaleX,
        scaleY: element.scaleY,
        hoverCursor: 'pointer',
        moveCursor: 'default'
    })
    contrGroup.set({
        id: `${element.id}`,
        parentId: element.id
    })
    self.canvas.add(contrGroup)
    const segmenterBg = new Rect({
        left: left,
        top: top,
        fill: newStyleObj.style.background.color,
        width: width,
        height: height,
        scaleX,
        scaleY,
        rx: height / 2, // 圆角的水平半径
        ry: height / 2, // 圆角的垂直半径
        opacity: opacity,
        angle: angle,
        zoomX,
        zoomY,
        originX: 'center',
        originY: 'center',
        parentId: id,
        id: `${id}_bg`,
        value: 0,
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    setReadonlyObject(segmenterBg)
    contrGroup.add(segmenterBg)

    // 每个枚举的宽度
    const enumWidth = (width - padding * 2) / enumList.length
    const enumHeight = height - padding * 2
    // 滑块默认位置
    const pointLeftDefault =
        left -
        (width * scaleX) / 2 +
        enumWidth * scaleX * 0 +
        (enumWidth * scaleX) / 2 +
        padding * scaleX
    // 绘制滑块
    clearGroupObject(contrGroup, `${id}_point_segmenter`)
    const pointSlider = new Rect({
        width: enumWidth,
        height: enumHeight,
        scaleX,
        scaleY,
        left: pointLeftDefault,
        top: top,
        rx: enumHeight / 2, // 圆角的水平半径
        ry: enumHeight / 2, // 圆角的垂直半径
        zoomX,
        zoomY,
        fill: newStyleObj.style.value.color,
        stroke: '',
        strokeWidth: 0,
        originX: 'center',
        originY: 'center',
        parentId: id,
        id: `${id}_point_segmenter`,
        value: initValue,
        hoverCursor: 'pointer',
        moveCursor: 'default'
    })

    setReadonlyObject(pointSlider)
    contrGroup.add(pointSlider)

    for (let i = 0; i < enumList.length; i++) {
        const isCurrent = i === 0
        // 每个枚举的位置
        const segmentLeft =
            left -
            (width * scaleX) / 2 +
            enumWidth * i * scaleX +
            (enumWidth * scaleX) / 2 +
            padding * scaleX
        clearObject(self.canvas, `${id}_group_${enumList[i]}`)
        const groupText = new Group([], {
            originX: 'center',
            originY: 'center',
            hoverCursor: 'pointer',
            moveCursor: 'default'
        })
        groupText.set({
            id: `${id}_group_${enumList[i]}`,
            parentId: id,
            value: enumList[i]
        })
        setReadonlyObject(groupText)
        contrGroup.add(groupText)

        clearGroupObject(groupText, `enum_${id}_${enumList[i]}`)
        const textObj = new IText(String(enumList[i]), {
            fontSize: 6 * scaleX,
            textAlign: 'center',
            fill: isCurrent
                ? newStyleObj.content.value.selectTextColor
                : newStyleObj.content.value.defaultTextColor,
            fontFamily: 'PingFang',
            id: `enum_${id}_${enumList[i]}`,
            originX: 'center',
            originY: 'center',
            left: segmentLeft,
            top: top,
            hoverCursor: 'pointer',
            moveCursor: 'default'
        })
        setReadonlyObject(textObj)
        groupText.add(textObj)
    }
    return contrGroup
}
