// 设置温度控制组件

import * as fabric from 'fabric'
import {
    clearObject,
    setReadonlyObject,
    clearGroupObject,
    cusDebounce,
    calcAlarm,
    scaleObject
} from '../lib/util'
import {
    TempColorPaths,
    TemperatureControlDefaultStyle,
    TempStyleType
} from '@/defaultCompData'
import { translateColor } from '../lib/colorFilter'

// 温控组件 的 起始 结束 角度
const startAngle = ((90 + (360 - 275) / 2) * Math.PI) / 180 // 起始角度（50度）
const endAngle = ((450 - (360 - 275) / 2) * Math.PI) / 180 // 结束角度（310度）

// 外圆环的半径
const outerRingRadius = 67.5
// 圆环粗细
const circularStrokeWidth = 15
// 刻度的半径
const dialRadius = 87

export const setTemperatureControl = async (ele, self, instruct) => {
    ele.top = ele.top - 7.5
    scaleObject(ele, self.zoom || 1)
    // 经过颜色过滤器处理后的样式
    const newStyleObj: TempStyleType = translateColor(
        ele.filter,
        ele.style,
        TemperatureControlDefaultStyle,
        TempColorPaths
    )
    // 设置文字、最大最小温度和当前温度
    const { unit = '', minimum = 16, maximum = 35, multipleOf = 1 } = instruct.template
    // 是否是群控
    const groupControl = instruct.groupControl
    const valueMap = self.valueMap
    // 初始值
    let initValue = minimum

    if (groupControl) {
        // 若是群控则拿到 上一次控制的值,若拿不到则取最小值
        initValue = valueMap[ele.id] || minimum
    } else {
        // 若不是群控则取最小值
        initValue = minimum
    }

    clearObject(self.canvas, `${ele.id}_group`)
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
        id: `${ele.id}_group`,
        parentId: ele.id
    })
    setReadonlyObject(group)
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
    // 添加加号图像
    const addGroup = await drawAddObject(ele, self.canvas, newStyleObj)
    // 添加减号图像
    const subGroup = await drawSubObject(ele, self.canvas, newStyleObj)
    // 绘制刻度
    drawDial(ele, minimum, maximum, multipleOf, dialRadius, group, newStyleObj)
    // 绘制弧和滑块
    drawArcAndSlider(ele, minimum, maximum, self, initValue, unit, group, newStyleObj)
    dragSlider(ele, minimum, maximum, self, unit, group)
    bindButtonClickEvents(ele, minimum, maximum, self, unit, group, addGroup, subGroup)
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
        fill: '#fff',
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
    setReadonlyObject(objbg)
    group.add(objbg)
}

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
    setReadonlyObject(dotGroup)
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
            fill: newStyleObj.ring.scale.color, // 点的颜色,
            id: `${ele.id}_dot`,
            originX: 'center',
            originY: 'center',
            scaleX: ele.scaleX,
            scaleY: ele.scaleY
        })
        setReadonlyObject(dot)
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

// 将所有的滑块 刻度 圆盘 按钮 字体都放在一个组里

const dragSlider = (ele, minTemp, maxTemp, self, unit, group) => {
    // 是否拖拽
    let isDragging = false
    let currentTemp = minTemp

    /**
     * TODO
     * 计算温度
     * @param angle
     * @returns
     */
    const calculateTemperature = angle => {
        // 为了确保angular 在一个有效的范围区间内
        if (angle < startAngle) angle += 2 * Math.PI
        if (angle >= startAngle && angle <= endAngle) {
            const temp =
                minTemp + ((angle - startAngle) * (maxTemp - minTemp)) / (endAngle - startAngle)
            return Math.round(temp)
        }
        // 当 angle 大于 8的时候 在最左侧 即最小温度
        if (angle > 8) {
            return minTemp
        }
        // 在 7.11 到 8 之间处于最右侧 即 最大值
        if (angle > endAngle && angle < 8) {
            return maxTemp
        }
        return null
    }

    const handleMouseDown = options => {
        isDragging = true
        const pointer = self.canvas.getPointer(options.e)
        const angle = Math.atan2(pointer.y - ele.top, pointer.x - ele.left)
        currentTemp = calculateTemperature(angle)
        if (currentTemp !== null) {
            updateArcAndSlider(ele, minTemp, maxTemp, self, currentTemp, unit, group)
        }
    }

    const handleMouseMove = options => {
        if (isDragging) {
            const pointer = self.canvas.getPointer(options.e)
            const angle = Math.atan2(pointer.y - ele.top, pointer.x - ele.left)
            currentTemp = calculateTemperature(angle)
            if (currentTemp !== null) {
                updateArcAndSlider(ele, minTemp, maxTemp, self, currentTemp, unit, group)
                // 频繁绘制 会卡顿 //暂考虑
                // setAlarmStyle(self.canvas, ele, currentTemp, unit)
            }
        }
    }

    const handleMouseUp = () => {
        if (isDragging) {
            // 发送指令
            debouncedSendInstruct(self, currentTemp, ele.id)
        }
        isDragging = false
    }
    group.on('mousedown', handleMouseDown)

    group.on('mousemove', handleMouseMove)
    group.on('mouseup', handleMouseUp)
    group.on('mouseout', handleMouseUp)
}

const bindButtonClickEvents = (ele, minTemp, maxTemp, self, unit, group, addGroup, subGroup) => {
    if (!addGroup || !subGroup) {
        console.error('Add or subtract button objects not found in the group.')
        return
    }
    addGroup.on('mousedown', async () => {
        // 每次点击增加一个刻度
        const pointEle = group.getObjects().find(o => o.id === `${ele.id}_point`)
        const currentTemp = pointEle.value + 1
        if (currentTemp <= maxTemp) {
            await updateArcAndSlider(ele, minTemp, maxTemp, self, currentTemp, unit, group)
            debouncedSendInstruct(self, currentTemp, ele.id)
            setAlarmStyle(self.canvas, ele, currentTemp, unit)
        }
    })

    subGroup.on('mousedown', async () => {
        // 每次点击减少一个刻度
        const pointEle = group.getObjects().find(o => o.id === `${ele.id}_point`)
        const currentTemp = pointEle.value - 1
        if (currentTemp >= minTemp) {
            await updateArcAndSlider(ele, minTemp, maxTemp, self, currentTemp, unit, group)
            // 发送指令
            debouncedSendInstruct(self, currentTemp, ele.id)
            setAlarmStyle(self.canvas, ele, currentTemp, unit)
        }
    })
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
        parentId: `${ele.id}_group`,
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
        parentId: `${ele.id}_group`,
        scaleX: ele.scaleX,
        scaleY: ele.scaleY
    })
    setReadonlyObject(arcStart)
    setReadonlyObject(coloredArc)
    group.add(coloredArc)
    group.add(arcStart)
}

// 更新圆弧和点的位置
const updateArcAndSlider = async (ele, minTemp, maxTemp, self, currentTemp, unit, group) => {
    const angleStep = (endAngle - startAngle) / (maxTemp - minTemp)
    const startColoredAngle = startAngle + (currentTemp - minTemp) * angleStep

    // Update arc
    const arc = group.getObjects().find(o => o.id === `${ele.id}_arc`)
    if (arc) {
        arc.set({
            endAngle: fabric.util.radiansToDegrees(startColoredAngle)
        })
    }

    // Ensure slider object is added to the group

    // Update pointer position
    await drawPointer(ele, minTemp, maxTemp, 62.5, currentTemp, group)

    // Update central value text
    const valueObj = group.getObjects().find(o => o.id === `${ele.id}_value`)
    if (valueObj) {
        valueObj.set('text', String(currentTemp) + (unit || ''))
    }

    // Request canvas render only once after all updates
    self.canvas.requestRenderAll()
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
        fill: '#fff',
        id: `${ele.id}_point`,
        name: `${ele.name}_point`,
        hoverCursor: 'pointer',
        moveCursor: 'default',
        value: currentTemp,
        originX: 'center',
        originY: 'center',
        parentId: `${ele.id}_group`,
        scaleX: ele.scaleX,
        scaleY: ele.scaleY
    })
    slider.set({
        shadow: {
            color: 'rgba(0,0,0,0.3)',
            blur: 5
        }
    })
    setReadonlyObject(slider)
    group.add(slider)
}

// 创建防抖处理的 sendInstruct 方法
const debouncedSendInstruct = cusDebounce((self: any, currentTemp: number, id: string) => {
    self.sendInstruct(currentTemp, id)
}, 500)

// 外部根据mqtt 来更新 组件
export const updateTemperatureControl = async (canvas, instruct, obj, value, zoom: number = 1) => {
    obj.top = obj.top - 7.5
    scaleObject(obj, zoom)
    // 空调指针
    const groupEle = canvas.getObjects().find(item => item.id === `${obj.id}_group`)
    if (groupEle) {
        const pointEle = groupEle.getObjects().find(item => item.id === `${obj.id}_value`)
        if (pointEle) {
            pointEle.value = value
            const ele = {
                left: obj.left,
                top: obj.top,
                id: obj.id,
                scaleX: obj.scaleX,
                scaleY: obj.scaleY,
                options: obj.options,
                name: obj.name,
                width: obj.width,
                height: obj.height
            }
            await updateArcAndSlider(
                ele,
                instruct?.template.minimum,
                instruct?.template.maximum,
                { canvas },
                value,
                instruct?.template.unit,
                groupEle
            )
            setAlarmStyle(canvas, obj, value, instruct?.template.unit)
        }
    }
}

/**
 * 创建加号按钮
 * @param group
 */
async function drawAddObject(ele, canvas, newStyleObj: TempStyleType) {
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
        value: 0,
        id: `${id}_add_bg`,
        hoverCursor: 'pointer',
        moveCursor: 'default'
    })

    // 创建蓝色的水平线
    const horizontalLine = new fabric.Rect({
        left: addleft,
        top: addTop,
        width: 14, // 横线宽度
        height: 1, // 横线厚度,
        fill: newStyleObj.button.graphic.color,
        originX: 'center',
        originY: 'center',
        id: `${id}_add_text1`
    })

    // 创建蓝色的垂直线
    const verticalLine = new fabric.Rect({
        left: addleft,
        top: addTop,
        width: 1, // 竖线宽度
        height: 14, // 竖线高度
        fill: newStyleObj.button.graphic.color,
        originX: 'center',
        originY: 'center',
        id: `${id}_add_text2`
    })

    const addGroup = new fabric.Group([circle, horizontalLine, verticalLine], {
        left: addleft,
        top: addTop,
        originX: 'center',
        originY: 'center',
        hoverCursor: 'pointer',
        moveCursor: 'default',
        scaleX,
        scaleY
    })
    addGroup.set({
        id: `${id}_add`,
        value: 0
    })

    setReadonlyObject(addGroup)
    // 添加组合到画布
    canvas.add(addGroup)
    return new Promise(resolve => {
        resolve(addGroup)
    })
}

/**
 * 创建减号对象
 * @param group
 */
async function drawSubObject(ele, group, newStyleObj: TempStyleType) {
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
        id: `${id}_add_bg`,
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
        fill: newStyleObj.button.graphic.color,
        originX: 'center',
        originY: 'center',
        id: `${id}_add_text1`
    })

    const sbuGroup = new fabric.Group([circle, horizontalLine], {
        left: subleft,
        top: subTop,
        originX: 'center',
        originY: 'center',
        scaleX,
        scaleY,
        hoverCursor: 'pointer',
        moveCursor: 'default'
    })
    sbuGroup.set({
        id: `${id}_sub`,
        value: 0
    })

    setReadonlyObject(sbuGroup)

    // 添加组合到画布
    group.add(sbuGroup)

    return new Promise(resolve => {
        resolve(sbuGroup)
    })
}

/**
 * 设置警报样式
 */
function setAlarmStyle(canvas, ele, value, unit) {
    // 设置警报样式
    const groupEle = canvas.getObjects().find(item => item.id === `${ele.id}_group`)
    if (!groupEle) return
    const alarm = calcAlarm(ele.alarmList, value)
    // 更改内容颜色
    // Update central value text
    const valueObj = groupEle.getObjects().find(o => o.id === `${ele.id}_value`)
    if (alarm) {
        const { style, content } = alarm
        const { contentColor, progressBarColor, unitColor } = style
        const contentText = content ? content : `${value}`
        const unitText = style.unitShow ? unit : ''
        if (valueObj) {
            // 设置警报文本
            if (contentText) {
                valueObj.set('text', String(contentText + unitText))
                // 设置 `unit` 的样式
                const valueLength = String(contentText).length // 计算 value 的长度

                // 给 unit 的每个字符设置样式
                for (let i = 0; i < valueLength; i++) {
                    valueObj.styles[0][i] = {
                        fill: contentColor // 单独给 unit 设置颜色
                    }

                    valueObj.styles[0][valueLength + i] = {
                        fill: unitColor // 单独给 unit 设置颜色
                    }
                }
            }
            // 设置文本颜色
            valueObj.set('fill', contentColor)
        }
        // 设置进度条颜色
        const arc = groupEle.getObjects().find(o => o.id === `${ele.id}_arc`)
        const startArc = groupEle.getObjects().find(o => o.id === `${ele.id}_startarc`)
        if (arc) {
            startArc.set('fill', progressBarColor)
            arc.set('stroke', progressBarColor)
        }
    } else {
        // 经过颜色过滤器处理后的样式
        const newStyleObj: TempStyleType = translateColor(
            ele.filter,
            ele.style,
            TemperatureControlDefaultStyle,
            TempColorPaths
        )

        if (valueObj) {
            // 设置警报文本
            valueObj.set('text', String(value + unit))
            valueObj.set('fill', newStyleObj.ring.value.color)
            // 设置 `unit` 的样式
            const valueLength = String(value).length // 计算 value 的长度
            const unitLength = unit.length // 计算 unit 的长度

            valueObj.styles = {
                0: {} // 初始化行样式（Fabric.js 的行号从 0 开始）
            }

            // 给 unit 的每个字符设置样式
            for (let i = 0; i < unitLength; i++) {
                valueObj.styles[0][valueLength + i] = {
                    fill: newStyleObj.ring.unit.color, // 单独给 unit 设置颜色
                    fontSize: newStyleObj.ring.unit.fontSize * ele.scaleX
                }
            }
        }
        // 设置进度条颜色
        const arc = groupEle.getObjects().find(o => o.id === `${ele.id}_arc`)
        const startArc = groupEle.getObjects().find(o => o.id === `${ele.id}_startarc`)
        if (arc) {
            startArc.set('fill', newStyleObj.ring.progressBar.color)
            arc.set('stroke', newStyleObj.ring.progressBar.color)
        }
    }

    canvas.requestRenderAll()
}
