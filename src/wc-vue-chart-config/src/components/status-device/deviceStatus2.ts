// 显示设备状态

import { Group, Rect, IText } from 'fabric'
import { clearObject, setReadonlyObject, clearGroupObject, loadImageUrl } from '../lib/util'
export const deviceStatus2 = async (element: any, self: any, instruct) => {
    const { i18n, icon } = instruct.instructionInfo
    const lang = localStorage.getItem('fusquare:locale') || 'en'
    const i18nKey = i18n[lang]
    const iconUrl = icon['light'] || icon['default']

    // if (instruct?.template) {
    // 首先画一个矩形背景
    // 创建一个带圆角的矩形
    const { top, left, zoomX, zoomY, opacity, angle, scaleX, scaleY, id, width, height } = element

    // 创建一个组
    clearObject(self.canvas, `${id}_status2_group`)
    const statusGroup = new Group([], {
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
    statusGroup.set({
        id: `${id}_status2_group`,
        parentId: id,
        zoomX,
        zoomY
    })

    setReadonlyObject(statusGroup)
    self.canvas.add(statusGroup)

    const imageSize = 28
    const instructSize = 10
    const valueSize = 12

    // 绘制背景矩形
    clearGroupObject(statusGroup, `${id}_status2_bg`)
    const segmenterBg = new Rect({
        left: left,
        top: top,
        fill: '#F6F8FF',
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
        parentId: `${id}_status2_group`,
        id: `${id}_status2_bg`,
        value: 0,
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    setReadonlyObject(segmenterBg)
    statusGroup.add(segmenterBg)

    clearGroupObject(statusGroup, `${id}_status2_text`)
    //设置指令名文字
    const instructI18n = new IText(String(i18nKey), {
        fontSize: instructSize * scaleX,
        textAlign: 'center',
        fill: '#868B91',
        fontFamily: 'PingFang',
        id: `${id}_status2_text`,
        parentId: `${id}_status2_group`,
        originX: 'center',
        originY: 'center',
        left: left,
        top: top,
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    setReadonlyObject(instructI18n)
    statusGroup.add(instructI18n)
    const instructI18nHeight = instructI18n.getBoundingRect().height
    //设置指令名文字
    clearGroupObject(statusGroup, `${id}_status2_value`)
    const unit = instruct?.template?.unit || ''
    const instructValue = new IText(String(instruct.value) + unit, {
        fontSize: valueSize * scaleX,
        textAlign: 'center',
        fill: '#1B1D1F',
        fontFamily: 'PingFang',
        id: `${id}_status2_value`,
        parentId: `${id}_status2_group`,
        originX: 'center',
        originY: 'center',
        left: left,
        top: top + (instructI18nHeight / 2 + 4 * scaleX),
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    const instructValueHeight = instructValue.getBoundingRect().height
    instructValue.set({
        top: top + (instructI18nHeight / 2 + 4 * scaleX + instructValueHeight / 2)
    })
    setReadonlyObject(instructValue)
    statusGroup.add(instructValue)

    clearGroupObject(statusGroup, `${id}_status2_icon`)
    const objImg = await loadImageUrl(iconUrl, imageSize, scaleX, scaleY)
    const imageTop = top - instructI18nHeight / 2 - 3 * scaleX - (imageSize * scaleX) / 2
    objImg.set({
        name: `${id}_status2_icon`,

        left: left,
        top: imageTop,
        zoomX,
        zoomY,
        opacity,
        angle,
        originX: 'center',
        originY: 'center',
        id: `${id}_status2_icon`,
        value: 0,
        hoverCursor: 'pointer',
        moveCursor: 'default',
        parentId: `${id}_status2_group`
    })
    setReadonlyObject(objImg)
    statusGroup.add(objImg)
    self.canvas.requestRenderAll()
    // }
}
