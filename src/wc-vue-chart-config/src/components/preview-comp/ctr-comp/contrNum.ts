import { Rect, Textbox, Group, Circle, Path } from 'fabric'
import { clearGroupObject, scaleObject, setReadonlyObject } from '@/lib/util'
import { translateColor } from '@/lib/colorFilter'
import {
    ContrNumColorPaths,
    NumControlDefaultStyle,
    ContrNumStyleType
} from '@/defaultCompData'

export async function drwaNumContr(ele, self, _instruct) {
    scaleObject(ele, self.zoom)
    // 经过颜色过滤器处理后的样式
    const newStyleObj: ContrNumStyleType = translateColor(
        ele.filter,
        ele.style,
        NumControlDefaultStyle,
        ContrNumColorPaths
    )

    // 创建一个组
    const group = new Group([], {
        left: ele.left,
        top: ele.top,
        width: ele.width,
        height: ele.height,
        scaleX: ele.scaleX,
        scaleY: ele.scaleY,
        originX: 'center',
        originY: 'center',
        hoverCursor: 'pointer'
    })
    group.set({
        id: `${ele.id}`,
        name: 'contr_num_group'
    })

    self.canvas.add(group)

    // 首先 画一个矩形 虚线外框
    drawRect(ele, group, newStyleObj)
    // 依次放置按钮
    drawSubBtn(ele, group, newStyleObj)
    drawAddBtn(ele, group, newStyleObj)
    drawSendBtn(ele, group, newStyleObj)
    drawText(ele, group, newStyleObj)

    return group
}

async function drawSubBtn(ele, group, newStyleObj: ContrNumStyleType) {
    clearGroupObject(group, `${ele.id}_sub_btn`)
    const subBtnLeft = ele.left - (ele.width / 2 - 11 - 3) * ele.scaleX
    const { id, scaleX, scaleY, zoomX, zoomY, opacity, angle } = ele
    // 创建浅蓝色的圆形
    const circle = new Circle({
        radius: 11,
        fill: newStyleObj.button.background.color, // 浅蓝背景色
        originX: 'center',
        originY: 'center',
        left: subBtnLeft,
        top: ele.top,
        zoomX,
        zoomY,
        opacity,
        angle,
        scaleX,
        scaleY,
        id: `${id}_sub_btn`,
        value: 0,
        hoverCursor: 'pointer',
        moveCursor: 'default'
    })

    // 创建蓝色的水平线
    const horizontalLine = new Rect({
        left: subBtnLeft,
        top: ele.top,
        width: 10, // 横线宽度
        height: 1, // 横线厚度,
        scaleX,
        scaleY,
        fill: newStyleObj.button.content.color,
        originX: 'center',
        originY: 'center'
    })

    // 添加组合到画布
    group.add(circle, horizontalLine)
}

async function drawAddBtn(ele, group, newStyleObj: ContrNumStyleType) {
    clearGroupObject(group, `${ele.id}_add_btn`)
    const addBtnLeft = ele.left - (ele.width / 2 - 90 + 11 + 3) * ele.scaleX
    // 添加两个按钮

    const { id, scaleX, scaleY, zoomX, zoomY, opacity, angle } = ele
    // 创建浅蓝色的圆形
    const circle = new Circle({
        radius: 11,
        fill: newStyleObj.button.background.color, // 浅蓝背景色
        originX: 'center',
        originY: 'center',
        left: addBtnLeft,
        top: ele.top,
        zoomX,
        zoomY,
        opacity,
        angle,
        scaleX,
        scaleY,
        id: `${id}_add_btn`,
        value: 0,
        hoverCursor: 'pointer',
        moveCursor: 'default'
    })

    // 创建蓝色的水平线
    const horizontalLine = new Rect({
        left: addBtnLeft,
        top: ele.top,
        width: 10, // 横线宽度
        height: 1, // 横线厚度,
        scaleX,
        scaleY,
        fill: newStyleObj.button.content.color,
        originX: 'center',
        originY: 'center'
    })

    // 创建蓝色的垂直线
    const verticalLine = new Rect({
        left: addBtnLeft,
        top: ele.top,
        width: 1, // 竖线宽度
        height: 10, // 竖线高度
        scaleX,
        scaleY,
        fill: newStyleObj.button.content.color,
        originX: 'center',
        originY: 'center'
    })

    // 添加组合到画布
    group.add(circle, horizontalLine, verticalLine)
}

function drawRect(ele, group, newStyleObj: ContrNumStyleType) {
    clearGroupObject(group, `${ele.id}_rect`)
    // 创建 一个矩形
    const rect = new Rect({
        id: `${ele.id}_rect`,
        left: ele.left - (ele.width / 2 - 45) * ele.scaleX,
        top: ele.top,
        width: 90,
        height: 28,
        rx: 14,
        ry: 14,
        fill: '#fff',
        stroke: newStyleObj.style.border.color,
        strokeWidth: 1,
        scaleX: ele.scaleX,
        scaleY: ele.scaleY,
        originX: 'center',
        originY: 'center',
        hoverCursor: 'default'
    })

    if (newStyleObj.style.border.borderStyle === 'dashed') {
        rect.set({
            strokeDashArray: [2, 2] // 虚线样式，第一个值为线段长度，第二个值为间隔
        })
    }
    setReadonlyObject(rect)
    group.add(rect)
}

function drawText(ele, group, newStyleObj: ContrNumStyleType) {
    clearGroupObject(group, `${ele.id}_text_val`)
    // 创建一个文本
    const textObj = new Textbox(`${100}`, {
        left: ele.left - (ele.width / 2 - 45) * ele.scaleX,
        id: `${ele.id}_text_val`,
        top: ele.top,
        originX: 'center',
        originY: 'center',
        fontSize: 12,
        fill: newStyleObj.content.value.color,
        textAlign: 'center',
        fontFamily:
            'Inter,Helvetica Neue,Helvetica,PingFang SC,Hiragino Sans GB,Microsoft YaHei,微软雅黑,Arial,sans-serif',
        scaleX: ele.scaleX,
        scaleY: ele.scaleY,
        strokeWidth: 0.1, // 边框宽度设为 0
        stroke: null
    })

    group.add(textObj)
}

/**
 *  绘制发送按钮
 * @param ele
 * @param group
 * @param newStyleObj
 */
async function drawSendBtn(ele, group, newStyleObj: ContrNumStyleType) {
    clearGroupObject(group, `${ele.id}_send_btn`)

    const { left, top, scaleX, scaleY, width } = ele

    // 蓝色圆形背景路径
    const circlePath =
        'M3.22212691,18.7778731 C6.00087239,21.5567442 10.0510645,22.6420553 13.8469949,21.6249695 C17.6429253,20.6078837 20.6078837,17.6429253 21.6249695,13.8469949 C22.6420553,10.0510645 21.5567442,6.00087239 18.7778731,3.22212691 C15.9991276,0.443255799 11.9489355,-0.642055335 8.15300509,0.37503049 C4.3570747,1.39211631 1.39211631,4.3570747 0.37503049,8.15300509 C-0.642055335,11.9489355 0.443255799,15.9991276 3.22212691,18.7778731 Z'

    // 白色箭头路径
    const arrowPath =
        'M5.47944461,8.57862409 L16.2156153,6.01738808 C16.4533579,5.96134794 16.7030394,6.0432008 16.8574714,6.22780723 C17.0119034,6.41241365 17.0436152,6.66693526 16.9389928,6.88210592 L12.1550738,16.6535442 C12.0422169,16.878884 11.8003958,17.0153021 11.5433632,16.9986273 C11.2863306,16.9819525 11.0652583,16.8155045 10.984139,16.5775807 L9.76506583,12.8832224 C9.6940264,12.6741839 9.74369304,12.444127 9.8951697,12.2805787 L11.9846377,10.029527 C12.0440555,9.97054121 12.0488638,9.87767158 11.9958393,9.81317304 C11.9428149,9.74867451 11.8486515,9.73285336 11.7764715,9.77631528 L9.00656032,11.3500258 C8.81382107,11.4593788 8.5762431,11.4622627 8.38076074,11.3576221 L5.32722309,9.7180766 C5.09935879,9.59522015 4.97173531,9.34938244 5.00531801,9.09799945 C5.03890072,8.84661646 5.22687442,8.64070329 5.47944461,8.57862409 Z'

    // 蓝色圆形
    const circle = new Path(circlePath, {
        fill: newStyleObj.sendBtn.background.color,
        originX: 'center',
        originY: 'center'
    })

    // 白色箭头
    const arrow = new Path(arrowPath, {
        fill: newStyleObj.sendBtn.content.color,
        originX: 'center',
        originY: 'center'
    })

    // 将圆形和箭头组合成一个组
    const groupSend = new Group([circle, arrow], {
        left: left + (width / 2 - 12) * scaleX, // 初始相对位置
        top: top,
        originX: 'center',
        originY: 'center',
        scaleX: scaleX,
        scaleY: scaleY
    })
    groupSend.set({
        id: `${ele.id}_send_btn`
    })

    // 将 groupSend 添加到主组
    group.add(groupSend)
}
