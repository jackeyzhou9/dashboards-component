// import { WcChartController } from './wc-chart-controller'
export async function imageComponent(element: any, self: any) {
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

    const object = await self.getImageObject(id)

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
        text,
        id,
        lockRotation: false,
        lockMovementY: false,
        lockMovementX: false,
        hasControls: true,
        selectable: true
    })
    object.setControlsVisibility({
        mb: false,
        ml: false,
        mr: false,
        mt: false,
        mtr: false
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
    }
    // self.bindEvent(object)
    if (!self.edit) {
        bindObjectEvent(object, self)
    }
    self.canvas?.add(object)
    // self.zIndex++
    // object.moveTo(self.zIndex)
}
//设置hover效果
const bindObjectEvent = (object: any, self: any) => {
    //非编辑状不允许编辑
    // object.set({
    //     lockRotation: true,
    //     lockMovementY: true,
    //     lockMovementX: true,
    //     hasControls: false,
    //     selectable: false
    // })

    object.set({
        hoverCursor: 'pointer',
        moveCursor: 'pointer'
    })

    // object.on('mouseover', e => {
    //     e.target.set({ opacity: 0.5 })
    //     self.canvas?.renderAll()
    // })
    // object.on('mouseout', e => {
    //     if (!e.target) return
    //     e.target.set({ opacity: 1 })
    //     self.canvas?.renderAll()
    // })
    object.on('mousedown', e => {
        // e.target.set({ opacity: 0.6 })
        // self.canvas?.renderAll()
        if (self.edit) return
        self.sendInstruct(e.target)
    })
    // object.on('mouseup', e => {
    //     e.target.set({ opacity: 1, zoomX: 1, zoomY: 1 })
    //     self.canvas?.renderAll()
    // })
}
