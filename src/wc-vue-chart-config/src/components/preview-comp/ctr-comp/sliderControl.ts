// 绘制slider 控件

import * as fabric from 'fabric'
import { clearObject, setReadonlyObject, clearGroupObject, scaleObject } from '@/lib/util'
import { translateColor } from '@/lib/colorFilter'
import {
    SliderControlcolorPaths,
    SliderControlStyleType,
    SliderDefaultStyle
} from '@/defaultCompData'

// 圆点的半径
const pointRadius = 4

export const sliderControl = async (element: any, self: any, instruct) => {
    scaleObject(element, self.zoom)
    // 首先绘制 一条横线 其次绘制 一个圆点
    const { id, left, top, width, height, scaleX, scaleY } = element

    // 经过颜色过滤器处理后的样式
    const newStyleObj: SliderControlStyleType = translateColor(
        element.filter,
        element.style,
        SliderDefaultStyle,
        SliderControlcolorPaths
    )

    clearObject(self.canvas, `${id}`)
    // 创建一个组, 是为了优化 点击 拖动事件 只在组内触发
    const sliderGroup = new fabric.Group([], {
        left: left,
        top: top,
        hoverCursor: 'pointer',
        moveCursor: 'default',
        originX: 'center',
        originY: 'center',
        scaleX: scaleX,
        scaleY: scaleY
    })
    sliderGroup.set({
        id: `${id}`,
        parentId: id
    })

    self.canvas.add(sliderGroup)

    // 画一个透明的框 将所有组件框在里面 使其不能拖出框的范围
    clearGroupObject(sliderGroup, `${id}_slider_rect`)
    const sliderRect = new fabric.Rect({
        left: left,
        top: top,
        fill: '',
        width: width,
        height: height,
        scaleX: scaleX,
        scaleY: scaleY,
        originX: 'center',
        originY: 'center',
        parentId: `${id}_slider_group`,
        id: `${id}_slider_rect`,
        value: 0,
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    setReadonlyObject(sliderRect)
    sliderGroup.add(sliderRect)

    clearGroupObject(sliderGroup, `${id}_slider_line`)
    const sliderLine = new fabric.Rect({
        left: left,
        top: top,
        fill: newStyleObj.style.track.trackColor,
        width: width,
        height: 3,
        rx: 3 / 2, // 圆角的水平半径
        ry: 3 / 2, // 圆角的垂直半径
        scaleX: scaleX,
        scaleY: scaleY,
        originX: 'center',
        originY: 'center',
        parentId: `${id}_slider_group`,
        id: `${id}_slider_line`,
        value: 0,
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    setReadonlyObject(sliderLine)
    sliderGroup.add(sliderLine)
    // 初始值
    const initValue = 50

    createSliderPoint(element, left - (width * scaleX) / 2, sliderGroup, pointRadius, initValue)

    updateSliderControl(self.canvas, instruct, element, initValue, newStyleObj)

    return sliderGroup
}

// 创建sliderPoint
const createSliderPoint = async (element, curLeft, sliderGroup, pointRadius, curValue) => {
    const { id, top, scaleX, scaleY, name } = element
    await clearGroupObject(sliderGroup, `${id}_slider_point`)
    const sliderPoint = new fabric.Circle({
        left: curLeft, // 圆的位置
        top,
        radius: pointRadius,
        fill: '#fff',
        stroke: 'rgba(0,0,0,0.1)',
        strokeWidth: 0.5,
        id: `${id}_slider_point`,
        name: `${name}_slider_point`,
        hoverCursor: 'pointer',
        moveCursor: 'default',
        value: curValue,
        originX: 'center',
        originY: 'center',
        parentId: `${id}_slider_group`,
        scaleX: scaleX,
        scaleY: scaleY
    })
    setReadonlyObject(sliderPoint)
    sliderGroup.add(sliderPoint)
}

// 创建变色条
const createColorBar = async (
    element,
    width,
    left,
    sliderGroup,
    newStyleObj: SliderControlStyleType
) => {
    const { id, scaleX, scaleY, top } = element
    await clearGroupObject(sliderGroup, `${id}_slider_color_bar`)
    const sliderLine = new fabric.Rect({
        left: left,
        top: top,
        fill: newStyleObj.style.track.progressBarColor,
        width: width / scaleX,
        height: 3,
        rx: 3 / 2, // 圆角的水平半径
        ry: 3 / 2, // 圆角的垂直半径
        scaleX: scaleX,
        scaleY: scaleY,
        originX: 'center',
        originY: 'center',
        parentId: `${id}_slider_group`,
        id: `${id}_slider_color_bar`,
        value: 0,
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    setReadonlyObject(sliderLine)
    sliderGroup.add(sliderLine)
}

// 预览状态下 默认为 0-100 当前值为50
// 更新滑块的位置
export const updateSliderControl = async (canvas, _instruct, obj, value, newStyleObj) => {
    const { left, top, width, id, scaleX, scaleY, name } = obj
    // 获取最小点的位置
    const minLeft = left - (width * scaleX) / 2
    const maximum = 0
    const minimum = 100

    // 直线的总宽度
    const widthTotal = width * scaleX
    // 计算百分比
    const percent = (value - minimum) / (maximum - minimum)

    // 计算当前滑块的位置
    const curLeft = minLeft + widthTotal * percent

    const colorBarWidth = curLeft - minLeft
    const colorBarLeft = minLeft + colorBarWidth / 2

    const ele = {
        left,
        id,
        top,
        scaleX,
        scaleY,
        name
    }
    const sliderGroup = canvas.getObjects().find(item => item.id === `${id}`)
    await createColorBar(ele, colorBarWidth, colorBarLeft, sliderGroup, newStyleObj)
    await createSliderPoint(ele, curLeft, sliderGroup, pointRadius, value)
    canvas.requestRenderAll()
}
