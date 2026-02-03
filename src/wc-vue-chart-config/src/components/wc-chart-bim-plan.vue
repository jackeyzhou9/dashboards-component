<template>
    <div class="wc-chart-bim-plan" :class="{ 'is-edit': edit }">
        <template v-if="currentOptions?.bimModelUrl">
            <PanelEdit
                :config="currentOptions"
                :panelId="panelId"
                ref="bimPlanRef"
                :isEdit="edit"
                :dashboardId="dashboardId"
                v-if="edit"
            />
            <PanelPreview
                :config="currentOptions"
                :panelId="panelId"
                :grid="grid"
                ref="bimPlanRef"
                :isEdit="edit"
                v-else
            />
        </template>
        <template v-else-if="edit">
            <PanelEmpty :config="options" ref="bimPlanRef" />
        </template>
    </div>
</template>

<script setup lang="ts">
import { PropType, ref, DefineComponent, computed } from 'vue'
import { BIMPlanOptionsType } from '@/types'
import PanelEmpty from '@/dashboards-components/BIMPanel/BimPanelEmpty.vue'
import PanelEdit from '@/dashboards-components/BIMPanel/BimPanelEdit.vue'
import PanelPreview from '@/dashboards-components/BIMPanel/BimPanelView.vue'
const props = defineProps({
    edit: {
        type: Boolean,
        default: false
    },
    options: {
        type: Object as PropType<BIMPlanOptionsType>,
        default: null
    },
    panelId: {
        type: String,
        default: ''
    },
    grid: {
        type: Object
    },
    dashboardId: {
        type: Number
    }
})

const currentOptions = computed(() => props.options)

// watch(
//     () => props.options,
//     newData => {
//         console.log(111)
//         currentOptions.value = newData
//     }
// )

const bimPlanRef = ref<DefineComponent<typeof PanelEdit>>()
// 触发保存
async function onSave() {
    return bimPlanRef.value?.onSave()
}

defineExpose({ onSave })
</script>

<style scoped lang="scss">
.wc-chart-bim-plan {
    width: 100%;
    height: 100%;
    padding: 0;
    box-sizing: border-box;
    &.is-edit {
        padding: 20px 20px 0;
    }
}
</style>
