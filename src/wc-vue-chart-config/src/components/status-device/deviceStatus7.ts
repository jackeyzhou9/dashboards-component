// 显示设备状态

import { IText, Group } from 'fabric'
import { clearObject, setReadonlyObject, clearGroupObject } from '../lib/util'
export const deviceStatus7 = async (element: any, self: any, instruct) => {
    // if (instruct?.template) {
    // 首先画一个矩形背景
    // 创建一个带圆角的矩形
    const { top, left, zoomX, zoomY, opacity, angle, scaleX, id } = element

    // 创建一个组
    clearObject(self.canvas, `${id}_status7_group`)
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
        id: `${id}_status7_group`,
        parentId: id,
        zoomX,
        zoomY
    })

    setReadonlyObject(statusGroup)
    self.canvas.add(statusGroup)

    //设置指令名文字
    clearGroupObject(statusGroup, `${id}_status7_value`)
    const unit = instruct?.template?.unit || ''
    const instructValue = new IText(String(instruct.value) + unit, {
        fontSize: 14 * (instruct.deviceList?.length ? scaleX : 1),
        textAlign: 'center',
        fill: '#1B1D1F',
        fontFamily: 'PingFang',
        id: `${id}_status7_value`,
        parentId: `${id}_status7_group`,
        originX: 'center',
        originY: 'center',
        left: left,
        top: top,
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    setReadonlyObject(instructValue)
    statusGroup.add(instructValue)
    self.canvas.requestRenderAll()
    // }
}
