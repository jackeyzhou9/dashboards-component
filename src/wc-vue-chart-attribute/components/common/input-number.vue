<template>
    <el-input-number
        v-model="value"
        v-bind="$attrs"
        controls-position="right"
        class="custom-input-number"
    >
        <template #decrease-icon>
            <el-icon>
                <ArrowDown />
            </el-icon>
        </template>
        <template #increase-icon>
            <el-icon>
                <ArrowUp />
            </el-icon>
        </template>
    </el-input-number>
</template>

<script setup lang="ts">
import { ArrowDown, ArrowUp } from '@element-plus/icons-vue'
import { computed } from 'vue'

const emit = defineEmits<{
    (e: 'update:modelValue', value: number): void
}>()
const props = defineProps<{
    modelValue: number
}>()

const value = computed({
    get() {
        return props.modelValue
    },
    set(value) {
        emit('update:modelValue', value)
    }
})
</script>

<style scoped lang="scss">
.custom-input-number {
    width: 114px;
    display: flex;
    :deep(.el-input-number__decrease),
    :deep(.el-input-number__increase) {
        width: 20px;
        background-color: transparent;
        border: none;
        .el-icon {
            font-size: 12px;
        }
    }
    :deep(.el-input__wrapper) {
        width: 100%;
        padding: 1px 24px 1px 12px !important;
    }
    :deep(.el-input__inner) {
        text-align: left;
    }
}
</style>
