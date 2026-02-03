<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { LegendOptionsType, OptionType, PlacementType } from '@/types'
import { ElSegmented, ElCollapse, ElCollapseItem } from 'element-plus'
import legendIcon from './general/legendIcon.vue'
import { legendDefault, legendDefaultObj, ValueColorDefault } from "@/defaultDefine"
import useTranslate from '@/hook/useTranslate'
import openBase from './general/openBase.vue'
import baseItem from './general/baseItem.vue'
import AlignmentBot from './icon/alignmentBot.svg'
import AlignmentCenter from './icon/alignmentCenter.svg'
import AlignmentTop from './icon/alignmentTop.svg'
import AlignmentLeft from './icon/alignmentLeft.svg'
import AlignmentRight from './icon/alignmentRight.svg'
import colorPicker from '@/wc-vue-grid-style-sider/components/colorPicker.vue'
const { $t } = useTranslate()
interface Props {
    config?: string
}
const prop = defineProps<Props>()

interface Emits {
    (e: 'configChange', value: LegendOptionsType): void
}
const emit = defineEmits<Emits>()
const configObj = ref<LegendOptionsType>(JSON.parse(prop.config || 'null'))
const rootElement = ref()
const placementOptions: OptionType[] = [
    { value: 'top', label: $t('upper') },
    { value: 'bottom', label: $t('below') },
    { value: 'left', label: $t('leftOne') },
    { value: 'right', label: $t('rightOne') }
]
const placementName = ref<PlacementType | undefined>()
const alignmentOptions = computed((): OptionType[] => {
    return [
        {
            value: 'top',
            label: ['top', 'bottom'].includes(placementName.value || '')
                ? AlignmentLeft
                : AlignmentTop
        },
        { value: 'center', label: AlignmentCenter },
        {
            value: 'bottom',
            label: ['top', 'bottom'].includes(placementName.value || '')
                ? AlignmentRight
                : AlignmentBot
        }
    ]
})
const visibility = ref<boolean>(true)
const updateHidden = () => {
    configObj.value!['visibility'] = visibility.value
    emit('configChange', { ...configObj.value })
}
const activeName = ref(['panel'])
const onChange = () => {
    if (
        ['bottom', 'top'].includes(placementName.value) !==
        ['bottom', 'top'].includes(configObj.value.placement)
    ) {
        configObj.value.alignmentName = 'top'
    }
    configObj.value.placement = placementName.value
    configObj.value.lengendConfig = legendDefaultObj[placementName.value || legendDefault]

    emit('configChange', { ...configObj.value })
}
const emitIcon = config => {
    configObj.value = {
        ...configObj.value,
        ...config
    }
    emit('configChange', { ...configObj.value })
}
watch(
    () => prop.config,
    () => {
        setConfigObj()
    }
)
const setConfigObj = () => {
    configObj.value = JSON.parse(prop.config || '{}')
    if (configObj.value!.visibility === undefined) configObj.value.visibility = false
    if (configObj.value!.placement === undefined) configObj.value.placement = legendDefault
    placementName.value = configObj.value.placement
    visibility.value = configObj.value.visibility
    configObj.value.alignmentName = configObj.value?.alignmentName ?? 'top'
    configObj.value.textColor = configObj.value?.textColor ?? ValueColorDefault
}
onMounted(() => {
    setConfigObj()
})
</script>
<template>
    <div class="lengend-options" ref="rootElement">
        <el-collapse v-model="activeName">
            <el-collapse-item :title="$t('legend')" name="panel">
                <open-base v-model="visibility" titleKey="show" @configChange="updateHidden" />
                <template v-if="visibility">
                    <baseItem title-key="textColor">
                        <colorPicker
                            v-model="configObj.textColor"
                            style="height: 34px; width: 34px"
                            @change="onChange"
                        />
                    </baseItem>
                    <baseItem title-key="position">
                        <el-segmented
                            v-model="placementName"
                            :options="placementOptions"
                            @change="onChange"
                        />
                    </baseItem>
                    <baseItem title-key="justification">
                        <el-segmented
                            v-model="configObj.alignmentName"
                            :options="alignmentOptions"
                            @change="onChange"
                        >
                            <template #default="{ item }">
                                <img :src="item.label" alt="" />
                            </template>
                        </el-segmented>
                    </baseItem>
                    <legend-icon :icon="configObj!.icon" @emitIcon="emitIcon"></legend-icon>
                </template>
            </el-collapse-item>
        </el-collapse>
    </div>
</template>
