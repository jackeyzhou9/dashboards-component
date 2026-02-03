// 显示设备状态

import { Group, Rect, IText } from 'fabric'
import { clearObject, setReadonlyObject, clearGroupObject, loadImageUrl } from '../lib/util'
export const deviceStatus3 = async (element: any, self: any, instruct) => {
    const { i18n, icon } = instruct.instructionInfo
    const lang = localStorage.getItem('fusquare:locale') || 'en'
    const i18nKey = i18n[lang]
    const iconUrl = icon['light'] || icon['default']

    // if (instruct?.template) {
    // 首先画一个矩形背景
    // 创建一个带圆角的矩形
    const { top, left, zoomX, zoomY, opacity, angle, scaleX, scaleY, id, width, height } = element

    // 创建一个组
    clearObject(self.canvas, `${id}_status3_group`)
    const status3Group = new Group([], {
        left: left,
        top: top,
        opacity: opacity,
        angle: angle,
        scaleX,
        scaleY: scaleX,
        originX: 'center',
        originY: 'center',
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    status3Group.set({
        id: `${id}_status3_group`,
        parentId: id,
        zoomX,
        zoomY
    })

    setReadonlyObject(status3Group)
    self.canvas.add(status3Group)

    // 绘制背景矩形
    clearGroupObject(status3Group, `${id}_status3_bg`)
    const segmenterBg = new Rect({
        left: left,
        top: top,
        fill: '#FFFFFF',
        width: width,
        height: height,
        rx: 10, // 圆角的水平半径
        ry: 10, // 圆角的垂直半径
        opacity: opacity,
        angle: angle,
        scaleX,
        scaleY,
        zoomX,
        zoomY,
        originX: 'center',
        originY: 'center',
        parentId: `${id}_status3_group`,
        id: `${id}_status3_bg`,
        value: 0,
        hoverCursor: 'default',
        moveCursor: 'default'
        // shadow: {
        //     offsetX: 1,
        //     offsetY: 1,
        //     blur: 3,
        //     spread: 0,
        //     color: 'rgba(171,171,171,0.5)'
        // }
    })
    setReadonlyObject(segmenterBg)
    status3Group.add(segmenterBg)

    const imageSize = 28
    const instructSize = 10
    const valueSize = 12

    clearGroupObject(status3Group, `${id}_status3_text`)
    //设置指令名文字
    const instructI18n = new IText(String(i18nKey), {
        fontSize: instructSize * scaleX,
        textAlign: 'center',
        fill: '#868B91',
        fontFamily: 'PingFang',
        id: `${id}_status3_text`,
        parentId: `${id}_status3_group`,
        originX: 'center',
        originY: 'center',
        left: left,
        top: top,
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    const instructI18nHeight = instructI18n.getBoundingRect().height
    const instructI18nWidth = instructI18n.getBoundingRect().width
    instructI18n.set({
        left: left - (width / 2) * scaleX + instructI18nWidth / 2 + 12 * scaleX
    })
    setReadonlyObject(instructI18n)
    status3Group.add(instructI18n)

    //设置指令名文字
    clearGroupObject(status3Group, `${id}_status3_value`)
    const unit = instruct?.template?.unit || ''
    const instructValue = new IText(String(instruct.value) + unit, {
        fontSize: valueSize * scaleX,
        textAlign: 'center',
        fill: '#1B1D1F',
        fontFamily: 'PingFang',
        id: `${id}_status3_value`,
        parentId: `${id}_status3_group`,
        originX: 'center',
        originY: 'center',
        left: left,
        top: top,
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    const instructValueWidth = instructValue.getBoundingRect().width
    const instructValueHeight = instructValue.getBoundingRect().height
    instructValue.set({
        left: left - (width / 2) * scaleX + instructValueWidth / 2 + 12 * scaleX,
        top: top + (instructI18nHeight / 2 + 4 * scaleX + instructValueHeight / 2)
    })
    setReadonlyObject(instructValue)
    status3Group.add(instructValue)

    clearGroupObject(status3Group, `${id}_status2_icon`)
    const objImg = await loadImageUrl(iconUrl, imageSize, scaleX, scaleY)
    const imageTop = top - (instructI18nHeight / 2 + 3 * scaleX + (imageSize * scaleX) / 2)
    objImg.set({
        name: `${id}_status3_icon`,

        left: left - (width / 2) * scaleX + (imageSize * scaleX) / 2 + 12 * scaleX,
        top: imageTop,
        zoomX,
        zoomY,
        opacity,
        angle,
        originX: 'center',
        originY: 'center',
        id: `${id}_status3_icon`,
        value: 0,
        hoverCursor: 'pointer',
        moveCursor: 'default',
        parentId: `${id}_status3_group`
    })
    setReadonlyObject(objImg)
    status3Group.add(objImg)
    self.canvas.requestRenderAll()
    // }
}
