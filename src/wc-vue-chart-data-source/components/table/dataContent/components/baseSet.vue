<template>
    <p class="flex justify-between items-center">
        <span class="text-12px color-#4166ff"> {{ in18Key[type] }}</span>
        <a-button @click="clearConfig">{{ $t('cleanUp') }}</a-button>
    </p>
    <div class="flex justify-between">
        <div>
            <p class="mb-0">
                <span class="lh-12px text-12px font-500">{{ $t('attribute') }}</span>
            </p>
            <commonConfig
                :type="prop.type"
                :list="getAttrList()"
                @changeConfig="changeConfig"
                @clearDevceSel="clearSelDevice"
                @clearPanel="clearPanel"
            >
                <template #deciveSlot="{ item, list }">
                    <deviceSelect
                        ref="deviceSelectRef"
                        :deviceSelecType="item.deviceSelecType"
                        :allList="list"
                        :statusInstructionType="item.statusInstructionType"
                        :controlInstructionType="item.controlInstructionType"
                        :header="header"
                        :default-control-instruction-id="getCurKeyObj.controlInstructionId"
                        :default-device-id="getCurKeyObj.deviceId"
                        :default-status-instruction-id="getCurKeyObj.statusInstructionId"
                        @changeConfig="changeOtherConfg"
                    />
                </template>
                <template #panelSlot>
                    <panelControl
                        :defaultShowPanelList="getCurKeyObj.showPanelList"
                        :defaultHidePanelList="getCurKeyObj.hidePanelList"
                        :panelId="panelId"
                        @changeConfig="changeOtherConfg"
                    ></panelControl>
                </template>
            </commonConfig>
        </div>
        <div v-if="refreshStyle">
            <p class="mb-0">
                <span class="lh-12px text-12px font-500"> {{ $t('styleConfig') }}</span>
            </p>
            <style-comp
                v-for="item in getStyleList()"
                :key="prop.curTableKey + prop.type + item.title"
                :title="item.title"
                :configList="item.configList"
                @initData="initStyle"
                @changeData="changeStyleData"
            ></style-comp>
        </div>
    </div>
</template>

<script setup lang="ts">
import styleComp from '../../../ctrCompSetStyle/styleComp/index.vue'
import commonConfig from './commonConfig.vue'
import deviceSelect from './deviceSelect.vue'
import panelControl from './panelControl.vue'
import useBase from './useBase'
import useTranslate from '@/hook/useTranslate'
import { cloneDeep, debounce, isEqual } from 'lodash'
import { computed, nextTick, ref, watch } from 'vue'
const { $t } = useTranslate()
interface Props {
    header?: any
    type: string
    panelId?: string
    curTableKey: string
    customTableConfig: any
    in18Key: {
        [key: string]: string
    }
}
const prop = defineProps<Props>()
const dataObj = useBase()
type AttrType =
    | 'SwitchTypeAttrList'
    | 'ButtonTypeAttrList'
    | 'DeviceStatusAttrList'
    | 'ImageTypeAttrList'
    | 'RadioTypeAttrList'
    | 'TextAttrList'
type StyleType =
    | 'SwitchTypeStyleList'
    | 'ButtonTypeStyleList'
    | 'DeviceStatusStyleList'
    | 'ImageTypeStyleList'
    | 'RadioTypeStyleList'
    | 'TextStyleList'

const saveObj: Record<string, any> = ref(cloneDeep(prop.customTableConfig ?? {}))
watch(
    () => prop.customTableConfig,
    debounce(() => {
        if (isEqual(prop.customTableConfig, saveObj.value)) {
            return
        }
        saveObj.value = cloneDeep(prop.customTableConfig ?? {})
    }, 100)
)
const getCurKeyObj = computed(() => saveObj.value[prop.curTableKey]?.[prop.type] ?? {})
const getAttrList = () => {
    const list = cloneDeep(dataObj[`${prop.type}AttrList` as AttrType])
    list.forEach(ele => {
        ele.value = getCurKeyObj.value?.[ele.key ?? ''] ?? ''
        if (ele.key === 'url' && ele.value) {
            ele.imgSize = getCurKeyObj.value.imgSize
        }
    })
    return list
}
const getStyleList = () => {
    const list = cloneDeep(dataObj[`${prop.type}StyleList` as StyleType]).filter(ele =>
        ele?.displayMethod
            ? ele.displayMethod(saveObj.value?.[prop.curTableKey]?.[prop.type])
            : true
    )
    list.forEach(element => {
        element.configList.forEach(ele => {
            if (!ele.config) {
                ele.config = {}
            }
            ele.config.defaultValue = getCurKeyObj.value?.[ele.key ?? ''] ?? ele.config.defaultValue
        })
    })
    return list
}
const deviceSelectRef = ref()
const clearSelDevice = async () => {
    await nextTick()
    deviceSelectRef.value && deviceSelectRef.value.clearSelectData()
    saveObj.value[prop.curTableKey][prop.type].deviceId = ''
    saveObj.value[prop.curTableKey][prop.type].controlInstructionId = ''
    saveObj.value[prop.curTableKey][prop.type].statusInstructionId = ''
}
const clearPanel = async () => {
    saveObj.value[prop.curTableKey][prop.type].hidePanelList = []
    saveObj.value[prop.curTableKey][prop.type].showPanelList = []
}
const commonSave = (sendData: Record<string, any>) => {
    if (!saveObj.value[prop.curTableKey]) {
        saveObj.value[prop.curTableKey] = {
            [prop.type]: {}
        }
    }
    saveObj.value[prop.curTableKey].type = prop.type
    saveObj.value[prop.curTableKey][prop.type] = {
        ...(saveObj.value[prop.curTableKey][prop.type] ?? {}),
        ...sendData
    }
}
const initStyle = (obj: Record<string, any>) => {
    commonSave(obj)
    emitConfig()
}
interface Emits {
    (e: 'configChange', value: any): void
}
const emit = defineEmits<Emits>()
const changeStyleData = (obj: Record<string, any>) => {
    commonSave(obj)
    emitConfig()
}
const changeConfig = debounce((obj: Record<string, any>) => {
    commonSave(obj)
    emitConfig()
}, 200)
const changeOtherConfg = (obj: Record<string, any>) => {
    commonSave(obj)
    emitConfig()
}
const refreshStyle = ref(true)
const clearConfig = async () => {
    refreshStyle.value = false
    saveObj.value[prop.curTableKey][prop.type] = {}
    emitConfig()
    await nextTick()
    refreshStyle.value = true
}
const emitConfig = () =>
    setTimeout(() => {
        emit('configChange', cloneDeep(saveObj.value))
    }, 0)
</script>
<style scoped lang="scss"></style>
