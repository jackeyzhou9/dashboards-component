<script setup lang="ts">
import { ref, watch } from 'vue'
import { TooltipOptionsType, OptionType, ChartType, DataZoomType } from '@/types'
import { ElSegmented, ElCollapse, ElCollapseItem } from 'element-plus'
import useTranslate from '@/hook/useTranslate'
import openBase from './general/openBase.vue'
const { $t } = useTranslate()
interface Props {
    config?: string
    type: string
}
const prop = defineProps<Props>()

interface Emits {
    (e: 'configChange', value: TooltipOptionsType): void
}
const emit = defineEmits<Emits>()
const configObj = ref<TooltipOptionsType>(JSON.parse(prop.config || 'null'))
const modeName = ref<'cross' | 'shadow' | 'line' | 'hidden' | undefined>('shadow')
const rootElement = ref()
const modeOptions: OptionType[] = [
    { value: 'cross', label: $t('cross') },
    { value: 'shadow', label: $t('shadow') },
    { value: 'line', label: $t('line') },
    { value: 'hidden', label: $t('none') }
]
const activeName = ref(['tooltip', 'markline'])

const onChange = e => {
    if (!configObj.value) return
    configObj.value.mode = modeName.value
    emitConfigChange()
}
const emitConfigChange = () => {
    const newConfigObj: TooltipOptionsType = { ...configObj.value }
    emit('configChange', newConfigObj)
}
const setDataZoom = () => {
    let dataZoom: DataZoomType['dataZoom'] = []
    const xAxisZoomObj = {
        start: 0,
        end: 100
    }
    if (configObj.value.xAxisZoom) {
        dataZoom.push({ ...xAxisZoomObj, type: 'slider' })
    }
    if (configObj.value.dataZoomOpen) {
        dataZoom.push({
            ...xAxisZoomObj,
            type: 'inside'
        })
    }
    configObj.value.dataZoom = dataZoom
    emitConfigChange()
}

watch(
    () => prop.config,
    () => {
        configObj.value = JSON.parse(prop.config || '{}')
        if (configObj.value.mode) modeName.value = configObj.value.mode
        configObj.value.dataZoomOpen = configObj.value.dataZoomOpen || false
        configObj.value.xAxisZoom = configObj.value.xAxisZoom || false
    },
    {
        immediate: true
    }
)
</script>
<template>
    <div class="tooltip-options" ref="rootElement">
        <el-collapse v-model="activeName">
            <el-collapse-item :title="$t('toolTip')" name="tooltip">
                <div class="model-01">
                    <div class="common-head">
                        <div class="name">{{ $t('tipsType') }}</div>
                        <div class="des"></div>
                    </div>
                    <el-segmented v-model="modeName" :options="modeOptions" @change="onChange" />
                </div>
                <!-- 滚轮缩放 -->
                <open-base
                    v-model="configObj!.dataZoomOpen"
                    titleKey="idlerWheelScale"
                    openType="open"
                    @configChange="setDataZoom"
                />
                <!-- X轴缩放 -->
                <open-base
                    v-model="configObj!.xAxisZoom"
                    titleKey="xScalingAxis"
                    @configChange="setDataZoom"
                />
            </el-collapse-item>
        </el-collapse>
    </div>
</template>
