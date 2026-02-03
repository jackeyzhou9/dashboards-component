<template>
    <el-color-picker
        v-model="color"
        :size="props.size || 'default'"
        :predefine="props.predefine || defaultPredefineColors"
        show-alpha
        @active-change="onActiveChange"
        @change="emit('change')"
        ref="colorRef"
    />
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { ElColorPicker } from 'element-plus'
import { defaultPredefineColors } from '@/defaultDefine'
const emit = defineEmits(['update:modelValue', 'change'])
const props = defineProps<{
    modelValue: string | undefined
    size?: '' | 'small' | 'default' | 'large'
    predefine?: string[]
}>()

const colorRef = ref<InstanceType<typeof ElColorPicker>>()
const color = computed({
    get: () => props.modelValue ?? '',
    set: val => emit('update:modelValue', val)
})

// 颜色选择器变化
function onActiveChange(color: string | null) {
    if (!color) return
    const colorObj = colorRef.value?.color
    // 如果 _saturation 为 0，说明是在 0，0 的位置，即黑色，不处理，因为有可能是透明色
    if (colorObj?.['_saturation'] === 0) return
    // 如果 _alpha 为 0，说明是透明色，将透明度设置为 100
    if (colorObj?.['_alpha'] === 0) {
        (colorRef.value!.color! as any)._alpha = 100
    }
}
</script>
