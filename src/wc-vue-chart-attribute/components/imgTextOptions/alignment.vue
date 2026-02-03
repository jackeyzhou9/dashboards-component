<template>
    <base-item v-if="!hideTitle" titleKey="justification" class="special" />
    <div class="flex justify-between">
        <base-item
            titleKey="justified"
            class="justified-box segmentedBox"
            @getboxWidth="getboxWidth"
        >
            <el-segmented
                v-model="configObj.justified"
                :style="{
                    width: segmentedWidth ? segmentedWidth + 'px' : '100%'
                }"
                :options="justificationList"
                @change="emitConfigChange"
            />
        </base-item>
        <base-item titleKey="toLeft" class="justified-box ml-12px">
            <el-input-number
                v-model="configObj.left"
                controls-position="right"
                style="width: 100%"
                class="h-35px"
                :min="0"
                :max="1000"
                @change="emitConfigChange"
            />
        </base-item>
        <base-item titleKey="toRight" class="justified-box ml-12px h-100%">
            <el-input-number
                v-model="configObj.right"
                controls-position="right"
                style="width: 100%"
                class="h-35px"
                :min="0"
                :max="1000"
                @change="emitConfigChange"
            />
        </base-item>
    </div>
    <div class="flex justify-between">
        <base-item ref="alignUpAndDownRef" titleKey="alignUpAndDown" @getboxWidth="getboxWidth">
            <el-segmented
                v-model="configObj.alignUpAndDown"
                :style="{
                    width: segmentedWidth ? segmentedWidth + 'px' : '100%'
                }"
                :options="alignUpAndDownList"
                @change="emitConfigChange"
            />
        </base-item>
        <base-item titleKey="toTop" class="ml-12px">
            <el-input-number
                v-model="configObj.top"
                controls-position="right"
                class="h-35px"
                style="width: 100%"
                :min="0"
                :max="1000"
                @change="emitConfigChange"
            />
        </base-item>
        <base-item titleKey="toBottom" class="ml-12px h-100%">
            <el-input-number
                v-model="configObj.bot"
                controls-position="right"
                class="h-35px"
                style="width: 100%"
                :min="0"
                :max="1000"
                @change="emitConfigChange"
            />
        </base-item>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import baseItem from '../general/baseItem.vue'
import useTranslate from '@/hook/useTranslate'
import { ImgAndText_Justified } from '@plugin/defaultDefine'
import { cloneDeep, debounce } from 'lodash'
import { StyleListType } from './imgTextConfig.vue'
const { $t } = useTranslate()
export type AlignmentConfigType = {
    alignUpAndDown: string
    justified: string
    left: number
    right: number
    top: number
    bot: number
}
interface Props {
    defaultConfig?: StyleListType
    hideTitle?: boolean
}
const prop = defineProps<Props>()
const configObj = ref({
    justified: prop.defaultConfig.justified ?? ImgAndText_Justified,
    alignUpAndDown: prop.defaultConfig.alignUpAndDown ?? 'top',
    left: prop.defaultConfig.left ?? null,
    right: prop.defaultConfig.right ?? null,
    top: prop.defaultConfig.top ?? null,
    bot: prop.defaultConfig.bot ?? null
})
interface Emits {
    (e: 'configChange', value: AlignmentConfigType): void
}
const emit = defineEmits<Emits>()
const emitConfigChange = debounce(() => {
    emit('configChange', cloneDeep(configObj.value))
}, 300)
const justificationList = ref([
    {
        value: 'left',
        label: $t('leftJustifying')
    },
    {
        value: 'center',
        label: $t('horizontallyCentered')
    },
    {
        value: 'right',
        label: $t('rightAlignment')
    }
])
const alignUpAndDownList = ref([
    {
        value: 'top',
        label: $t('topAlign')
    },
    {
        value: 'center',
        label: $t('verticallyCenter')
    },
    {
        value: 'bot',
        label: $t('bottomAlignment')
    }
])
const segmentedWidth = ref(0)
const getboxWidth = num => {
    if (num > segmentedWidth.value) {
        segmentedWidth.value = num
    }
}
</script>
<style scoped lang="scss">
.special :deep(.name) {
    margin-bottom: 0;
}
.justified-box :deep(.common-head) {
    margin-top: 0;
}
</style>
