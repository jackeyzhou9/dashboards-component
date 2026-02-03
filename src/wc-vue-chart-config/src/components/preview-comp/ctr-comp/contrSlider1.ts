import { Group, Rect, Textbox } from 'fabric'
import { scaleObject, setReadonlyObject } from '@/lib/util'
import { translateColor } from '@/lib/colorFilter'
import {
    ContrSlider1ColorPaths,
    ContrSlider1StyleType,
    NumSliderDefaultStyle
} from '@/defaultCompData'
// 绘制纵向滑动条

export function drawSlider1(element, self, _instruct) {
    scaleObject(element, self.zoom)
    // 经过颜色过滤器处理后的样式

    const newStyleObj: ContrSlider1StyleType = translateColor(
        element.filter,
        element.style,
        NumSliderDefaultStyle,
        ContrSlider1ColorPaths
    )

    const minimum = 0,
        maximum = 100,
        unit = '%'

    const initVal = 50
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
        id: `${element.id}`,
        name: 'contr_slider1_group'
    })

    self.canvas.add(group)
    // 首先绘制总体的背景
    const bgRect = drawBg(element)
    bgRect.fill = newStyleObj.style.track.trackColor
    group.add(bgRect)
    // 其次绘制 动态滑块
    const maskRect = drawMask(element, minimum, maximum, initVal)
    maskRect.fill = newStyleObj.style.track.progressBarColor
    group.add(maskRect)
    // 绘制 文字
    const textObj = drawText(`${initVal}${unit}`, {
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
    const valueLength = String(initVal).length // 计算 value 的长度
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

    // 添加到组
    group.add(textObj)

    return group
}

function drawBg(ele) {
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

    return bgRect
}

function drawMask(ele, min, max, initVal) {
    // 计算高度
    const maskHeight = ele.height * calcPercentage(min, max, initVal)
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

    return maskRect
}

// 计算百分比
function calcPercentage(min, max, curVal) {
    return (curVal - min) / (max - min)
}

/**
 * 绘制文字
 * @param text
 * @param option
 */
function drawText(text: string, option: any) {
    const textObj = new Textbox(`${text}`, option)
    setReadonlyObject(textObj)

    return textObj
}
