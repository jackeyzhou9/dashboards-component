<template>
    <div class="alarm-color-container">
        <colorPicker
            class="color-picker-cls"
            v-model="colorValue"
            @update:modelValue="handleColorChange"
        />
        <div class="color-label">{{ label }}</div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import useTranslate from '@/hook/useTranslate'
import colorPicker from '@/wc-vue-grid-style-sider/components/colorPicker.vue'

const { $t } = useTranslate()

const props = defineProps<{
    propKey: string
    value?: string
}>()

const emit = defineEmits<{
    'update:value': [value: string]
}>()

const colorValue = ref(props.value || '#333333')

watch(
    () => props.value,
    newVal => {
        colorValue.value = newVal || '#333333'
    }
)

const label = computed(() => {
    const labelMap: Record<string, string> = {
        contentColor: $t('content'),
        unitColor: $t('unit'),
        progressBarColor: $t('progressBar')
    }
    return labelMap[props.propKey] || props.propKey
})

function handleColorChange(color: string) {
    colorValue.value = color
    emit('update:value', color)
}
</script>

<style scoped lang="scss">
.alarm-color-container {
    display: flex;
    align-items: center;
    height: 32px;
    padding: 0 10px;
    border-radius: 6px;
    border: 1px solid #e2e4f0;

    .color-label {
        margin-left: 8px;
        color: #333;
        font-size: 14px;
        display: flex;
        align-items: center;
        height: 100%;
    }
}
</style>

<style lang="scss">
.color-picker-cls .el-color-picker__trigger {
    padding: 0;
    width: 20px;
    height: 20px;
}
</style>
