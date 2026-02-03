<template>
    <div ref="rootElement">
        <div style="display: flex; align-items: center">
            <base-item titleKey="titleFontSize">
                <div style="display: flex; align-items: center">
                    <el-input-number
                        v-model="config.titleFontSize"
                        style="width: 135px"
                        controls-position="right"
                        :min="12"
                        :max="200"
                        @change="emitConfigChange"
                    />
                </div>
            </base-item>
            <base-item titleKey="color" style="margin-left: 10px">
                <colorPicker v-model="config.titleColor" @change="emitConfigChange" />
            </base-item>
        </div>
        <div style="display: flex; align-items: center">
            <base-item titleKey="valueFontSize">
                <div style="display: flex; align-items: center">
                    <el-input-number
                        v-model="config.valueFontSize"
                        controls-position="right"
                        style="width: 135px"
                        :min="12"
                        :max="200"
                        @change="emitConfigChange"
                    />
                </div>
            </base-item>
            <base-item titleKey="color" style="margin-left: 10px">
                <colorPicker v-model="config.valueColor" @change="emitConfigChange" />
            </base-item>
        </div>
        <div style="display: flex; align-items: center">
            <base-item titleKey="unitFontSize">
                <div style="display: flex; align-items: center">
                    <el-input-number
                        v-model="config.unitFontSize"
                        controls-position="right"
                        style="width: 135px"
                        :min="12"
                        :max="200"
                        @change="emitConfigChange"
                    />
                </div>
            </base-item>
            <base-item titleKey="color" style="margin-left: 10px">
                <colorPicker v-model="config.unitColor" @change="emitConfigChange" />
            </base-item>
        </div>
    </div>
</template>

<script setup lang="ts">
import colorPicker from '@/wc-vue-grid-style-sider/components/colorPicker.vue'
import { ElInputNumber } from 'element-plus'
import { FontType } from '@/types'
import { ref } from 'vue'
import { fontSizeDefault, titleColoreDefault, ValueColorDefault } from "@/defaultDefine"
import baseItem from './baseItem.vue'
const prop = defineProps<FontType>()
const config = ref<FontType>({
    titleFontSize: prop.titleFontSize || fontSizeDefault,
    valueFontSize: prop.valueFontSize || fontSizeDefault,
    unitFontSize: prop.unitFontSize || fontSizeDefault,
    titleColor: prop.titleColor || titleColoreDefault,
    valueColor: prop.valueColor || ValueColorDefault,
    unitColor: prop.unitColor || ValueColorDefault
})
interface Emits {
    (e: 'configChange', value: FontType): void
}
const emit = defineEmits<Emits>()
const emitConfigChange = () => {
    emit('configChange', { ...config.value })
}
</script>
<style scoped lang="scss"></style>
