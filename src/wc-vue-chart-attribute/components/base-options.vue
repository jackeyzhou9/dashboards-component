<template>
    <el-collapse v-model="activeName">
        <el-collapse-item :title="$t('baseConfig')" name="font_options">
            <font-set
                :valueFontSize="configObj.valueFontSize"
                :titleFontSize="configObj.titleFontSize"
                :unitFontSize="configObj.unitFontSize"
                :titleColor="configObj.titleColor"
                :valueColor="configObj.valueColor"
                :unitColor="configObj.unitColor"
                @configChange="fontChange"
            ></font-set>
            <base-item titleKey="textAreaProportion">
                <div style="display: flex; align-items: center">
                    <el-input-number
                        v-model="configObj.statusTextSize"
                        controls-position="right"
                        style="width: 135px"
                        :min="1"
                        :max="100"
                        :disabled="configObj.textAaption"
                        @change="emitConfigChange"
                    />
                    <el-checkbox
                        v-model="configObj.textAaption"
                        :label="$t('selfDdaption')"
                        style="margin-left: 10px"
                        @change="emitConfigChange"
                    />
                </div>
            </base-item>
            <base-item titleKey="iconSize">
                <div style="display: flex; align-items: center">
                    <el-input-number
                        v-model="configObj.statusImgSize"
                        controls-position="right"
                        style="width: 135px"
                        :min="1"
                        :max="1000"
                        :disabled="configObj.imgAaption"
                        @change="emitConfigChange"
                    />
                    <el-checkbox
                        v-model="configObj.imgAaption"
                        :label="$t('selfDdaption')"
                        style="margin-left: 10px"
                        @change="emitConfigChange"
                    />
                </div>
            </base-item>
            <base-item titleKey="displayQuantityPerLine">
                <div style="display: flex; align-items: center">
                    <el-input-number
                        v-model="configObj.statusCloums"
                        controls-position="right"
                        style="width: 135px"
                        :min="1"
                        :max="10"
                        :disabled="configObj.cloumsAaption"
                        @change="emitConfigChange"
                    />
                    <el-checkbox
                        v-model="configObj.cloumsAaption"
                        :label="$t('selfDdaption')"
                        style="margin-left: 10px"
                        @change="emitConfigChange"
                    />
                </div>
            </base-item>
        </el-collapse-item>
    </el-collapse>
</template>

<script setup lang="ts">
import { ElCollapse, ElCollapseItem, ElInputNumber, ElCheckbox } from 'element-plus'
import { ref } from 'vue'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()
import { BaseOptionsType } from '@/types'
import baseItem from './general/baseItem.vue'
import {
    fontSizeDefault,
    StatusTextSizeDefault,
    titleColoreDefault,
    ValueColorDefault
} from "@/defaultDefine"
import fontSet from './general/fontSet.vue'
type PropType = {
    config?: BaseOptionsType
}
const prop = defineProps<PropType>()
const activeName = ref(['font_options'])
const configObj = ref<BaseOptionsType>({
    valueFontSize: prop.config?.valueFontSize || fontSizeDefault,
    titleFontSize: prop.config?.titleFontSize || fontSizeDefault,
    unitFontSize: prop.config?.unitFontSize || fontSizeDefault,
    unitColor: prop.config?.unitColor || ValueColorDefault,
    titleColor: prop.config?.titleColor || titleColoreDefault,
    valueColor: prop.config?.valueColor || ValueColorDefault,
    statusImgSize: prop.config?.statusImgSize || 40,
    statusCloums: prop.config?.statusCloums || 0,
    imgAaption: prop.config?.imgAaption === undefined ? true : prop.config?.imgAaption,
    cloumsAaption: prop.config?.cloumsAaption === undefined ? true : prop.config?.cloumsAaption,
    statusTextSize: prop.config?.statusTextSize ?? StatusTextSizeDefault,
    textAaption: prop.config?.textAaption ?? true
})
interface Emits {
    (e: 'configChange', value: BaseOptionsType): void
}
const emit = defineEmits<Emits>()
const fontChange = item => {
    configObj.value = {
        ...configObj.value,
        ...item
    }
    emitConfigChange()
}
const emitConfigChange = () => {
    const newConfigObj: BaseOptionsType = { ...configObj.value }
    emit('configChange', newConfigObj)
}
</script>
<style scoped lang="scss"></style>
