// import { WcChartController } from './wc-chart-controller'
import * as fabric from 'fabric'
export function textComponent(element: any, self: any) {
    const {
        name,
        url,
        path,
        top,
        left,
        width,
        height,
        zoomX,
        zoomY,
        opacity,
        angle,
        scaleX,
        scaleY,
        id,
        text
    } = element
    //文本
    const Text = fabric.Textbox
    const object = new Text(text, {
        fontSize: 18,
        textAlign: 'center'
    })

    object.set({
        name,
        url,
        path,
        top,
        left,
        width,
        height,
        zoomX,
        zoomY,
        opacity,
        angle,
        scaleX,
        scaleY,
        originX: 'center',
        originY: 'center',
        id
    })

    if (!self.edit) {
        //非编辑状不允许编辑
        object.set({
            lockRotation: true,
            lockMovementY: true,
            lockMovementX: true,
            hasControls: false,
            selectable: false
        })
        //必须是在配置好指令的情况下才变手型
        if (self.hasInstructions(id)) {
            object.set({
                hoverCursor: 'pointer',
                moveCursor: 'pointer'
            })
        } else {
            object.set({
                hoverCursor: 'default',
                moveCursor: 'default'
            })
        }
    } else {
        object.set({ backgroundColor: '#ffffff', borderColor: '#dbdbdb', hasBorders: true })
    }
    // self.bindEvent(object)
    self.canvas?.add(object)
    // self.zIndex++
    // object.moveTo(self.zIndex)
}
