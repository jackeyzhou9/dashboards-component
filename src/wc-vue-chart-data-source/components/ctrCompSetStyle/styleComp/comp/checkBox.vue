<template>
    <el-checkbox
        v-model="checkedFlag"
        :label="label"
        @change="emit('changeStyleConfig', checkedFlag)"
    />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElCheckbox } from 'element-plus'
interface Props {
    defaultValue?: boolean
    label?: string
}
const prop = defineProps<Props>()
const checkedFlag = ref(prop.defaultValue ?? false)
interface Emits {
    (e: 'changeStyleConfig', value: any): void
}
const emit = defineEmits<Emits>()
</script>
<style scoped lang="scss"></style>
