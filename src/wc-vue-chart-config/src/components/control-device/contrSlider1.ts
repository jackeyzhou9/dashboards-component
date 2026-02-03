import { Group, Rect, IText } from 'fabric'
import {
    calcAlarm,
    calcTextValue,
    clearObjectById,
    cusDebounce,
    scaleObject,
    setReadonlyObject
} from '../lib/util'
import {
    ContrSlider1ColorPaths,
    NumSliderDefaultStyle,
    ContrSlider1StyleType
} from '@/defaultCompData'
import { translateColor } from '../lib/colorFilter'
// 绘制纵向滑动条
export async function drawSlider1(element, self, instruct) {
    scaleObject(element, self.zoom)
    // 经过颜色过滤器处理后的样式
    const newStyleObj: ContrSlider1StyleType = translateColor(
        element.filter,
        element.style,
        NumSliderDefaultStyle,
        ContrSlider1ColorPaths
    )
    const { template } = instruct
    const { minimum = 0, maximum = 100, unit = '' } = template

    clearObjectById(self.canvas, `${element.id}_group`)
    // 创建一个组
    const group = new Group([], {
        left: element.left,
        top: element.top,
        width: element.width,
        height: element.height,
        scaleX: element.scaleX,
        scaleY: element.scaleY,
        originX: 'center',
        originY: 'center',
        hoverCursor: 'pointer'
    })
    group.set({
        id: `${element.id}_group`,
        name: 'contr_slider1_group'
    })
    setReadonlyObject(group)
    self.canvas.add(group)
    // 首先绘制总体的背景
    const bgRect = await drawBg(element)
    bgRect.fill = newStyleObj.style.track.trackColor
    group.add(bgRect)
    // 其次绘制 动态滑块
    const maskRect = await drawMask(element, minimum, maximum)
    maskRect.fill = newStyleObj.style.track.progressBarColor
    group.add(maskRect)
    // 绘制 文字

    const textObj = drawText(`${minimum}${unit}`, {
        left: element.left,
        top: element.top + (element.height / 2 - 12) * element.scaleX,
        fontSize: 14,
        fontFamily:
            'Inter,Helvetica Neue,Helvetica,PingFang SC,Hiragino Sans GB,Microsoft YaHei,微软雅黑,Arial,sans-serif',
        scaleX: element.scaleX,
        scaleY: element.scaleY,
        originX: 'center',
        originY: 'bottom',
        textAlign: 'center',
        fill: newStyleObj.content.value.textColor,
        id: `${element.id}_contr_slider1_val_text`,
        hoverCursor: 'pointer',
        value: minimum
    })
    // 设置 `unit` 的样式
    const valueLength = String(minimum).length // 计算 value 的长度
    const unitLength = unit.length // 计算 unit 的长度

    textObj.styles = {
        0: {} // 初始化行样式（Fabric.js 的行号从 0 开始）
    }

    // 给 unit 的每个字符设置样式
    for (let i = 0; i < unitLength; i++) {
        textObj.styles[0][valueLength + i] = {
            fill: newStyleObj.content.value.unitColor // 单独给 unit 设置颜色
        }
    }
    group.add(textObj)

    let startY = 0
    group.on('mousedown', mouseDownEvent => {
        const pointDown = mouseDownEvent.e
        startY = pointDown['y']
        window.addEventListener('mousemove', handleMouseMoveEvent)
        window.addEventListener('mouseup', handleMouseUpEvent)
    })

    function handleMouseMoveEvent(mouseMoveEvent) {
        // 移动的时候 改变 mask的高度 和 line 的高度
        window.addEventListener('mousedown', handleMouseDown)
        const moveY = mouseMoveEvent.y
        const hDiff = (moveY - startY) / element.scaleY
        startY = moveY
        handleMouseMove(hDiff, element, group, template)
        self.canvas.requestRenderAll()
    }

    function handleMouseUpEvent() {
        window.removeEventListener('mousemove', handleMouseMoveEvent)
        window.removeEventListener('mouseup', handleMouseUpEvent)
        window.removeEventListener('mousedown', handleMouseDown)

        // 获取文本值
        // 找到文字对象
        const textObj = group
            .getObjects()
            .find((obj: any) => obj.id === `${element.id}_contr_slider1_val_text`)
        let curVal = minimum
        try {
            curVal = Number(textObj['value'])
            debouncedSendInstruct(self, curVal, element.id)
        } catch (error) {
            console.error(error)
        }
    }

    function handleMouseDown(e) {
        if (e.button !== 0) {
            window.removeEventListener('mousemove', handleMouseMoveEvent)
        }
    }
}

async function drawBg(ele): Promise<Rect> {
    // 绘制背景
    const bgRect = new Rect({
        id: `${ele.id}_contr_slider1_bg`,
        left: ele.left,
        top: ele.top,
        fill: '#F2F2F2',
        width: ele.width,
        height: ele.height,
        rx: 12, // 圆角的水平半径
        ry: 12, // 圆角的垂直半径
        scaleX: ele.scaleX,
        scaleY: ele.scaleY,
        originX: 'center',
        originY: 'center',
        hoverCursor: 'pointer'
    })
    setReadonlyObject(bgRect)

    return new Promise(resolve => {
        resolve(bgRect)
    })
}

async function drawMask(ele, min, max): Promise<Rect> {
    // 计算高度
    const maskHeight = ele.height * calcPercentage(min, max, min)
    const maskRect = new Rect({
        id: `${ele.id}_contr_slider1_mask`,
        left: ele.left,
        top: ele.top + (ele.height * ele.scaleX) / 2,
        fill: '#4166FF',
        width: ele.width,
        height: maskHeight,
        rx: 12, // 圆角的水平半径
        ry: 12, // 圆角的垂直半径
        scaleX: ele.scaleX,
        scaleY: ele.scaleY,
        originX: 'center',
        originY: 'bottom',
        hoverCursor: 'pointer'
    })
    setReadonlyObject(maskRect)

    return new Promise(resolve => {
        resolve(maskRect)
    })
}

// 计算百分比
function calcPercentage(min, max, curVal) {
    return (curVal - min) / (max - min)
}

function handleMouseMove(hDiff: number, ele, group, temp) {
    const { minimum, maximum, unit, multipleOf = 1 } = temp
    const bgHeight = ele.height
    // 找到mask的对象
    const maskObj = group.getObjects().find((obj: any) => obj.id === `${ele.id}_contr_slider1_mask`)
    const maskHeight = maskObj.height

    // 找到文字对象
    const textObj = group
        .getObjects()
        .find((obj: any) => obj.id === `${ele.id}_contr_slider1_val_text`)
    if (hDiff > 0) {
        // 证明是往下滑动的
        if (Math.abs(hDiff) > maskHeight) {
            // 证明到底了
            maskObj.set({ height: 0 })
        } else {
            maskObj.set({ height: maskHeight - Math.abs(hDiff) })
        }
    } else {
        // 证明是往上滑动的
        if (Math.abs(hDiff) > bgHeight - maskHeight) {
            // 证明到顶了
            maskObj.set({ height: bgHeight })
        } else {
            maskObj.set({ height: maskHeight + Math.abs(hDiff) })
        }
    }

    const curVal = (maskObj.height / bgHeight) * (maximum - minimum) + minimum
    const result = calcTextValue(curVal, { min: minimum, max: maximum, step: multipleOf })
    textObj.set({
        text: `${result}${unit}`,
        value: result
    })
}

/**
 * 绘制文字
 * @param text
 * @param option
 */
function drawText(text: string, option: any) {
    const textObj = new IText(`${text}`, option)
    setReadonlyObject(textObj)

    return textObj
}

// 创建防抖处理的 sendInstruct 方法
const debouncedSendInstruct = cusDebounce((self: any, value: any, id: string) => {
    self.sendInstruct(value, id)
}, 500)

// 更新mask的高度和文字

export function updateMaskContrSilder1(canvas, val, instruct, ele, zoom) {
    scaleObject(ele, zoom)
    const { template } = instruct
    const { minimum = 0, maximum = 100, unit = '' } = template
    const group = canvas.getObjects().find((item: any) => item.id === `${ele.id}_group`)
    // 找到文字对象
    const textObj = group
        .getObjects()
        .find((obj: any) => obj.id === `${ele.id}_contr_slider1_val_text`)
    textObj.set({
        text: `${val}${unit}`,
        value: val
    })

    // 找到mask的对象
    const maskObj = group.getObjects().find((obj: any) => obj.id === `${ele.id}_contr_slider1_mask`)
    // 计算高度
    const maskHeight = ele.height * calcPercentage(minimum, maximum, val)
    maskObj.set({
        height: maskHeight
    })

    setAlarmStyle(canvas, ele, val, unit)
    canvas.requestRenderAll()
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
    const valueObj = groupEle.getObjects().find(o => o.id === `${ele.id}_contr_slider1_val_text`)
    if (alarm) {
        const { style, content } = alarm
        const { contentColor, progressBarColor, unitColor } = style
        const unitText = style.unitShow ? unit : ''
        const contentText = content ? content : `${value}`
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
        // 找到mask的对象
        const maskObj = groupEle
            .getObjects()
            .find((obj: any) => obj.id === `${ele.id}_contr_slider1_mask`)
        maskObj.set({
            fill: progressBarColor
        })
    } else {
        // 经过颜色过滤器处理后的样式
        // 经过颜色过滤器处理后的样式
        const newStyleObj: ContrSlider1StyleType = translateColor(
            ele.filter,
            ele.style,
            NumSliderDefaultStyle,
            ContrSlider1ColorPaths
        )

        if (valueObj) {
            // 设置警报文本
            valueObj.set('text', String(value + unit))
            valueObj.set('fill', newStyleObj.content.value.textColor)
            // 设置 `unit` 的样式
            const valueLength = String(value).length // 计算 value 的长度
            const unitLength = unit.length // 计算 unit 的长度

            valueObj.styles = {
                0: {} // 初始化行样式（Fabric.js 的行号从 0 开始）
            }

            // 给 unit 的每个字符设置样式
            for (let i = 0; i < unitLength; i++) {
                valueObj.styles[0][valueLength + i] = {
                    fill: newStyleObj.content.value.unitColor // 单独给 unit 设置颜色
                }
            }
        }
        // 设置进度条颜色
        // 找到mask的对象
        const maskObj = groupEle
            .getObjects()
            .find((obj: any) => obj.id === `${ele.id}_contr_slider1_mask`)
        maskObj.set({
            fill: newStyleObj.style.track.progressBarColor
        })
    }
}
