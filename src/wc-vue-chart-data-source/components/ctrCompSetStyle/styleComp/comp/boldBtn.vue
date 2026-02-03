<template>
    <el-button class="bold-btn" :type="isBold ? 'primary' : 'default'" @click="clickBold">{{
        label ? label : 'B'
    }}</el-button>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElButton } from 'element-plus'
interface Props {
    defaultValue?: boolean
    label?: string
}
const prop = defineProps<Props>()
const isBold = ref(prop.defaultValue || false)
interface Emits {
    (e: 'changeStyleConfig', value: any): void
}
const emit = defineEmits<Emits>()
const clickBold = () => {
    isBold.value = !isBold.value
    emit('changeStyleConfig', isBold.value)
}
</script>
<style scoped lang="scss">
.bold-btn {
    padding: 0 10px;
}
</style>
