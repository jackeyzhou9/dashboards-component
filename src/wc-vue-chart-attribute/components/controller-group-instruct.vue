<script setup lang="ts">
import { onMounted, ref, watch, inject } from 'vue'
import { ControllerOptionsType, GroupInstructionType, max_height, max_width } from '@/types'
import { getDevices } from '@/lib/api'
import { ElSelect, ElOption } from 'element-plus'
interface Props {
    config?: string
}
const prop = defineProps<Props>()

interface Emits {
    (e: 'configChange', value: ControllerOptionsType): void
}
const emit = defineEmits<Emits>()
const configObj = ref<ControllerOptionsType>(
    JSON.parse(prop.config || 'null') || {
        nterpolation: 'smooth',
        lineWidth: 1,
        lineColor: '',
        fillOpacity: 1,
        fillColor: ''
    }
)
const rootElement = ref()
const emitConfigChange = () => {
    const EventConfigObj: ControllerOptionsType = { ...configObj.value }
    emit('configChange', EventConfigObj)
}
const getRoot = () => {
    return rootElement.value?.getRootNode()
}
const deviceList = ref<any[]>([]) //设备列表
const headerObj: any = inject('headerObj')
//当前选中的Ojbect;
const getCurrentActiveObjectId = (): string => {
    return configObj.value?.ObjectActiveId || ''
}

//当前ActiveObject相关的群组指令
const getCurrentGroupInstructions = (): GroupInstructionType[] => {
    return (
        configObj.value?.GroupInstructions.filter(
            (instruct: GroupInstructionType) => instruct.objectId === getCurrentActiveObjectId()
        ) || []
    )
}
//添加设备指令配置
const addGroupInstructConfig = () => {
    if (!configObj.value?.GroupInstructions) {
        configObj.value!.GroupInstructions = []
    }
    configObj.value!.GroupInstructions.push({
        objectId: configObj.value?.ObjectActiveId || '',
        deviceList: [],
        cmd: '',
        value: ''
    })
    emitConfigChange()
}
//删除设备指令配置
const removeGroupInstructConfig = (instruct: GroupInstructionType) => {
    configObj.value!.GroupInstructions = configObj.value!.GroupInstructions.filter(
        d => d != instruct
    )
    emitConfigChange()
}
const getCurrentDevices = (instruct: GroupInstructionType): { value: string; label: string }[] => {
    let devices: any[] = [...deviceList.value]
    const deviceId = instruct.deviceList[0]
    if (deviceId) {
        const device = deviceList.value.find(item => item.id === deviceId)
        devices = devices.filter(item => item.deviceProfile.id === device.deviceProfile.id)
    }
    return devices.map(item => ({ label: item.name, value: item.id }))
}
const getCurrentCmds = (instruct: GroupInstructionType): { value: string; label: string }[] => {
    if (!instruct.deviceList.length) return []
    const deviceId = instruct.deviceList[0]
    const device = deviceList.value.find(dev => dev.id === deviceId)
    return (
        device?.cmds?.map(item => ({
            value: item.name,
            label: item.name
        })) || []
    )
}
const getCurrentTemplate = (instruct: GroupInstructionType): any => {
    if (!instruct.deviceList.length) return []
    const deviceId = instruct.deviceList[0]
    const device = deviceList.value.find(dev => dev.id === deviceId)
    const cmdObj = device.cmds.find(cmd => cmd.name === instruct.cmd)
    return cmdObj?.template
}
// const isCustomControl = () => {
//     const name: any = getCurrentActiveObject()?.name
//     return SpecificCommonComponents.includes(name)
// }
watch(
    () => prop.config,
    () => {
        setConfigObj()
    }
)
const setConfigObj = () => {
    configObj.value =
        JSON.parse(prop.config || 'null') ||
        ({
            width: 0,
            height: 0,
            ObjectList: [],
            ObjectSourceList: [],
            ObjectActiveId: '',
            GroupInstructions: [],
            DeviceInstructions: []
        } as ControllerOptionsType)
}
onMounted(async () => {
    setConfigObj()
    const res = await getDevices(headerObj)
    deviceList.value = (res as any).list
})
</script>
<template>
    <div class="controller-group-instruct" ref="rootElement">
        <div class="controller-device-instruct">
            <div class="controller-box">
                <div class="instruct-item" v-for="instruct in getCurrentGroupInstructions()">
                    <!-- {[this.renderDevice(instruct), this.renderCmds(instruct)]} -->
                    <!--Device -->
                    <div class="item box-middle instruct">
                        <div class="label">选择设备:</div>
                        <div class="enter box-middle">
                            <el-select
                                :model-value="instruct.deviceList"
                                :multiple="true"
                                options="devices.map(item => ({ label: item.name, value: item.id }))"
                                @change="
                                    (val: any) => {
                                        instruct.deviceList = val
                                        emitConfigChange()
                                    }
                                "
                            >
                                <el-option
                                    v-for="item in getCurrentDevices(instruct)"
                                    :key="item.value"
                                    :label="item.label"
                                    :value="item.value"
                                />
                            </el-select>
                        </div>
                        <div class="btns-bar box-middle">
                            <i class="del" @click="() => removeGroupInstructConfig(instruct)">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="16"
                                    height="16"
                                    fill="currentColor"
                                    class="bi bi-x"
                                    viewBox="0 0 16 16"
                                >
                                    <path
                                        d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"
                                    />
                                </svg>
                            </i>
                        </div>
                    </div>
                    <!--end device-->
                    <!-- cmds -->
                    <div class="item box-middle instruct" v-if="getCurrentCmds(instruct).length">
                        <div class="label">控制指令:</div>
                        <div class="enter box-middle">
                            <el-select
                                class="cmd"
                                :model-value="instruct.cmd"
                                @change="
                                    (val: string) => {
                                        instruct.cmd = val
                                        instruct.template = getCurrentTemplate(instruct)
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
                        <div class="btns-bar box-middle">&nbsp;</div>
                    </div>
                    <!-- end cmds-->
                </div>
                <div class="bool-bar">
                    <button
                        type="button"
                        class="wc-button btn"
                        @click="() => addGroupInstructConfig()"
                    >
                        添加指令配置
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>
<style scoped>
.controller-device-instruct .header {
    font-size: 18px;
}
.controller-box .item.instruct {
    width: 100%;
    margin: 15px 0px;
}
.controller-box .label {
    width: 80px;
}
.controller-box .item.instruct .enter,
.controller-box .item.instruct .enter .cmd,
.controller-box .item.instruct .enter .value {
    flex: 1;
}

.controller-box .opa {
    margin: 0px 10px;
}
.btns-bar {
    width: 80px;
}
.controller-box wc-select {
    flex: 1;
}
.del {
    font-size: 20px;
    margin-left: 10px;
    cursor: pointer;
}
.del > svg {
    width: 1em;
    height: 1em;
}
.del:hover {
    opacity: 0.7;
}
.instruct-item {
    padding: 0px 10px;
    border-bottom: 1px solid #dbdbdb;
    margin-bottom: 10px;
}
.bool-bar {
    margin-top: 10px;
    padding-left: 91px;
}
</style>
