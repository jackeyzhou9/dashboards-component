// 设置温度控制组件 根据 style 绘制温度控制组件

import * as fabric from 'fabric'
import { clearObject, clearGroupObject, scaleObject } from '@/lib/util'
import { ColorFilter, translateColor } from '@/lib/colorFilter'
import {
    TempColorPaths,
    TemperatureControlDefaultStyle,
    TempStyleType
} from '@/defaultCompData'

// 温控组件 的 起始 结束 角度
const startAngle = ((90 + (360 - 275) / 2) * Math.PI) / 180 // 起始角度（50度）
const endAngle = ((450 - (360 - 275) / 2) * Math.PI) / 180 // 结束角度（310度）

// 外圆环的半径
const outerRingRadius = 67.5
// 圆环粗细
const circularStrokeWidth = 15
// 刻度的半径
const dialRadius = 87

export const setTemperatureControl = async (ele, self, _instruct) => {
    ele.top = ele.top - 7.5
    scaleObject(ele, self.zoom)
    // 经过颜色过滤器处理后的样式
    const newStyleObj: TempStyleType = translateColor(
        ele.filter,
        ele.style,
        TemperatureControlDefaultStyle,
        TempColorPaths
    )

    // 设置文字、最大最小温度和当前温度
    const unit = '℃',
        minimum = 16,
        maximum = 35,
        multipleOf = 1
    // 初始值
    const initValue = 22

    clearObject(self.canvas, `${ele.id}`)
    // 创建控制组件组
    const group = new fabric.Group([], {
        left: ele.left,
        top: ele.top,
        originX: 'center',
        originY: 'center',
        scaleX: ele.scaleX,
        scaleY: ele.scaleY,
        hoverCursor: 'pointer',
        moveCursor: 'default'
    })
    group.set({
        id: `${ele.id}`,
        parentId: ele.id
    })
    self.canvas.add(group)
    // 绘制背景
    drawBackground(ele, self, group, newStyleObj)
    // 绘制中心点文字

    // 绘制中心值文本
    const cnterValText = await drawText({
        ele,
        fontSize: newStyleObj.ring.value.fontSize * ele.scaleX,
        value: `${initValue}${unit}`,
        fontColor: newStyleObj.ring.value.color,
        left: ele.left,
        top: ele.top,
        id: `${ele.id}_value`,
        group
    })

    // 设置 `unit` 的样式
    const valueLength = String(initValue).length // 计算 value 的长度
    const unitLength = unit.length // 计算 unit 的长度

    cnterValText.styles = {
        0: {} // 初始化行样式（Fabric.js 的行号从 0 开始）
    }

    // 给 unit 的每个字符设置样式
    for (let i = 0; i < unitLength; i++) {
        cnterValText.styles[0][valueLength + i] = {
            fill: newStyleObj.ring.unit.color, // 单独给 unit 设置颜色
            fontSize: newStyleObj.ring.unit.fontSize * ele.scaleX
        }
    }

    // 添加到组
    group.add(cnterValText)

    // 最小值的位置 89为字体的中心点到图标中心点的距离
    const minLeft = ele.left - 53 * ele.scaleX
    const minTop = ele.top + 89 * ele.scaleX
    // 绘制两端的文字
    const minText = await drawText({
        ele,
        fontSize: newStyleObj.ring.scaleValue.fontSize * ele.scaleX,
        value: `${minimum}${unit}`,
        fontColor: newStyleObj.ring.scaleValue.color,
        left: minLeft,
        top: minTop,
        id: `minimum_${ele.id}`,
        group
    })

    group.add(minText)

    // 最小值的位置 89为字体的中心点到图标中心点的距离
    const maxLeft = ele.left + 53 * ele.scaleX
    const maxTop = ele.top + 89 * ele.scaleX
    const maxText = await drawText({
        ele,
        fontSize: newStyleObj.ring.scaleValue.fontSize * ele.scaleX,
        value: `${maximum}${unit}`,
        fontColor: newStyleObj.ring.scaleValue.color,
        left: maxLeft,
        top: maxTop,
        id: `maximum_${ele.id}`,
        group
    })
    group.add(maxText)
    // 绘制加号
    drawAddObject(ele, group, newStyleObj)
    drawSubObject(ele, group, newStyleObj)
    // 绘制刻度
    drawDial(ele, minimum, maximum, multipleOf, dialRadius, group, newStyleObj)
    // 绘制弧和滑块
    drawArcAndSlider(ele, minimum, maximum, self, initValue, unit, group, newStyleObj)

    return group
}

// 绘制背景
const drawBackground = (ele, _self, group, newStyleObj: TempStyleType) => {
    const { name, top, left, zoomX, zoomY, opacity, angle, scaleX, scaleY, id } = ele
    // 清除背景对象
    const bgId = `${id}_bg`
    clearObject(group, bgId)

    // 创建并设置背景圆
    const objbg = new fabric.Circle({
        radius: outerRingRadius,
        fill: ColorFilter.applyFilter('#fff', { hueRotate: ele.hueRotate }),
        stroke: newStyleObj.ring.track.color,
        strokeWidth: circularStrokeWidth,
        name: `${name}_bg`,
        type: 'circle',
        top,
        left,
        zoomX,
        zoomY,
        opacity,
        angle,
        scaleX,
        scaleY,
        originX: 'center',
        originY: 'center',
        parentId: id,
        id: bgId,
        value: 0,
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    group.add(objbg)
}

// 绘制中心点文字
const drawText = async (option: {
    ele: any
    fontSize: any
    value: any
    fontColor: any
    left: number
    top: number
    id: any
    group: any
}) => {
    const { fontSize, value, fontColor, left, top, id, group } = option
    // 清除文字对象
    await clearGroupObject(group, id)
    const textObj = new fabric.Textbox(String(value), {
        fontSize: fontSize,
        textAlign: 'center',
        fill: fontColor,
        fontFamily: 'PingFang',
        id,
        originX: 'center',
        originY: 'center',
        left: left,
        top: top,
        hoverCursor: 'default',
        moveCursor: 'default'
    })

    return textObj
}

/**
 * 创建加号按钮
 * @param group
 */
function drawAddObject(ele, group, newStyleObj: TempStyleType) {
    const { id, scaleX, scaleY, zoomX, zoomY, opacity, angle } = ele

    const addleft = ele.left + (95 + 38 / 2) * ele.scaleX
    const addTop = ele.top + 89 * ele.scaleX
    // 创建浅蓝色的圆形
    const circle = new fabric.Circle({
        radius: 19,
        fill: newStyleObj.button.background.color, // 浅蓝背景色
        originX: 'center',
        originY: 'center',
        left: addleft,
        top: addTop,
        zoomX,
        zoomY,
        opacity,
        angle,
        scaleX,
        scaleY,
        id: `${id}_add`,
        value: 0,
        hoverCursor: 'pointer',
        moveCursor: 'default'
    })

    // 创建蓝色的水平线
    const horizontalLine = new fabric.Rect({
        left: addleft,
        top: addTop,
        width: 14, // 横线宽度
        height: 1, // 横线厚度,
        scaleX,
        scaleY,
        fill: newStyleObj.button.graphic.color,
        originX: 'center',
        originY: 'center'
    })

    // 创建蓝色的垂直线
    const verticalLine = new fabric.Rect({
        left: addleft,
        top: addTop,
        width: 1, // 竖线宽度
        height: 14, // 竖线高度
        scaleX,
        scaleY,
        fill: newStyleObj.button.graphic.color,
        originX: 'center',
        originY: 'center'
    })

    // 添加组合到画布
    group.add(circle, horizontalLine, verticalLine)
}

/**
 * 创建减号对象
 * @param group
 */
function drawSubObject(ele, group, newStyleObj: TempStyleType) {
    const { id, scaleX, scaleY, zoomX, zoomY, opacity, angle } = ele

    const subleft = ele.left - (95 + 38 / 2) * ele.scaleX
    const subTop = ele.top + 89 * ele.scaleX
    // 创建浅蓝色的圆形
    const circle = new fabric.Circle({
        radius: 19,
        fill: newStyleObj.button.background.color,
        originX: 'center',
        originY: 'center',
        left: subleft,
        top: subTop,
        zoomX,
        zoomY,
        opacity,
        angle,
        scaleX,
        scaleY,
        id: `${id}_add`,
        value: 0,
        hoverCursor: 'pointer',
        moveCursor: 'default'
    })

    // 创建蓝色的水平线
    const horizontalLine = new fabric.Rect({
        left: subleft,
        top: subTop,
        width: 14, // 横线宽度
        height: 1, // 横线厚度
        scaleX,
        scaleY,
        fill: newStyleObj.button.graphic.color,
        originX: 'center',
        originY: 'center'
    })

    // 添加组合到画布
    group.add(circle, horizontalLine)
}

// 画刻度盘
const drawDial = async (
    ele,
    minTemperature,
    maxTemperature,
    step,
    radius,
    group,
    newStyleObj: TempStyleType
) => {
    await clearGroupObject(group, `${ele.id}_dotGroup`)
    // 创建刻度点组
    const dotGroup = new fabric.Group([], {
        left: ele.left,
        top: ele.top,
        originX: 'center',
        originY: 'center',
        scaleX: ele.scaleX,
        scaleY: ele.scaleY
    })
    dotGroup.set({
        id: `${ele.id}_dotGroup`
    })
    for (let i = minTemperature; i <= maxTemperature; i += step) {
        const angle =
            startAngle +
            ((i - minTemperature) * (endAngle - startAngle)) / (maxTemperature - minTemperature)
        const x = ele.left + radius * ele.scaleX * Math.cos(angle)
        const y = ele.top + radius * ele.scaleX * Math.sin(angle)
        const dot = new fabric.Circle({
            left: x,
            top: y,
            radius: 2, // 点的半径
            fill: newStyleObj.ring.scale.color,
            id: `${ele.id}_dot`,
            originX: 'center',
            originY: 'center',
            scaleX: ele.scaleX,
            scaleY: ele.scaleY
        })
        dotGroup.add(dot)
    }

    group.add(dotGroup)
}

// 绘制弧和滑块
const drawArcAndSlider = async (
    ele,
    minimum,
    maximum,
    self,
    currentTemp,
    _unit,
    group,
    newStyleObj: TempStyleType
) => {
    await drawAnarc(ele, minimum, maximum, 62.5, self, currentTemp, group, newStyleObj)
    await drawPointer(ele, minimum, maximum, 62.5, currentTemp, group)
}

// 绘制圆弧
const drawAnarc = async (
    ele,
    minTemp,
    maxTemp,
    radius,
    _self,
    currentTemp,
    group,
    newStyleObj: TempStyleType
) => {
    await clearGroupObject(group, `${ele.id}_arc`)
    await clearGroupObject(group, `${ele.id}_startarc`)
    const angleStep = (endAngle - startAngle) / (maxTemp - minTemp)
    const startColoredAngle = startAngle + (currentTemp - minTemp) * angleStep
    const coloredArc = new fabric.Circle({
        left: ele.left,
        top: ele.top,
        radius: radius,
        startAngle: fabric.util.radiansToDegrees(startAngle),
        endAngle: fabric.util.radiansToDegrees(startColoredAngle),
        stroke: newStyleObj.ring.progressBar.color,
        strokeWidth: 6,
        fill: '',
        id: `${ele.id}_arc`,
        name: `${ele.name}_arc`,
        originX: 'center',
        originY: 'center',
        scaleX: ele.scaleX,
        scaleY: ele.scaleY,
        hoverCursor: 'pointer',
        moveCursor: 'default'
    })

    // 绘制初始圆弧
    const sliderX = ele.left + radius * ele.scaleX * Math.cos(startAngle)
    const sliderY = ele.top + radius * ele.scaleX * Math.sin(startAngle)
    const arcStart = new fabric.Circle({
        left: sliderX - 3 * ele.scaleX,
        top: sliderY - 3 * ele.scaleX,
        radius: 3,
        fill: newStyleObj.ring.progressBar.color,
        id: `${ele.id}_startarc`,
        name: `${ele.name}_startarc`,
        scaleX: ele.scaleX,
        scaleY: ele.scaleY
    })
    group.add(coloredArc)
    group.add(arcStart)
}

// 绘制滑块
const drawPointer = async (ele, minTemp, maxTemp, radius, currentTemp, group) => {
    await clearGroupObject(group, `${ele.id}_point`)
    const angleStep = (endAngle - startAngle) / (maxTemp - minTemp)
    const startColoredAngle = startAngle + (currentTemp - minTemp) * angleStep
    const sliderX = ele.left + radius * ele.scaleX * Math.cos(startColoredAngle)
    const sliderY = ele.top + radius * ele.scaleX * Math.sin(startColoredAngle)
    const slider = new fabric.Circle({
        left: sliderX,
        top: sliderY,
        radius: 6,
        fill: ColorFilter.applyFilter('#fff', { hueRotate: ele.hueRotate }),
        id: `${ele.id}_point`,
        name: `${ele.name}_point`,
        hoverCursor: 'pointer',
        moveCursor: 'default',
        value: currentTemp,
        originX: 'center',
        originY: 'center',
        scaleX: ele.scaleX,
        scaleY: ele.scaleY
    })
    slider.set({
        shadow: {
            color: 'rgba(0,0,0,0.3)',
            blur: 5
        }
    })
    group.add(slider)
}
