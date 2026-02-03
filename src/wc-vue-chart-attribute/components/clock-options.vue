<template>
    <div class="text-options" ref="rootElement">
        <el-segmented
            class="clock-type"
            v-model="configObj.type"
            :options="ClockTypeOptions"
            @change="emitConfigChange"
        />
    </div>

    <text-clock-option
        :textConfig="configObj.textConfig"
        @textConfigChange="onTextConfigChange"
        v-if="configObj.type === 'text'"
    />
    <dial-style-options
        :dialConfig="configObj.dialConfig"
        @dialConfigChange="onDialConfigChange"
        v-else
    />
</template>

<script setup lang="ts">
import { ClockOptionsType } from '@/types'
import useTranslate from '@/hook/useTranslate'
import { ref, watch } from 'vue'
import textClockOption from './clock-options-comp/text-clock-option.vue'
import dialStyleOptions from './clock-options-comp/dial-style-options.vue'
import { getClockDefaultConfig } from './common'

interface Props {
    config?: ClockOptionsType
}
interface Emits {
    (e: 'configChange', value: ClockOptionsType): void
}
const prop = defineProps<Props>()
const emit = defineEmits<Emits>()

const { $t } = useTranslate()

const emitConfigChange = () => {
    emit('configChange', { ...configObj.value })
}

const configObj = ref<ClockOptionsType>(prop.config || getClockDefaultConfig())
const ClockTypeOptions = [
    {
        value: 'text',
        label: $t('textClock')
    },
    {
        value: 'dial',
        label: $t('dialClock')
    }
]

watch(
    () => prop.config,
    (newVal: ClockOptionsType) => {
        configObj.value = newVal || getClockDefaultConfig()
    }
)

/**
 * 文本时钟配置变化
 */
function onTextConfigChange(val: any) {
    configObj.value.textConfig = val
    emitConfigChange()
}

function onDialConfigChange(val: any) {
    configObj.value.dialConfig = val
    emitConfigChange()
}
</script>

<style scoped>
.clock-type {
    margin-bottom: 10px;
    width: 100%;
}
</style>
