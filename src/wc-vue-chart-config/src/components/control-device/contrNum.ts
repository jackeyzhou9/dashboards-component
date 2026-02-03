import { Circle, Group, Path, Rect, Textbox } from 'fabric'
import {
    calcTextValue,
    clearObject,
    cusDebounce,
    scaleObject,
    setReadonlyObject
} from '../lib/util'
import { ElMessage } from 'element-plus'
import useTranslate from '@/hook/useTranslate'
import {
    ContrNumColorPaths,
    NumControlDefaultStyle,
    ContrNumStyleType
} from '@/defaultCompData'
import { translateColor } from '../lib/colorFilter'

const { $t } = useTranslate()

export async function drwaNumContr(ele, self, instruct) {
    scaleObject(ele, self.zoom)
    // 经过颜色过滤器处理后的样式
    const newStyleObj: ContrNumStyleType = translateColor(
        ele.filter,
        ele.style,
        NumControlDefaultStyle,
        ContrNumColorPaths
    )

    const template = instruct.template
    const { minimum = -10000, maximum = 10000, multipleOf = 1 } = template
    // 首先 画一个矩形 虚线外框
    drawRect(ele, self, newStyleObj)
    // 依次放置按钮
    drawSubBtn(ele, self, minimum, maximum, multipleOf, newStyleObj)
    drawAddBtn(ele, self, minimum, maximum, multipleOf, newStyleObj)
    drawSendBtn(ele, self, newStyleObj)
    drawText(ele, self, minimum, maximum, multipleOf, newStyleObj)
}

async function drawSubBtn(ele, self, min, max, step, newStyleObj: ContrNumStyleType) {
    clearObject(self.canvas, `${ele.id}_sub_btn`)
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
        id: `${id}_sub_btn_bg`,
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
        fill: newStyleObj.button.content.color,
        originX: 'center',
        originY: 'center',
        id: `${id}_sub_btn_text`
    })
    const subBtnGroup = new Group([circle, horizontalLine], {
        left: subBtnLeft,
        top: ele.top,
        scaleX,
        scaleY,
        originX: 'center',
        originY: 'center',
        hoverCursor: 'pointer',
        moveCursor: 'default'
    })
    subBtnGroup.set({
        id: `${id}_sub_btn`
    })
    setReadonlyObject(subBtnGroup)
    self.canvas.add(subBtnGroup)

    subBtnGroup.on('mousedown', _e => {
        subBtnGroup.set({
            opacity: 0.5
        })
        const textObj = self.canvas.getObjects().find(o => o.id === `${ele.id}_text_val`)
        const oldVal = Number(textObj.text)
        const newVal = oldVal - step
        const result = calcTextValue(newVal, { min, max, step })
        updateTextValue(textObj, self.canvas, result)
    })

    subBtnGroup.on('mouseup', _e => {
        subBtnGroup.set({
            opacity: 1
        })
        self.canvas.requestRenderAll()
    })
}

async function drawAddBtn(ele, self, min, max, step, newStyleObj: ContrNumStyleType) {
    clearObject(self.canvas, `${ele.id}_add_btn`)
    const addBtnLeft = ele.left - (ele.width / 2 - 90 + 11 + 3) * ele.scaleX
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
        id: `${id}_add_btn_bg`
    })

    // 创建蓝色的水平线
    const horizontalLine = new Rect({
        left: addBtnLeft,
        top: ele.top,
        width: 10, // 横线宽度
        height: 1, // 横线厚度,
        fill: newStyleObj.button.content.color,
        originX: 'center',
        originY: 'center',
        id: `${id}_add_btn_text1`
    })

    // 创建蓝色的垂直线
    const verticalLine = new Rect({
        left: addBtnLeft,
        top: ele.top,
        width: 1, // 竖线宽度
        height: 10, // 竖线高度
        fill: newStyleObj.button.content.color,
        originX: 'center',
        originY: 'center',
        id: `${id}_add_btn_text2`
    })

    const addBtnGroup = new Group([circle, horizontalLine, verticalLine], {
        left: addBtnLeft,
        top: ele.top,
        scaleX,
        scaleY,
        originX: 'center',
        originY: 'center',
        hoverCursor: 'pointer',
        moveCursor: 'default'
    })
    addBtnGroup.set({
        id: `${id}_add_btn`
    })
    setReadonlyObject(addBtnGroup)
    self.canvas.add(addBtnGroup)

    addBtnGroup.on('mousedown', _e => {
        addBtnGroup.set({
            opacity: 0.5
        })
        const textObj = self.canvas.getObjects().find(o => o.id === `${ele.id}_text_val`)
        const oldVal = Number(textObj.text)
        const newVal = oldVal + step
        const result = calcTextValue(newVal, { min, max, step })
        updateTextValue(textObj, self.canvas, result)
    })
    addBtnGroup.on('mouseup', _e => {
        addBtnGroup.set({
            opacity: 1
        })
        self.canvas.requestRenderAll()
    })
}

function drawRect(ele, self, newStyleObj: ContrNumStyleType) {
    clearObject(self.canvas, `${ele.id}_rect`)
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
    self.canvas.add(rect)
}

function drawText(ele, self, min, max, step, newStyleObj: ContrNumStyleType) {
    clearObject(self.canvas, `${ele.id}_text_val`)
    // 创建一个文本
    const textObj = new Textbox(`${min}`, {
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
    setReadonlyObject(textObj)
    textObj.set({
        selectable: true,
        moveCursor: 'default',
        hoverCursor: 'default'
    })

    self.canvas.add(textObj)

    // 监听键盘事件，限制输入为数字和小数点
    textObj.set({
        onKeyDown: e => {
            const key = e.key
            const currentValue = textObj.text

            // 允许的键：数字、小数点、删除键、退格键、方向键
            if (
                !/^[0-9.]$/.test(key) &&
                key !== 'Backspace' &&
                key !== 'Delete' &&
                key !== 'ArrowLeft' &&
                key !== 'ArrowRight'
            ) {
                e.preventDefault()
            }

            // 限制小数点只能输入一次
            if (key === '.' && currentValue.includes('.')) {
                e.preventDefault()
            }
        }
    })

    // 失去焦点的时校验
    textObj.on('deselected', function () {
        const newVal = Number(textObj.text)
        const result = calcTextValue(newVal, { min, max, step })
        updateTextValue(textObj, self.canvas, result)
    })
}

async function drawSendBtn(ele, self, newStyleObj: ContrNumStyleType) {
    clearObject(self.canvas, `${ele.id}_send_btn`)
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
        scaleY: scaleY,
        hoverCursor: 'pointer',
        moveCursor: 'default'
    })
    groupSend.set({
        id: `${ele.id}_send_btn`
    })
    setReadonlyObject(groupSend)
    self.canvas.add(groupSend)

    groupSend.on('mousedown', () => {
        groupSend.set({
            opacity: 0.5
        })
        const textObj = self.canvas.getObjects().find(o => o.id === `${ele.id}_text_val`)
        const curVal = Number(textObj.text)

        debouncedSendInstruct(self, curVal, ele.id)
        self.canvas.requestRenderAll()
    })
    groupSend.on('mouseup', () => {
        groupSend.set({
            opacity: 1
        })
        self.canvas.requestRenderAll()
    })
}

// 更新文本数值
function updateTextValue(textObj, canvas, value) {
    textObj.set({
        text: `${value}`
    })
    canvas.requestRenderAll()
}

// 创建防抖处理的 sendInstruct 方法
const debouncedSendInstruct = cusDebounce((self: any, value: any, id: string) => {
    self.sendInstruct(value, id).then(status => {
        if (status) {
            // 成功
            ElMessage({
                message: $t('executionSucceeded'),
                type: 'success'
            })
        } else {
            // 失败
            ElMessage({
                message: $t('executionFailed'),
                type: 'error'
            })
        }
    })
}, 500)
