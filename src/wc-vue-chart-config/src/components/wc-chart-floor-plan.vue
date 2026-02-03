<template>
    <div class="wc-chart-floor-plan" :class="{ 'is-edit': edit }">
        <template v-if="options?.mapUrl">
            <PanelEdit
                :config="options"
                :panelId="panelId"
                ref="floorPlanRef"
                v-if="edit"
                @change="onChange"
            />
            <PanelPreview
                :config="options"
                :panelId="panelId"
                :grid="grid"
                ref="floorPlanRef"
                v-else
            />
        </template>
        <template v-else-if="edit">
            <PanelEmpty :config="options" ref="floorPlanRef" @change="onChange" />
        </template>
    </div>
</template>

<script setup lang="ts">
import { PropType, ref, DefineComponent } from 'vue'
import { FloorPlanOptionsType } from '@/types'
import PanelEmpty from '@/dashboards-components/PanelFloorPlan/PanelEmpty.vue'
import PanelEdit from '@/dashboards-components/PanelFloorPlan/PanelEdit.vue'
import PanelPreview from '@/dashboards-components/PanelFloorPlan/PanelPreview.vue'

const emit = defineEmits<{
    (e: 'configChange', value: FloorPlanOptionsType): void
}>()
defineProps({
    edit: {
        type: Boolean,
        default: false
    },
    options: {
        type: Object as PropType<FloorPlanOptionsType>,
        default: null
    },
    panelId: {
        type: String,
        default: ''
    },
    grid: {
        type: Object
    }
})

const floorPlanRef = ref<DefineComponent<typeof PanelEdit>>()

function onChange(value: FloorPlanOptionsType) {
    emit('configChange', value)
}
// 触发保存
async function onSave() {
    return floorPlanRef.value?.onSave?.() || true
}

defineExpose({ onSave })
</script>

<style scoped lang="scss">
.wc-chart-floor-plan {
    width: 100%;
    height: 100%;
    padding: 0;
    box-sizing: border-box;
    &.is-edit {
        padding: 20px 20px 0;
    }
}
</style>
