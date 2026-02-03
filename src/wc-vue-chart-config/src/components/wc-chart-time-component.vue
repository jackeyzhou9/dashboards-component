<template>
    <div class="wc-chart-time-component">
        <TimeComponentPreview v-if="!edit" :config="options" :panelId="panelId" :zoom="zoom" />
        <TimeComponentEdit
            v-else
            :config="options"
            :panelId="panelId"
            ref="timeComponentRef"
            @change="onChange"
        />
    </div>
</template>

<script setup lang="ts">
import { PropType, ref } from 'vue'
import { TimeComponentOptionsType } from '@/dashboards-components/TimeComponent/helpers/types'
import TimeComponentEdit from '@/dashboards-components/TimeComponent/Edit.vue'
import TimeComponentPreview from '@/dashboards-components/TimeComponent/Preview.vue'

const emit = defineEmits<{
    (e: 'configChange', value: TimeComponentOptionsType): void
}>()
defineProps({
    edit: {
        type: Boolean,
        default: false
    },
    panelId: {
        type: String,
        default: ''
    },
    options: {
        type: Object as PropType<TimeComponentOptionsType>,
        default: null
    },
    zoom: {
        type: Number,
        default: 1
    }
})

const timeComponentRef = ref<InstanceType<typeof TimeComponentEdit>>()

function onChange(value: TimeComponentOptionsType) {
    emit('configChange', value)
}
// 触发验证
async function validate() {
    return timeComponentRef.value?.validate?.() || true
}

defineExpose({ validate })
</script>

<style scoped lang="scss">
.wc-chart-time-component {
    width: 100%;
    height: 100%;
    padding: 0;
    box-sizing: border-box;
    &.is-edit {
        padding: 20px 20px 0;
    }
}
</style>
