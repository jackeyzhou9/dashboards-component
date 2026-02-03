<template>
    <!-- 输入文本 -->
    <base-item>
        <el-input
            v-model="configObj.text"
            type="textarea"
            :placeholder="$t('pleaseEnterText')"
            @input="emitConfigChange"
        />
    </base-item>
    <!-- 展示数据-->
    <open-base
        v-model="configObj.displayData"
        titleKey="displayData"
        openType="open"
        @configChange="emitConfigChange"
    />
    <baseItem titleKey="color">
        <colorPicker v-model="configObj.textColor" @change="emitConfigChange" />
        <el-segmented
            v-model="configObj.fontWeight"
            style="margin-left: 20px"
            :options="[
                {
                    value: false,
                    label: $t('normal')
                },
                {
                    value: true,
                    label: $t('bold')
                }
            ]"
            @change="emitConfigChange"
        />
    </baseItem>
    <div class="flex justify-between">
        <baseItem titleKey="font" class="w-172px">
            <el-select
                v-model="configObj.fontFamily"
                :placeholder="$t('font')"
                clearable
                @change="emitConfigChange"
            >
                <el-option
                    v-for="item in FontFamilyOptions"
                    :value="item"
                    :label="item"
                    :key="item"
                />
            </el-select>
        </baseItem>
        <baseItem titleKey="fontSize" class="flex-1 ml-12px">
            <el-input-number
                v-model="configObj.fontSize"
                controls-position="right"
                style="width: 100%"
                :min="1"
                :max="200"
                @change="emitConfigChange"
            />
        </baseItem>
        <baseItem titleKey="textAngle" class="flex-1 ml-12px">
            <el-input-number
                v-model="configObj.textAngle"
                style="width: 100%"
                controls-position="right"
                :min="1"
                :max="360"
                @change="emitConfigChange"
            />
        </baseItem>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import baseItem from '../general/baseItem.vue'
import colorPicker from '@/wc-vue-grid-style-sider/components/colorPicker.vue'
import { FontFamilyOptions } from '@/types'
import { cloneDeep, debounce } from 'lodash'
import { fontSizeDefault, ValueColorDefault } from '@plugin/defaultDefine'
import { StyleListType } from './imgTextConfig.vue'
import openBase from '../general/openBase.vue'
export type TextConfigType = {
    text: string
    textColor: string
    fontWeight: boolean
    fontFamily: string
    fontSize: number
    textAngle: number
    displayData: boolean
}
interface Props {
    defaultConfig?: StyleListType
}
const prop = defineProps<Props>()
const configObj = ref<TextConfigType>({
    text: prop.defaultConfig.text ?? '',
    fontFamily: prop.defaultConfig.fontFamily ?? '',
    fontSize: prop.defaultConfig.fontSize ?? fontSizeDefault,
    textAngle: prop.defaultConfig.textAngle ?? null,
    fontWeight: prop.defaultConfig.fontWeight ?? false,
    textColor: prop.defaultConfig.textColor ?? ValueColorDefault,
    displayData: prop.defaultConfig.displayData ?? false
})
interface Emits {
    (e: 'configChange', value: TextConfigType): void
}
const emit = defineEmits<Emits>()
const emitConfigChange = debounce(() => {
    emit('configChange', cloneDeep(configObj.value))
}, 300)
</script>
<style scoped lang="scss"></style>
