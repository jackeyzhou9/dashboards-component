// 常用组件
import {
    ControllerOptionsType,
    GroupInstructionType,
    SpecificCommonComponentType,
    SpecificCommonComponents,
    StatusComponents
} from '@/types'
import { setTemperatureControl } from './control-device/temperatureControl'
import { setSegmenter2 } from './control-device/segmenterControl2'
import { drawLevelControl } from './control-device/levelControl'
import { sliderControl } from './control-device/sliderControl'
import { switchStringControl } from './control-device/switchStringControl'
import { switchBooleanControl } from './control-device/switchBooleanControl'
import { clearObject, clearObjectById, formatTime, setReadonlyObject } from './lib/util'
import { ElMessage } from 'element-plus'
import { getDevices, execPanelTask } from '@/lib/api'
import useTranslate from '@/hook/useTranslate'
import { sendComdControl } from './control-device/sendComd'
import { drwaNumContr } from './control-device/contrNum'
import { drawSlider1 } from './control-device/contrSlider1'
import { statusStyleComp1 } from './status-device/statusStyleComp1'
import { statusStyleComp2 } from './status-device/statusStyleComp2'
import { updateTimeFunc } from './status-device/updateTime'
import { renderViewComp } from './preview-comp/renderPreviewComp'

const { $t } = useTranslate()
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
    NumSlider1: drawSlider1
}
// 状态组件绘制方法映射
const statusCompMap = {
    Status1: statusStyleComp1,
    Status2: statusStyleComp2,
    Status3: statusStyleComp2,
    Status4: statusStyleComp1,
    Status5: statusStyleComp1,
    Status6: statusStyleComp1,
    Status7: statusStyleComp1,
    Status8: updateTimeFunc,
    UpdateTime: updateTimeFunc,
    StatusCompLevel: statusStyleComp1,
    StatusCompVertical: statusStyleComp2
}
let deviceList:
    | {
          id: string
          instruction: Record<
              string,
              {
                  i18n: Record<string, string>
                  icon: Record<string, string>
              }
          >
      }[]
    | null = null
let flag = false
let promiseSuc = []
const getDeviceList = async header => {
    if (flag) {
        return new Promise(suc => promiseSuc.push(suc))
    } else {
        flag = true
        const data: any = await getDevices(header)
        deviceList = data.list || []
        promiseSuc.forEach(ele => {
            setTimeout(() => {
                ele()
            }, 0)
        })
        promiseSuc = []
        flag = false
    }
}
export async function deviceComponent(
    element: any,
    self: SelftType,
    header,
    dashboardId: number | string
) {
    const { ControllerOptions } = self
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

    const instruct: GroupInstructionType | undefined = ControllerOptions?.GroupInstructions?.find(
        (item: GroupInstructionType) => item.objectId === id
    ) || {
        objectId: '',
        deviceList: [],
        instructionInfo: '',
        updateTime: 0
    }

    clearObject(self.canvas, id)
    const object = await self.getImageObject(id)
    if (!self.edit) {
        setReadonlyObject(object)
    }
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
        id,
        text,
        lockRotation: true
    })
    object.setControlsVisibility({
        mb: false,
        ml: false,
        mr: false,
        mt: false,
        mtr: false
    })
    // 是否绑定了指令 默认绑定了
    let bindInstruct = true
    // 没有配置设备时处理
    // 如果是控制组件 群控的话 没有cmd 就是没配置 单控的话 没有cmd 或者 state 就是没配置
    // 如果是状态组件 没有配置状态 就是没配置)
    if (
        element.category === 'controller' &&
        instruct.selectiveType === 'scene' &&
        instruct?.taskChoice?.length
    ) {
        // 选择场景
        // 执行任务
        self.sendInstruct = async () => {
            await execPanelTask(header, id, dashboardId)
            ElMessage({
                message: $t('executionSucceeded'),
                type: 'success'
            })
        }
    } else if (
        (element.category === 'controller' &&
            ((instruct.groupControl && !instruct.cmd) ||
                (!instruct.groupControl && (!instruct.cmd || !instruct.state)))) ||
        (element.category === 'status' && !instruct.state)
    ) {
        bindInstruct = false
        self.sendInstruct = () => {
            ElMessage({
                message: $t('instructionNotConfiguredYet'),
                type: 'warning'
            })
        }
    }

    if (
        instruct &&
        instruct?.template &&
        element.type === 'number' &&
        name === 'TemperatureControl'
    ) {
        const step = instruct.template?.step || 1
        const maximum = instruct.template?.maximum ?? 0
        const minimum = instruct.template?.minimum ?? 0
        const stepNum = (maximum - minimum) / step

        if (instruct.cmd && (stepNum > 50 || stepNum < 1)) {
            bindInstruct = false
            self.sendInstruct = () => {
                ElMessage({
                    message: $t('thisDeviceIsNotCompatibleWithThisComponent'),
                    type: 'warning'
                })
            }
        }
    }
    await getDeviceList(header)
    // 同步指令国际化
    if (instruct?.deviceList?.[0] && deviceList.find(ele => ele.id === instruct.deviceList[0])) {
        const deviceObj = deviceList.find(ele => ele.id === instruct.deviceList[0])
        instruct.instructionInfo =
            deviceObj?.instruction?.[instruct.state] || instruct.instructionInfo
    }
    if (isControlComponents(name) && bindInstruct) {
        const drawFunc = contrCompMap[name]
        await drawFunc(element, self, instruct)
    } else if (isStatusComponents(name) && bindInstruct) {
        // 改成上面请求
        // await getDeviceList(header)
        if (instruct?.deviceList.length) {
            const deviceObj = deviceList.find(ele => ele?.id === instruct.deviceList[0])
            instruct!.instructionInfo = deviceObj?.instruction[instruct.state as string]
        }
        // 对没有设置设备的做处理
        instruct!.instructionInfo = instruct?.instructionInfo || {
            i18n: {
                en: 'No device set',
                'zh-cn': '未设置设备',
                'zh-tw': '未設置設備'
            },
            icon: undefined
        }
        const tipsKey =
            instruct!.instructionInfo.i18n[localStorage.getItem('fusquare:locale') || 'en']
        switch (name) {
            case 'Status5':
            case 'Status7':
                instruct!.value = instruct?.value || tipsKey
                break
        }

        const drawStatusFunc = statusCompMap[name]
        if (name === 'Status8' || name === 'UpdateTime') {
            instruct!.value = instruct?.updateTime ? formatTime(instruct?.updateTime) : tipsKey
        }
        const statusGroup = await drawStatusFunc(element, self, instruct)
        await clearObjectById(self.canvas, `${element.id}_status_group`)
        self.canvas.add(statusGroup)
    } else {
        await renderViewComp(element, self)
    }
}

// 设置hover效果
// const bindObjectEvent = (object: any, self: any) => {
//     // 非编辑状不允许编辑
//     object.set({
//         lockRotation: true,
//         lockMovementY: true,
//         lockMovementX: true,
//         hasControls: false,
//         selectable: false
//     })

//     object.set({
//         hoverCursor: 'pointer',
//         moveCursor: 'pointer'
//     })

//     // object.on('mouseover', e => {
//     //     e.target.set({ opacity: 0.5 })
//     //     self.canvas?.renderAll()
//     // })
//     // object.on('mouseout', e => {
//     //     if (!e.target) return
//     //     e.target.set({ opacity: 1 })
//     //     self.canvas?.renderAll()
//     // })
//     // object.on('mousedown', e => {
//     //     e.target.set({ opacity: 0.6 })
//     //     self.canvas?.renderAll()
//     //     if (self.edit) return
//     //     self.sendInstruct(e.target)
//     // })
//     // object.on('mouseup', e => {
//     //     e.target.set({ opacity: 1, zoomX: 1, zoomY: 1 })
//     //     self.canvas?.renderAll()
//     // })
// }

/**
 * 是通用控制组件
 * @param name 组件名称
 * @returns 是否是通用控制组件
 */
const isControlComponents = (name: SpecificCommonComponentType): boolean => {
    return SpecificCommonComponents.includes(name)
}

const isStatusComponents = (name: string): boolean => {
    return StatusComponents.includes(name)
}
