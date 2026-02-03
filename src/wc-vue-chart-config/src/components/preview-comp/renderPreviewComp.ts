// 渲染预览组件

import { ControllerOptionsType, GroupInstructionType } from '@/types'
import { clearObject, setReadonlyObject } from '../lib/util'
import { drwaNumContr } from './ctr-comp/contrNum'
import { drawSlider1 } from './ctr-comp/contrSlider1'
import { drawLevelControl } from './ctr-comp/levelControl'
import { setSegmenter2 } from './ctr-comp/segmenterControl'
import { sendComdControl } from './ctr-comp/sendComd'
import { sliderControl } from './ctr-comp/sliderControl'
import { switchBooleanControl } from './ctr-comp/switchBooleanControl'
import { switchStringControl } from './ctr-comp/switchStringControl'
import { setTemperatureControl } from './ctr-comp/temperatureControl'
import { updateTime } from './status-comp/updateTime'
import { statusStyleComp1 } from './status-comp/statusStyleComp1'
import { statusStyleComp2 } from './status-comp/statusStyleComp2'

type SelftType = {
    zIndex: number
    edit: boolean
    ControllerOptions: ControllerOptionsType
    bindEvent: Function
    canvas: any
    getImageObject: Function
    getImageObjectByUrl: Function
    loadImageUrl: Function
    sendInstruct: Function
    hasInstructions: Function
}

// 控制组件绘制方法映射
const contrCompMap = {
    TemperatureControl: setTemperatureControl,
    Segmenter: setSegmenter2,
    Level: drawLevelControl,
    Slider: sliderControl,
    SwitchString: switchStringControl,
    SwitchBoolean1: switchBooleanControl,
    SwitchBoolean2: switchBooleanControl,
    SwitchBoolean3: switchBooleanControl,
    SendComd: sendComdControl,
    NumControl: drwaNumContr,
    NumSlider1: drawSlider1,
    Status1: statusStyleComp1,
    Status2: statusStyleComp2,
    Status3: statusStyleComp2,
    Status4: statusStyleComp1,
    Status5: statusStyleComp1,
    Status6: statusStyleComp1,
    Status7: statusStyleComp1,
    Status8: updateTime,
    UpdateTime: updateTime,
    StatusCompLevel: statusStyleComp1,
    StatusCompVertical: statusStyleComp2
}

export async function renderComp(element: any, self: SelftType) {
    const { ControllerOptions } = self
    const { name, id } = element
    const instruct: GroupInstructionType | undefined = ControllerOptions?.GroupInstructions?.find(
        (item: GroupInstructionType) => item.objectId === id
    ) || {
        objectId: '',
        deviceList: [],
        instructionInfo: '',
        updateTime: 0
    }
    clearObject(self.canvas, id)
    const drawFunc = contrCompMap[name]
    const object = await drawFunc(element, self, instruct)
    object.setControlsVisibility({
        mb: false,
        ml: false,
        mr: false,
        mt: false,
        mtr: false
    })
    return object
}

/**
 * 如果组件没有绑定指令 那么 绘制绘制基础
 * @param element
 * @param self
 * @returns
 */
export async function renderViewComp(element: any, self: SelftType) {
    const { ControllerOptions } = self
    const { name, id } = element
    const instruct: GroupInstructionType | undefined = ControllerOptions?.GroupInstructions?.find(
        (item: GroupInstructionType) => item.objectId === id
    ) || {
        objectId: '',
        deviceList: [],
        instructionInfo: '',
        updateTime: 0
    }
    clearObject(self.canvas, id)
    const drawFunc = contrCompMap[name]
    const object = await drawFunc(element, self, instruct)
    object.setControlsVisibility({
        mb: false,
        ml: false,
        mr: false,
        mt: false,
        mtr: false
    })
    setReadonlyObject(object)
    object.set({
        hoverCursor: 'pointer'
    })
    object.on('mousedown', e => {
        // e.target.set({ opacity: 0.6 })
        // self.canvas?.renderAll()
        if (self.edit) return
        self.sendInstruct(e.target)
    })
}
