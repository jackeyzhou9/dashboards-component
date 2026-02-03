// 绘制slider 控件

import * as fabric from 'fabric'
import {
    clearObject,
    setReadonlyObject,
    clearGroupObject,
    cusDebounce,
    scaleObject
} from '../lib/util'
import {
    SliderControlcolorPaths,
    SliderControlStyleType,
    SliderDefaultStyle
} from '@/defaultCompData'
import { translateColor } from '../lib/colorFilter'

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
    clearObject(self.canvas, `${id}_slider_group`)
    // 创建一个组, 是为了优化 点击 拖动事件 只在组内触发
    const sliderGroup = new fabric.Group([], {
        left: left,
        top: top,
        hoverCursor: 'pointer',
        moveCursor: 'default'
    })
    sliderGroup.set({
        id: `${id}_slider_group`,
        parentId: id
    })
    setReadonlyObject(sliderGroup)
    self.canvas.add(sliderGroup)

    // 画一个透明的框 将所有组件框在里面 使其不能拖出框的范围
    clearGroupObject(sliderGroup, `${id}_slider_rect`)
    const sliderRect = new fabric.Rect({
        left: left,
        top: top,
        fill: '',
        width: width + pointRadius * 2,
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
    const { minimum = 0, maximum } = instruct.template

    // 是否是群控
    const groupControl = instruct.groupControl
    const valueMap = self.valueMap
    // 初始值
    let initValue = minimum

    if (groupControl) {
        // 若是群控则拿到 上一次控制的值,若拿不到则取最小值
        initValue = valueMap[element.id] || minimum
    } else {
        // 若不是群控则取最小值
        initValue = minimum
    }

    createSliderPoint(element, left - (width * scaleX) / 2, sliderGroup, pointRadius, initValue)

    sliderBindingEvents(element, minimum, maximum, self, '', sliderGroup, pointRadius, newStyleObj)

    updateSliderControl(self.canvas, instruct, element, initValue)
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

// 给 滑块添加 事件
const sliderBindingEvents = (ele, min, max, self, _unit, sliderGroup, pointRadius, newStyleObj) => {
    let isDragging = false
    let curValue = min
    const handleMouseDown = () => {
        isDragging = true
    }

    const handleMouseMove = async options => {
        if (isDragging) {
            const { x } = options.pointer
            // 获取鼠标相对于画布的坐标 代表当前位置
            let curLeft = x
            // 起始位置
            const startLeft = ele.left - (ele.width * ele.scaleX) / 2
            // 结束位置
            const ebdLeft = ele.left + (ele.width * ele.scaleX) / 2

            // 计算百分比
            let percent = (curLeft - startLeft) / (ebdLeft - startLeft)

            curValue = Math.ceil((max - min) * percent + min)

            if (curLeft < startLeft) {
                curLeft = startLeft
                curValue = min
                percent = 0
            }
            if (curLeft > ebdLeft) {
                curLeft = ebdLeft
                curValue = max
                percent = 1
            }
            const colorBarWidth = curLeft - startLeft
            const colorBarLeft = startLeft + colorBarWidth / 2
            await createColorBar(ele, colorBarWidth, colorBarLeft, sliderGroup, newStyleObj)
            await createSliderPoint(ele, curLeft, sliderGroup, pointRadius, curValue)
            self.canvas.requestRenderAll()
        }
        hoverSliderPoint(ele, sliderGroup, self.canvas)
    }

    const handleMouseUp = async () => {
        await clearObject(self.canvas, `${ele.id}_slider_tooltip_group`)
        if (isDragging) {
            // 发送指令
            debouncedSendInstruct(self, curValue, ele.id)
        }
        isDragging = false
    }
    sliderGroup.on('mousedown', handleMouseDown)

    sliderGroup.on('mousemove', handleMouseMove)
    sliderGroup.on('mouseup', handleMouseUp)
    sliderGroup.on('mouseout', handleMouseUp)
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

// 将鼠标移动到Slider 的 圆点上时 动态创建 dom 元素 展示tooltips
const hoverSliderPoint = async (ele, sliderGroup, canvas) => {
    const pointSlider = sliderGroup.getObjects().find(item => {
        return item.id === `${ele.id}_slider_point`
    })
    const pointValue = pointSlider.value

    await clearObject(canvas, `${ele.id}_slider_tooltip_group`)
    // 创建tooltips 的 group
    const tooltipGroup = new fabric.Group([], {
        left: pointSlider.left + ele.left,
        top: sliderGroup.top - 8 * ele.scaleY,
        hoverCursor: 'pointer',
        moveCursor: 'default'
    })
    tooltipGroup.set({
        id: `${ele.id}_slider_tooltip_group`,
        parentId: ele.id
    })
    setReadonlyObject(tooltipGroup)
    canvas.add(tooltipGroup)

    // 创建一个tooltips  由一个矩形 和 一个 倒三角 组成 还有一个文字

    // 创建tooltip 的矩形
    const tooltipRect = new fabric.Rect({
        left: pointSlider.left + ele.left,
        top: sliderGroup.top - 8 * ele.scaleY,
        width: 20,
        height: 10,
        fill: '#000',
        rx: 2,
        ry: 2,
        stroke: 'rgba(0,0,0,0.1)',
        id: `${ele.id}_slider_tooltips`,
        name: `${ele.name}_slider_tooltips`,
        originX: 'center',
        originY: 'center',
        parentId: `${ele.id}_slider_tooltip_group`,
        hoverCursor: 'default',
        moveCursor: 'default',
        scaleX: ele.scaleX,
        scaleY: ele.scaleY
    })
    // tooltip 中的文字
    const textObj = new fabric.IText(String(pointValue), {
        left: pointSlider.left + ele.left,
        top: sliderGroup.top - 8 * ele.scaleY,
        fontSize: 6 * ele.scaleX,
        textAlign: 'center',
        fill: '#fff',
        fontFamily: 'PingFang',
        id: `${ele.id}_slider_tooltips_text`,
        originX: 'center',
        originY: 'center',
        hoverCursor: 'pointer',
        moveCursor: 'default',
        parentId: `${ele.id}_slider_tooltip_group`
    })

    // 创建一个倒三角
    const invertedTriangle = new fabric.Triangle({
        width: 12,
        height: 8,
        originX: 'center',
        originY: 'center',
        scaleX: ele.scaleX,
        scaleY: ele.scaleY,
        fill: '#000',
        left: pointSlider.left + ele.left,
        top: sliderGroup.top - 5 * ele.scaleY,
        angle: 180 // 旋转180度使其倒立
    })
    setReadonlyObject(invertedTriangle)
    tooltipGroup.add(invertedTriangle)
    setReadonlyObject(tooltipRect)
    tooltipGroup.add(tooltipRect)
    setReadonlyObject(textObj)
    tooltipGroup.add(textObj)
}

// 创建防抖处理的 sendInstruct 方法
const debouncedSendInstruct = cusDebounce((self: any, value: any, id: string) => {
    self.sendInstruct(value, id)
}, 500)

// 更新滑块的位置
export const updateSliderControl = async (canvas, instruct, obj, value, zoom: number = 1) => {
    scaleObject(obj, zoom)
    // 经过颜色过滤器处理后的样式
    // 组件的样式
    // 经过颜色过滤器处理后的样式
    const newStyleObj: SliderControlStyleType = translateColor(
        obj.filter,
        obj.style,
        SliderDefaultStyle,
        SliderControlcolorPaths
    )
    const { left, top, width, id, scaleX, scaleY, name } = obj
    // 获取最小点的位置
    const minLeft = left - (width * scaleX) / 2
    const { maximum, minimum } = instruct.template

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
    const sliderGroup = canvas.getObjects().find(item => item.id === `${id}_slider_group`)
    await createColorBar(ele, colorBarWidth, colorBarLeft, sliderGroup, newStyleObj)
    await createSliderPoint(ele, curLeft, sliderGroup, pointRadius, value)
    canvas.requestRenderAll()
}
