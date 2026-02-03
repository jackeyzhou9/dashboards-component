// 显示设备状态

import { Group, IText } from 'fabric'
import { clearObject, setReadonlyObject, clearGroupObject, loadImageUrl } from '../lib/util'
export const deviceStatus4 = async (element: any, self: any, instruct) => {
    const { i18n, icon } = instruct.instructionInfo
    const lang = localStorage.getItem('fusquare:locale') || 'en'
    const i18nKey = i18n[lang]
    const iconUrl = icon['light'] || icon['default']

    // if (instruct?.template) {
    // 首先画一个矩形背景
    // 创建一个带圆角的矩形
    const { top, left, zoomX, zoomY, opacity, angle, scaleX, scaleY, id, width, height } = element

    // 创建一个组
    clearObject(self.canvas, `${id}_status4_group`)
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
        id: `${id}_status4_group`,
        parentId: id,
        zoomX,
        zoomY
    })

    setReadonlyObject(statusGroup)
    self.canvas.add(statusGroup)

    const imageSize = 24
    const instructSize = 7
    const valueSize = 8

    clearGroupObject(statusGroup, `${id}_status4_icon`)
    const objImg = await loadImageUrl(iconUrl, imageSize, scaleX, scaleY)
    // 图片的位置 12 是距离 背景左边的 固定宽度
    const imageLeft = left - (width * scaleX) / 2 + 9 * scaleX + (imageSize * scaleX) / 2
    objImg.set({
        name: `${id}_status4_icon`,

        left: imageLeft,
        top: top,
        zoomX,
        zoomY,
        opacity,
        angle,
        originX: 'center',
        originY: 'center',
        id: `${id}_status4_icon`,
        value: 0,
        hoverCursor: 'pointer',
        moveCursor: 'default',
        parentId: `${id}_status4_group`
    })
    setReadonlyObject(objImg)
    statusGroup.add(objImg)

    clearGroupObject(statusGroup, `${id}_status4_text`)
    //设置指令名文字
    const instructI18n = new IText(String(i18nKey), {
        fontSize: instructSize * scaleX,
        textAlign: 'center',
        fill: '#868B91',
        fontFamily: 'PingFang',
        id: `${id}_status4_text`,
        parentId: `${id}_status4_group`,
        originX: 'center',
        originY: 'center',
        left: left,
        top: top,
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    setReadonlyObject(instructI18n)
    const instructI18nHeight = instructI18n.getBoundingRect().height
    const instructI18nWidth = instructI18n.getBoundingRect().width
    instructI18n.set({
        left: imageLeft + (imageSize * scaleX) / 2 + 3 * scaleX + instructI18nWidth / 2,
        top: top - instructI18nHeight / 2
    })
    statusGroup.add(instructI18n)
    //设置指令名文字
    clearGroupObject(statusGroup, `${id}_status4_value`)
    const unit = instruct?.template?.unit || ''
    const instructValue = new IText(String(instruct.value) + unit, {
        fontSize: valueSize * scaleX,
        textAlign: 'center',
        fill: '#1B1D1F',
        fontFamily: 'PingFang',
        id: `${id}_status4_value`,
        parentId: `${id}_status4_group`,
        originX: 'center',
        originY: 'center',
        left: left,
        top: top,
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    const instructValueHeight = instructValue.getBoundingRect().height
    const instructValueWidth = instructValue.getBoundingRect().width
    instructValue.set({
        left: imageLeft + (imageSize * scaleX) / 2 + 3 * scaleX + instructValueWidth / 2,
        top: top + instructValueHeight / 2
    })
    setReadonlyObject(instructValue)
    statusGroup.add(instructValue)
    self.canvas.requestRenderAll()
    // }
}
