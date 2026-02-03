<template>
    <div class="number-box">
        <el-input-number
            v-model="num"
            :min="min || 1"
            :max="max || 100"
            controls-position="right"
            @change="emit('changeStyleConfig', num)"
        />
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElInputNumber } from 'element-plus'
interface Props {
    defaultValue?: number | string
    max?: number
    min?: number
}
const prop = defineProps<Props>()
const num = ref(prop.defaultValue || 0)
interface Emits {
    (e: 'changeStyleConfig', value: number): void
}
const emit = defineEmits<Emits>()
</script>
<style scoped lang="scss">
.number-box {
    width: 86px;
    :deep(.el-input-number) {
        width: 100%;
        height: 32px;
        .el-input__wrapper {
            border-radius: 8px;
            padding: 0;
            padding-right: 16px;
            .el-input__inner {
                text-align: left;
                padding-left: 16px;
            }
        }
        > span {
            background: transparent;
            border: none;
            color: black;
            width: auto;
            right: 6px;
            font-size: 12px;
        }
    }
}
</style>
