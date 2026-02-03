<template>
    <div class="mySelect">
        <el-form-item :label="$t('choiceDevice')">
            <el-select
                v-model="deviceId"
                class="w-210px"
                filterable
                :placeholder="$t('choiceDevice')"
                @change="changeDevice(true)"
            >
                <el-option
                    v-for="optionsItem in devicesList"
                    :key="optionsItem.id"
                    :label="optionsItem.name"
                    :value="optionsItem.id"
                />
            </el-select>
        </el-form-item>
        <el-form-item
            v-if="!deviceSelecType || deviceSelecType.includes('statusInstruction')"
            :label="$t('statusInstruction')"
        >
            <el-select
                v-model="statusInstructionId"
                class="w-210px"
                filterable
                :placeholder="$t('statusInstruction')"
                @change="changeConfig"
            >
                <el-option
                    v-for="optionsItem in statusInstructionList"
                    :key="optionsItem.name"
                    :label="optionsItem.name"
                    :value="optionsItem.name"
                />
            </el-select>
        </el-form-item>
        <el-form-item
            v-if="!deviceSelecType || deviceSelecType.includes('controlInstruction')"
            :label="$t('controlInstruction')"
        >
            <el-select
                v-model="controlInstructionId"
                class="w-210px"
                filterable
                :placeholder="$t('controlInstruction')"
                @change="changeConfig"
            >
                <el-option
                    v-for="optionsItem in controlInstructionList"
                    :key="optionsItem.name"
                    :label="optionsItem.name"
                    :value="optionsItem.name"
                />
            </el-select>
        </el-form-item>
    </div>
</template>

<script setup lang="ts">
import { ElFormItem, ElSelect, ElOption } from 'element-plus'
import { ref, watch } from 'vue'
import { apiInstance } from '@/service/initApi'
import useTranslate from '@/hook/useTranslate'
// Stub RespListAllDeviceV2
type RespListAllDeviceV2 = any
const { $t } = useTranslate()
type optionsType = {
    name: string
    id: string
    cmds: optionsType
    states: optionsType
    template: {
        type: string
        enum?: string[]
    }
    instruction: {
        [key: string]: Record<string, any>
    }
}[]
interface Props {
    header?: any
    defaultDeviceId?: string
    defaultStatusInstructionId?: string
    defaultControlInstructionId?: string
    deviceSelecType?: string[]
    controlInstructionType?: string | Function
    statusInstructionType?: string | Function
    allList?: any[]
}
const prop = defineProps<Props>()
const deviceId = ref(prop.defaultDeviceId)
watch(
    () => prop.defaultDeviceId,
    () => {
        deviceId.value = prop.defaultDeviceId
    }
)
const statusInstructionId = ref(prop.defaultStatusInstructionId)
watch(
    () => prop.defaultStatusInstructionId,
    () => {
        statusInstructionId.value = prop.defaultStatusInstructionId
    }
)

const controlInstructionId = ref(prop.defaultControlInstructionId)
watch(
    () => prop.defaultControlInstructionId,
    () => {
        controlInstructionId.value = prop.defaultControlInstructionId
    }
)
const devicesList = ref<RespListAllDeviceV2['deviceList']>([])
const deviceProfile = ref<RespListAllDeviceV2['deviceProfile']>({})
const statusInstructionList = ref<optionsType>([])
const controlInstructionList = ref<optionsType>([])
const readyData = ref(false)
const getProfileId = () => {
    return devicesList.value?.find((ele: any) => ele.id === deviceId.value)?.deviceProfileId
}
const changeDevice = (bol: boolean) => {
    const curDevice = deviceProfile.value[getProfileId()] ?? {}
    const commonType = (typeFlag: string | Function) => {
        return typeof typeFlag === 'function' ? typeFlag(prop.allList) : typeFlag
    }
    controlInstructionList.value = curDevice?.cmds.filter((ele: any) => {
        let flag = true
        if (prop.controlInstructionType) {
            const allowType = commonType(prop.controlInstructionType)
            if (Array.isArray(allowType)) {
                flag = allowType.includes(ele.template.type)
            } else {
                flag = ele.template.type === allowType
            }
        }
        return flag
    })
    bol ? ((statusInstructionId.value = ''), (controlInstructionId.value = '')) : ''
    statusInstructionList.value = curDevice?.states.filter((ele: any) => {
        let flag = true
        if (prop.statusInstructionType) {
            const allowType = commonType(prop.statusInstructionType)
            if (Array.isArray(allowType)) {
                flag = allowType.includes(ele.template.type)
            } else {
                flag = ele.template.type === allowType
            }
        }
        return flag
    })
}
const GetDevices = async () => {
    let list = sessionStorage.getItem('devicesList')
        ? JSON.parse(sessionStorage.getItem('devicesList') as string)
        : []
    let deviceProfileRquest = sessionStorage.getItem('TableDeviceProfile')
        ? JSON.parse(sessionStorage.getItem('TableDeviceProfile') as string)
        : []
    if (!list.length) {
        const { data } = (await apiInstance.bp.listAllDeviceV2()) as {
            data: RespListAllDeviceV2
        }
        list = data.deviceList
        deviceProfileRquest = data.deviceProfile
        try {
            sessionStorage.setItem('devicesList', JSON.stringify(list))
            sessionStorage.setItem('TableDeviceProfile', JSON.stringify(deviceProfileRquest))
        } catch (_) {}
    }
    devicesList.value = list
    deviceProfile.value = deviceProfileRquest
    // changeConfig()
}
interface Emits {
    (e: 'changeConfig', value: any): void
}
const emit = defineEmits<Emits>()
const changeConfig = () => {
    const languageStr = localStorage.getItem('fusquare:locale') || 'en'
    const statusObj = statusInstructionList.value?.find(
        ele => ele.name === statusInstructionId.value
    )
    const internationalization = deviceProfile.value[getProfileId()]?.instruction[statusObj!.name]
    emit('changeConfig', {
        deviceId: deviceId.value,
        statusInstructionId: statusInstructionId.value,
        enumList: (statusObj?.template?.enum ?? []).map(
            ele => internationalization?.enumI18n[ele]?.[languageStr] ?? ele
        ),
        controlInstructionId: controlInstructionId.value,
        internationalization
    })
}
const init = async () => {
    await GetDevices()
    if (deviceId.value) {
        changeDevice(false)
    }
    readyData.value = true
}
init()
defineExpose({
    clearSelectData: () => {
        deviceId.value = ''
        statusInstructionId.value = ''
        controlInstructionId.value = ''
    }
})
</script>
<style scoped lang="scss">
.mySelect {
    :deep(.el-select__selected-item) {
        input[type='text']:focus,
        input[type='number']:focus {
            box-shadow: none;
        }
    }
}
</style>
