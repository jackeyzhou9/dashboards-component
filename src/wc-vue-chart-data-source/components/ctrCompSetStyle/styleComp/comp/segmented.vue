<template>
    <div class="segmented-box">
        <el-segmented
            v-model="segmentedVal"
            :options="options"
            size="default"
            @change="emit('changeStyleConfig', segmentedVal)"
        />
    </div>
</template>

<script setup lang="ts">
import { ElSegmented } from 'element-plus'
import { ref } from 'vue'
interface Props {
    defaultValue?: any
    options: {
        label: string
        value: any
    }[]
}
const prop = defineProps<Props>()
const segmentedVal = ref(prop.defaultValue)
interface Emits {
    (e: 'changeStyleConfig', value: any): void
}
const emit = defineEmits<Emits>()
</script>
<style scoped lang="scss">
.segmented-box {
    :deep(.el-segmented) {
        height: 30px;
        .el-segmented__item {
            height: 100%;
            min-height: auto;
        }
    }
}
</style>
