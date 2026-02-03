// 显示设备状态

import { Group, IText } from 'fabric'
import { clearObject, setReadonlyObject, clearGroupObject, scaleObject } from '../lib/util'
import { translateColor } from '../lib/colorFilter'
import {
    UpdateTimeColorPaths,
    UpdateTimeDefaultStyle,
    UpdateTimeStyleType
} from '@/defaultCompData'
import { cloneDeep } from 'lodash-es'

export const updateTimeFunc = async (element: any, self: any, _instruct) => {
    scaleObject(element, self.zoom)
    // 经过颜色过滤器处理后的样式
    const updateTimeStyle = cloneDeep(UpdateTimeDefaultStyle)
    if (element.filter && element.filter.enable) {
        updateTimeStyle.content.value.color = '#4166FF'
    }
    const newStyleObj: UpdateTimeStyleType = translateColor(
        element.filter,
        element.style,
        updateTimeStyle,
        UpdateTimeColorPaths
    )
    const { top, left, zoomX, zoomY, opacity, angle, scaleX, id, scaleY } = element

    // 创建一个组
    clearObject(self.canvas, `${id}_updateTime_group`)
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
        id: `${id}_updateTime_group`,
        parentId: id,
        zoomX,
        zoomY
    })
    self.canvas.add(statusGroup)

    const statusValue = element.value || '2024-06-06 06:06:06'

    // 设置指令名文字
    clearGroupObject(statusGroup, `${id}_status8_value`)
    const instructValue = new IText(`${String(statusValue)}`, {
        fontSize: newStyleObj.content.value.fontSize,
        textAlign: 'center',
        fill: newStyleObj.content.value.color,
        fontFamily: 'PingFang',
        id: `${id}_status8_value`,
        parentId: `${id}_status8_group`,
        originX: 'center',
        originY: 'center',
        left: left,
        top: top,
        scaleX,
        scaleY,
        hoverCursor: 'default',
        moveCursor: 'default'
    })

    statusGroup.add(instructValue)
    self.canvas.requestRenderAll()

    setReadonlyObject(statusGroup)
    return statusGroup
}
