// 显示设备状态

import { Group, IText } from 'fabric'
import { clearObject, setReadonlyObject, clearGroupObject } from '../lib/util'
export const deviceStatus6 = async (element: any, self: any, instruct) => {
    const { i18n } = instruct.instructionInfo
    const lang = localStorage.getItem('fusquare:locale') || 'en'
    const i18nKey = i18n[lang]

    // if (instruct?.template) {
    // 首先画一个矩形背景
    // 创建一个带圆角的矩形
    const { top, left, zoomX, zoomY, opacity, angle, scaleX, scaleY, id, width, height } = element

    // 创建一个组
    clearObject(self.canvas, `${id}_status6_group`)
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
        id: `${id}_status6_group`,
        parentId: id,
        zoomX,
        zoomY
    })

    setReadonlyObject(statusGroup)
    self.canvas.add(statusGroup)

    const instructSize = 7
    const valueSize = 8

    clearGroupObject(statusGroup, `${id}_status6_text`)
    //设置指令名文字
    const instructI18n = new IText(String(i18nKey), {
        fontSize: instructSize * scaleX,
        textAlign: 'center',
        fill: '#868B91',
        fontFamily: 'PingFang',
        id: `${id}_status6_text`,
        parentId: `${id}_status6_group`,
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
        left: left - (width * scaleX) / 2 + instructI18nWidth / 2,
        top: top - instructI18nHeight / 2
    })
    statusGroup.add(instructI18n)
    //设置指令名文字
    clearGroupObject(statusGroup, `${id}_status6_value`)
    const unit = instruct?.template?.unit || ''
    const instructValue = new IText(String(instruct.value) + unit, {
        fontSize: valueSize * scaleX,
        textAlign: 'center',
        fill: '#1B1D1F',
        fontFamily: 'PingFang',
        id: `${id}_status6_value`,
        parentId: `${id}_status6_group`,
        originX: 'center',
        originY: 'center',
        left: left,
        top: top + 8 * scaleX,
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    const instructValueHeight = instructValue.getBoundingRect().height
    const instructValueWidth = instructValue.getBoundingRect().width
    instructValue.set({
        left: left - (width * scaleX) / 2 + instructValueWidth / 2,
        top: top + instructValueHeight / 2
    })
    setReadonlyObject(instructValue)
    statusGroup.add(instructValue)
    self.canvas.requestRenderAll()
    // }
}
