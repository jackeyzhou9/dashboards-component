<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'

import { GroupInstructionType, ControllerOptionsType, ObjectType } from '@/types'
import { ElSelect, ElOption, ElCheckbox, ElCascader } from 'element-plus'
import { getDevices, getTaskList } from '@/lib/api'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()

interface Props {
    config?: any
    header?: any
}
const prop = defineProps<Props>()

interface Emits {
    (e: 'configChange', value: ControllerOptionsType): void
    (e: 'save'): void
    (e: 'close'): void
}
const emit = defineEmits<Emits>()
const configObj = ref<ControllerOptionsType>(
    prop.config || {
        width: 0,
        height: 0,
        ObjectList: [],
        ObjectSourceList: [],
        ObjectActiveId: '',
        GroupInstructions: []
    }
)
const rootElement = ref()
const deviceList = ref<any[]>([])
const getCurrentDevices = (instruct: GroupInstructionType): { value: string; label: string }[] => {
    let devices: any[] = [...deviceList.value]
    if (instruct?.deviceList?.length) {
        const deviceId = instruct.deviceList[0]
        const device = deviceList.value.find(item => item.id === deviceId)
        if (device) {
            devices = devices.filter(
                item => item.deviceProfile.customId === device.deviceProfile.customId
            )
        }
    }
    return devices.map(item => ({ label: item.name, value: item.id }))
}
const getAllDevices = () => {
    const devices: any[] = [...deviceList.value]
    return devices.map(item => ({ label: item.name, value: item.id }))
}
watch(
    () => prop.config,
    () => {
        setConfigObj()
    }
)
const setConfigObj = () => {
    configObj.value = prop.config || {
        width: 0,
        height: 0,
        ObjectList: [],
        ObjectSourceList: [],
        ObjectActiveId: '',
        GroupInstructions: []
    }
}

const emitConfigChange = () => {
    const eventConfigObj = { ...configObj.value }
    emit('configChange', eventConfigObj)
}
const singleControl = (e: any, instruct: GroupInstructionType) => {
    if (e) {
        instruct.selectiveType = ''
        instruct.groupControl = false
        if (instruct.deviceList.length >= 2) instruct.deviceList.length = 1
        emitConfigChange()
    }
}
const multipleControl = (e: any, instruct: GroupInstructionType) => {
    if (e) {
        // single.value = false
        // ctlType.value = 'multiple'
        instruct.groupControl = true
        instruct.selectiveType = ''
        emitConfigChange()
    }
}
const changeSreen = (instruct: any) => {
    instruct.selectiveType = 'scene'
    emitConfigChange()
}
// 当前选中的Ojbect Id;
const getCurrentActiveObjectId = (): string => {
    return configObj.value?.ObjectActiveId || ''
}
// 当前ActiveObject
const getCurrentActiveObject = (): ObjectType | undefined => {
    return configObj.value?.ObjectList?.find(
        (obj: ObjectType) => obj.id === getCurrentActiveObjectId()
    )
}
// 当前ActiveObject相关的群组指令
const getCurrentGroupInstructions = (): GroupInstructionType[] => {
    const list =
        configObj.value?.GroupInstructions?.filter(
            (instruct: GroupInstructionType) => instruct.objectId === getCurrentActiveObjectId()
        ) || []

    const instruct = list[0] || { controlType: '', selectiveType: '' }
    if (instruct.selectiveType === 'scene') {
        const newList = sceneList.value.filter(
            ele => !ele.showKeys || ele.showKeys.some(ele => ele === instruct.controlType)
        )
        if (choiceSencen.length !== newList.length) {
            choiceSencen = newList
        }
    }
    return list
}
// 添加设备指令配置
const addGroupInstructConfig = () => {
    if (!configObj.value?.GroupInstructions) {
        configObj.value!.GroupInstructions = []
    }
    configObj.value!.GroupInstructions.push({
        objectId: configObj.value?.ObjectActiveId || '',
        deviceList: [],
        cmd: '',
        value: '',
        instructionInfo: undefined,
        updateTime: 0
    })
    emitConfigChange()
}
// 删除设备指令配置
// const removeGroupInstructConfig = (instruct: GroupInstructionType) => {
//     configObj.value!.GroupInstructions = configObj.value!.GroupInstructions.filter(
//         d => d != instruct
//     )
//     emitConfigChange()
// }
const getCurrentCmds = (instruct: GroupInstructionType): { value: string; label: string }[] => {
    if (!instruct.deviceList.length) return []
    const deviceId = instruct.deviceList[0]
    const device = deviceList.value.find(dev => dev.id === deviceId)
    const currentObj = getCurrentActiveObject()
    const type = currentObj?.type
    return (
        device?.cmds
            ?.filter(
                (item: { template: { type: string | undefined } }) =>
                    item.template?.type === type &&
                    !isEnumTypeComp(currentObj?.name || '', item?.template || undefined)
            )
            .map((item: any) => ({
                value: item.name,
                label: getI18n(item.name, device)
            })) || []
    )
}
const getCurrentTemplate = (instruct: GroupInstructionType): any => {
    if (!instruct.deviceList.length) return []
    const deviceId = instruct.deviceList[0]
    const device = deviceList.value.find(dev => dev.id === deviceId)
    const cmdObj = device.cmds.find(
        (cmd: { name: string | undefined }) => cmd.name === instruct.cmd
    )
    return cmdObj?.template
}

const getCurrentStatusTemplate = (instruct: GroupInstructionType): any => {
    if (!instruct.deviceList.length) return []
    const deviceId = instruct.deviceList[0]
    const device = deviceList.value.find(dev => dev.id === deviceId)
    const cmdObj = device.states.find(
        (cmd: { name: string | undefined }) => cmd.name === instruct.state
    )
    return cmdObj?.template
}
// 获取当前指令的信息 i18n / icon
const getCurrentInstructionInfo = (instruct: GroupInstructionType): any => {
    if (!instruct.deviceList.length) return []
    const deviceId = instruct.deviceList[0]
    const device = deviceList.value.find(dev => dev.id === deviceId)
    const info = device.instruction?.[instruct.state || '']
    return info
}
// 获取当前指令的 当前值
const getCurrentStateValue = (instruct: GroupInstructionType): any => {
    if (!instruct.deviceList.length) return []
    const deviceId = instruct.deviceList[0]
    const device = deviceList.value.find(dev => dev.id === deviceId)
    const value = device.status?.[instruct.state as string]
    return value
}

// 获取更新时间
const getCurrentUpdateTime = (instruct: GroupInstructionType): any => {
    if (!instruct.deviceList.length) return []
    const deviceId = instruct.deviceList[0]
    const device = deviceList.value.find(dev => dev.id === deviceId)
    const updateTime = device.updatedAt
    return updateTime
}
// 国际化
const getI18n = (key: string, device: { instruction: { [x: string]: { i18n: {} } } }) => {
    const intObj: { en?: string; 'zh-cn'?: string; 'zh-tw'?: string } =
        device?.instruction?.[key]?.i18n || {}
    const locale = localStorage.getItem('fusquare:locale') || ''
    return intObj?.[locale as 'en' | 'zh-cn' | 'zh-tw'] || key
}
const getCurrentStates = (instruct: GroupInstructionType): { value: string; label: string }[] => {
    const currentObj = getCurrentActiveObject()
    if (currentObj?.category === 'status_update_time' && instruct.deviceList?.length) {
        return [
            {
                value: 'updateTime',
                label: $t('updateTime')
            }
        ]
    }
    if (!instruct.deviceList.length) return []
    const deviceId = instruct.deviceList[0]
    const device = deviceList.value.find(dev => dev.id === deviceId)
    const type = getCurrentActiveObject()?.type

    let option = []

    // "Segmenter" Level SwitchString 這三個都是枚举类型的组件

    if (currentObj?.category === 'controller') {
        option =
            device?.states
                ?.filter(
                    (item: { template: { type: string | undefined } }) =>
                        item.template?.type === type &&
                        !isEnumTypeComp(currentObj.name, item?.template)
                )
                .map((item: { name: any; template: any }) => {
                    return {
                        value: item.name,
                        label: getI18n(item.name, device)
                    }
                }) || []
    } else {
        option =
            device?.states
                .filter(
                    (itemFil: any) =>
                        !isEnumTypeComp(currentObj?.name || '', itemFil?.template || undefined)
                )
                .map((item: any) => ({
                    value: item.name,
                    label: getI18n(item.name, device)
                })) || []
    }
    return option
}

const onSingleSelectDev = (e: any, instruct: GroupInstructionType) => {
    // instruct.deviceList = singleDevice.value ? [singleDevice.value] : []
    instruct.deviceList = e ? [e] : []
    instruct.state = ''
    instruct.cmd = ''
    instruct.value = ''
    delete instruct.template
    emitConfigChange()
}
const onMultipleSelectDev = (e: any, instruct: GroupInstructionType) => {
    // singleDevice.value = instruct.deviceList[0] || ''
    instruct.deviceList = e
    instruct.state = ''
    instruct.cmd = ''
    instruct.value = ''
    delete instruct.template
    emitConfigChange()
}
watch(
    () => getCurrentActiveObjectId(),
    () => {
        if (!getCurrentGroupInstructions().length) {
            addGroupInstructConfig()
        }
    }
)
const controlList = [
    {
        label: $t('runScenario'),
        value: 'run'
    },
    {
        label: $t('enableScene'),
        value: 'enable'
    },
    {
        label: $t('closeScene'),
        value: 'close'
    }
]
const props = { multiple: true }
const sceneList = ref<
    {
        category: string
        label: string
        value: string
        children: { label: string; value: string }[]
        showKeys?: string[]
    }[]
>([
    {
        label: $t('scheduledTasks'),
        value: 'scheduledTasks',
        category: 'Timed',
        children: []
    },
    {
        label: $t('scenarioTasks'),
        value: 'scenarioTasks',
        category: 'Scene',
        children: []
    },
    {
        label: $t('warningTask'),
        value: 'warningTask',
        category: 'Alarm',
        children: []
    },

    {
        label: $t('oneClickExecution'),
        value: 'oneClickExecution',
        category: 'Perform',
        showKeys: ['run'],
        children: []
    }
])
let choiceSencen: {
    category: string
    label: string
    value: string
    children: { label: string; value: string }[]
    showKeys?: string[]
}[] = []
const getSceneList = async () => {
    const { list } = (await getTaskList(prop.header)) as { list: any[] }
    list &&
        list.forEach(element => {
            sceneList.value
                .find(ele => ele.category === element.category)
                ?.children.push({
                    value: element.id,
                    label: element.name
                    // FIXME: 需要一个 disabled 字段
                    // disabled: !element.canUse
                })
        })
}
getSceneList()
const changeControlType = (instruct: GroupInstructionType) => {
    instruct.taskChoice = []
    emitConfigChange()
}
const formatTaskList = (instruct: GroupInstructionType) => {
    const obj: any = {}
    instruct.taskChoice?.forEach((ele: any) => {
        if (!obj[ele[0]]) {
            obj[ele[0]] = 0
        }
        obj[ele[0]]++
    })
    return (
        Object.keys(obj).map(ele => ({
            label: sceneList.value.find(findEle => findEle.value === ele)?.label,
            num: obj[ele]
        })) || []
    )
}

// 判断是否是枚举类型的组件  //"Segmenter" Level SwitchString 這三個都是枚举类型的组件
function isEnumTypeComp(objName: string, template: any) {
    if (objName === 'Segmenter' || objName === 'Level' || objName === 'SwitchString') {
        if (template?.enum?.length) {
            return false
        } else {
            return true
        }
    } else {
        return false
    }
}
// watch(()=>prop.singleControl)
onMounted(async () => {
    setConfigObj()
    const data: any = await getDevices(prop.header)
    deviceList.value = data.list || []
    if (!getCurrentGroupInstructions().length) {
        addGroupInstructConfig()
    }
})
</script>
<template>
    <div class="ctr-device-data-set" ref="rootElement">
        <template v-for="instruct in getCurrentGroupInstructions()" :key="instruct.objectId">
            <div class="ctl-type" v-if="getCurrentActiveObject()?.category === 'controller'">
                <div class="ctlLabel">{{ $t('selectiveType') }}</div>
                <div class="chkbox">
                    <el-checkbox
                        :model-value="!instruct.groupControl && !instruct.selectiveType"
                        @change="e => singleControl(e, instruct)"
                    >
                        {{ $t('singleControl') }}</el-checkbox
                    >
                    <el-checkbox
                        :model-value="Boolean(instruct.groupControl && !instruct.selectiveType)"
                        @change="e => multipleControl(e, instruct)"
                        >{{ $t('groupControl') }}</el-checkbox
                    >
                    <el-checkbox
                        v-if="['boolean', 'button'].includes(getCurrentActiveObject()?.type || '')"
                        :model-value="instruct.selectiveType === 'scene'"
                        @change="changeSreen(instruct)"
                        >{{ $t('scene') }}</el-checkbox
                    >
                </div>
            </div>

            <div class="ctr-dev">
                <div
                    v-if="instruct.selectiveType === 'scene'"
                    style="display: flex; align-items: flex-start"
                >
                    <div class="ctrBox">
                        <div class="ctlLabel">{{ $t('controlType') }}</div>
                        <el-select
                            v-model="instruct.controlType"
                            filterable
                            :placeholder="$t('controlType')"
                            @change="changeControlType(instruct)"
                        >
                            <el-option
                                v-for="item in controlList"
                                :key="item.value"
                                :label="item.label"
                                :value="item.value"
                            />
                        </el-select>
                    </div>
                    <div
                        v-if="instruct.controlType"
                        class="ctrBox control-type"
                        style="align-items: flex-start; position: relative"
                    >
                        <div class="ctlLabel" style="margin-top: 10px">{{ $t('selectScene') }}</div>
                        <!-- 选择之后显示内容 -->
                        <div
                            v-if="instruct.taskChoice?.length"
                            style="
                                width: 370px;
                                height: 36px;
                                border-top-left-radius: var(
                                    --el-input-border-radius,
                                    var(--el-border-radius-base)
                                );
                                border-bottom-left-radius: var(
                                    --el-input-border-radius,
                                    var(--el-border-radius-base)
                                );
                                border: 1px solid
                                    var(--el-input-border-color, var(--el-border-color));
                                border-right: 0;
                                position: absolute;
                                left: 64px;
                                background-color: #fff;
                                z-index: 1;
                                box-sizing: border-box;
                                pointer-events: none;
                                display: flex;
                                align-items: center;
                            "
                        >
                            <div
                                v-for="item in formatTaskList(instruct)"
                                :key="item.label"
                                style="
                                    padding: 0 6px;
                                    height: 26px;
                                    background: #f6f6f6;
                                    border-radius: 3px;
                                    border: 1px solid #e2e4f0;
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;
                                    box-sizing: border-box;
                                    margin-left: 3px;
                                "
                            >
                                <span style="color: #1b1d1f; line-height: 18px">{{
                                    item.label
                                }}</span>
                                <span
                                    style="
                                        width: 18px;
                                        height: 18px;
                                        background: #e7ecff;
                                        border-radius: 3px;
                                        display: flex;
                                        align-items: center;
                                        justify-content: center;
                                        color: #4166ff;
                                        margin-left: 6px;
                                        line-height: 18px;
                                    "
                                    >{{ item.num }}</span
                                >
                            </div>
                        </div>

                        <!--  -->
                        <el-cascader
                            v-model="instruct.taskChoice"
                            style="width: 400px"
                            collapse-tags
                            :options="choiceSencen"
                            :props="props"
                            :placeholder="$t('selectScene')"
                            clearable
                            @change="emitConfigChange"
                        />
                    </div>
                </div>
                <template v-else>
                    <div class="ctrBox">
                        <div class="ctlLabel">{{ $t('choiceDevice') }}</div>
                        <el-select
                            v-if="!instruct.groupControl"
                            class="dev"
                            filterable
                            :placeholder="$t('choiceDevice')"
                            :model-value="instruct.deviceList[0]"
                            clearable
                            @change="e => onSingleSelectDev(e, instruct)"
                        >
                            <el-option
                                v-for="item in getAllDevices()"
                                :key="item.value"
                                :label="item.label"
                                :value="item.value"
                            />
                        </el-select>
                        <el-select
                            v-else
                            class="dev"
                            clearable
                            filterable
                            :placeholder="$t('choiceDevice')"
                            :model-value="instruct.deviceList"
                            @change="e => onMultipleSelectDev(e, instruct)"
                            :multiple="true"
                        >
                            <el-option
                                v-for="item in getCurrentDevices(instruct)"
                                :key="item.value"
                                :label="item.label"
                                :value="item.value"
                            />
                        </el-select>
                    </div>
                    <div class="ctrBox" v-if="!instruct.groupControl">
                        <div class="ctlLabel">{{ $t('statusInstruction') }}</div>
                        <el-select
                            class="state"
                            clearable
                            filterable
                            :placeholder="$t('statusInstruction')"
                            :model-value="instruct.state"
                            @change="
                                (val: string) => {
                                    instruct.state = val
                                    instruct.value = getCurrentStateValue(instruct)
                                    instruct.template = getCurrentStatusTemplate(instruct)
                                    instruct.instructionInfo = getCurrentInstructionInfo(instruct)
                                    instruct.updateTime = getCurrentUpdateTime(instruct)
                                    emitConfigChange()
                                }
                            "
                        >
                            <el-option
                                v-for="item in getCurrentStates(instruct)"
                                :key="item.value"
                                :label="item.label"
                                :value="item.value"
                            />
                        </el-select>
                    </div>
                    <div class="ctrBox" v-if="getCurrentActiveObject()!.category === 'controller'">
                        <div class="ctlLabel">{{ $t('controlInstruction') }}</div>
                        <el-select
                            class="cmd"
                            clearable
                            filterable
                            :model-value="instruct.cmd"
                            :placeholder="$t('controlInstruction')"
                            @change="
                                (val: any) => {
                                    instruct.cmd = val
                                    instruct.template = getCurrentTemplate(instruct)
                                    instruct.value = ''
                                    emitConfigChange()
                                }
                            "
                        >
                            <el-option
                                v-for="item in getCurrentCmds(instruct)"
                                :key="item.value"
                                :label="item.label"
                                :value="item.value"
                            />
                        </el-select>
                    </div>
                </template>
            </div>
        </template>
    </div>
</template>

<style lang="scss" scoped>
:host {
    width: 100%;
}
.ctl-type {
    display: flex;
    align-items: center;
    margin-left: 5px;
}
.ctl-type .ctlLabel {
    margin-right: 12px;
    font-size: 12px;
    color: #1b1d1f;
}
.ctr-dev {
    margin: 10px 5px;
    display: flex;
}
.ctr-dev .ctrBox {
    display: flex;
    align-items: center;
    margin: 10px 40px 10px 0px;
}
.ctr-dev .ctrBox .el-select {
    min-width: 210px;
    --el-select-input-focus-border-color: #4166ff;
    border-radius: 16px;
    width: auto;
}
.ctr-dev .ctrBox .el-select .el-select__wrapper {
    border-radius: 6px;
}
.ctr-dev .ctrBox .ctlLabel {
    margin-right: 16px;
    font-size: 12px;
    color: #1b1d1f;
    white-space: nowrap;
    line-height: 12px;
}
.el-cascader .el-input.is-focus .el-input__wrapper {
    box-shadow: 0 0 0 1px var(--el-input-border-color, var(--el-border-color)) inset;
}
.control-type {
    :deep(.el-input__inner) {
        width: auto;
    }
    :deep(.el-input.is-focus .el-input__wrapper) {
        box-shadow: 0 0 0 1px var(--el-input-border-color, var(--el-border-color)) inset;
    }
}
.ctr-dev .ctrBox .el-select :deep(.el-select__wrapper) input {
    box-shadow: none;
}
</style>
