// 显示设备状态

import { Group, IText } from 'fabric'
import { clearObject, setReadonlyObject, clearGroupObject, loadImageUrl } from '../lib/util'
export const deviceStatus5 = async (element: any, self: any, instruct) => {
    const { icon } = instruct.instructionInfo
    const iconUrl = icon['light'] || icon['default']

    // if (instruct?.template) {
    // 创建一个带圆角的矩形
    const { top, left, zoomX, zoomY, opacity, angle, scaleX, scaleY, id, width, height } = element

    // 创建一个组
    clearObject(self.canvas, `${id}_status5_group`)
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
        id: `${id}_status5_group`,
        parentId: id,
        zoomX,
        zoomY
    })

    setReadonlyObject(statusGroup)
    self.canvas.add(statusGroup)

    const imageSize = 24
    const valueSize = 8

    clearGroupObject(statusGroup, `${id}_status5_icon`)
    const objImg = await loadImageUrl(iconUrl, imageSize, scaleX, scaleY)
    // 图片的位置 9 是距离 背景左边的 固定宽度
    const imageLeft = left - (width * scaleX) / 2 + (imageSize * scaleX) / 2 + 9 * scaleX
    objImg.set({
        name: `${id}_status5_icon`,

        left: imageLeft,
        top: top,
        zoomX,
        zoomY,
        opacity,
        angle,
        originX: 'center',
        originY: 'center',
        id: `${id}_status5_icon`,
        value: 0,
        hoverCursor: 'pointer',
        moveCursor: 'default',
        parentId: `${id}_status5_group`
    })
    setReadonlyObject(objImg)
    statusGroup.add(objImg)
    //设置指令名文字
    clearGroupObject(statusGroup, `${id}_status5_value`)
    const unit = instruct?.template?.unit || ''
    const instructValue = new IText(String(instruct.value) + unit, {
        fontSize: valueSize * (instruct.deviceList?.length ? scaleX : 2),
        textAlign: 'center',
        fill: '#1B1D1F',
        fontFamily: 'PingFang',
        id: `${id}_status5_value`,
        parentId: `${id}_status5_group`,
        originX: 'center',
        originY: 'center',
        left: left,
        top: top,
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    const instructValueWidth = instructValue.getBoundingRect().width
    instructValue.set({
        left: imageLeft + (imageSize * scaleX) / 2 + 3 * scaleX + instructValueWidth / 2,
        top: top
    })
    setReadonlyObject(instructValue)
    statusGroup.add(instructValue)
    self.canvas.requestRenderAll()
    // }
}
