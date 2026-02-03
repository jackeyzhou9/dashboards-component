<!-- 图形样式 -->
<template>
    <div class="graphic">
        <graphic-config
            :currentType="currentCompName"
            :currentId="props.config.ObjectActiveId"
            :styleDefault="currentObject?.style"
            @changeGraphic="changeGraphic"
        />
    </div>
    <div style="display: flex; justify-content: flex-end; margin: 10px 0">
        <el-button color="#4166FF" @click="resetStyle">{{ $t('resetStyle') }}</el-button>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { ControllerOptionsType, ObjectType } from '@/types'
import graphicConfig from './graphicConfig.vue'
import { cloneDeep } from 'lodash'
import { ElButton } from 'element-plus'
import * as defaultStyleObj from '@/defaultCompData'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()

const props = defineProps<{
    config: ControllerOptionsType
}>()

interface Emits {
    (e: 'configChange', value: any): void
}
const emit = defineEmits<Emits>()

const objStyle = ref<any>()

// 当前组件的名称
const currentCompName = computed(() => {
    const currentObject = props.config.ObjectList.find(
        (item: { id: any }) => item.id === props.config.ObjectActiveId
    )
    if (currentObject) {
        objStyle.value = currentObject.style
    }
    return currentObject?.name || ''
})
// 当前组件列表
const currentConfig = computed(() => props.config)
const currentObject = computed(() =>
    currentConfig.value.ObjectList.find(
        (item: { id: any }) => item.id === props.config.ObjectActiveId
    )
)
function changeGraphic(event: any) {
    if (currentObject.value) {
        currentObject.value.style = event
        const newConfig = cloneDeep(currentConfig.value)
        emit('configChange', newConfig)
    }
}

/**
 * 重置当前组件的样式 和 滤镜
 */
function resetStyle() {
    if (currentObject.value) {
        const key = currentObject.value.name?.replace(/\d/g, '')
        const defaultStyle = (defaultStyleObj[
            `${key}DefaultStyle` as keyof typeof defaultStyleObj
        ] || {}) as ObjectType['style']

        currentObject.value.style = defaultStyle
        const newConfig = cloneDeep(currentConfig.value)
        emit('configChange', newConfig)
    }
}
</script>

<style lang="scss" scoped></style>
