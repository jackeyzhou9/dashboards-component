<template>
    <div class="wc-chart-tab-component">
        <TabComponentPreview
            v-if="!edit"
            :config="options"
            :panelId="panelId"
            :isDragging="isDragging"
            :isResizing="isResizing"
            :zoom="zoom"
        />
        <TabComponentEdit
            v-else
            :config="options"
            :panelId="panelId"
            ref="tabComponentRef"
            @change="onChange"
        />
    </div>
</template>

<script setup lang="ts">
import { PropType, ref } from 'vue'
import { TabComponentOptionsType } from '@/dashboards-components/TabComponent/helpers/types'
import TabComponentEdit from '@/dashboards-components/TabComponent/Edit.vue'
import TabComponentPreview from '@/dashboards-components/TabComponent/Preview.vue'

const emit = defineEmits<{
    (e: 'configChange', value: TabComponentOptionsType): void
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
        type: Object as PropType<TabComponentOptionsType>,
        default: null
    },
    isDragging: {
        type: Boolean,
        default: false
    },
    isResizing: {
        type: Boolean,
        default: false
    },
    zoom: {
        type: Number,
        default: 1
    }
})

const tabComponentRef = ref<InstanceType<typeof TabComponentEdit>>()

function onChange(value: TabComponentOptionsType) {
    emit('configChange', value)
}
// 触发验证
async function validate() {
    return tabComponentRef.value?.validate?.() || true
}

defineExpose({ validate })
</script>

<style scoped lang="scss">
.wc-chart-tab-component {
    width: 100%;
    height: 100%;
    padding: 0;
    box-sizing: border-box;
    &.is-edit {
        padding: 20px 20px 0;
    }
}
</style>
