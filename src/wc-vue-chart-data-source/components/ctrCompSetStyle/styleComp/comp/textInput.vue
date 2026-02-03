<template>
    <div class="input-box">
        <el-input v-model="str" @change="emit('changeStyleConfig', str)" />
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElInput } from 'element-plus'
interface Props {
    defaultValue?: string
}
const prop = defineProps<Props>()
const str = ref(prop.defaultValue ?? '')
interface Emits {
    (e: 'changeStyleConfig', value: string): void
}
const emit = defineEmits<Emits>()
</script>
<style scoped lang="scss">
.input-box {
    :deep(.el-input) {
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
