<template>
    <div class="flex gap-20px items-end">
        <BaseItem titleKey="customTime">
            <OpenBase
                v-model="configObj.textConfig.customTimeConfig.isCustomTime"
                openType="open"
                @config-change="emitConfigChange"
            />
        </BaseItem>
        <BaseItem titleKey="" v-if="configObj.textConfig.customTimeConfig.isCustomTime">
            <a-button type="primary" class="code-btns h-36px" @click="openCodeEditor">
                <img :src="codeIcon" alt="" />
                {{ $t('encoder', true) }}
            </a-button>
        </BaseItem>
    </div>

    <CodeEditorDialog ref="codeEditorRef" />
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import BaseItem from '@/wc-vue-chart-attribute/components/general/baseItem.vue'
import OpenBase from '@/wc-vue-chart-attribute/components/general/openBase.vue'
import codeIcon from '@/wc-vue-chart-data-source/icon/code.svg'
import useTranslate from '@/hook/useTranslate'
import CodeEditorDialog from './CodeEditorDialog.vue'
import { ClockOptionsType } from '@/types'
import { getClockDefaultConfig } from '@/lib/common'
import { cloneDeep } from 'lodash'
const { $t } = useTranslate()

interface Emits {
    (e: 'configChange', value: ClockOptionsType): void
}

interface Props {
    config?: ClockOptionsType
}
const prop = defineProps<Props>()
const emit = defineEmits<Emits>()

const configObj = ref<ClockOptionsType>(prop.config || getClockDefaultConfig())

watch(
    () => prop.config,
    (newVal: ClockOptionsType) => {
        configObj.value = newVal || getClockDefaultConfig()
    }
)

const codeEditorRef = ref()

const openCodeEditor = () => {
    codeEditorRef.value.openDialog({
        codeStr: configObj.value.textConfig?.customTimeConfig.encoderStr,
        title: $t('customTime', true),
        okCb: (data: any) => {
            configObj.value.textConfig.customTimeConfig.encoderStr = data
            emitConfigChange()
        },
        cancelCb: () => {}
    })
}

const emitConfigChange = () => {
    emit('configChange', cloneDeep(configObj.value))
}
</script>
