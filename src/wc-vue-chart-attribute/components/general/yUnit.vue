<template>
    <div class="common-item">
        <div class="common-head">
            <div class="name">{{ $t('dataUnit') }}</div>
        </div>
        <el-input v-model:model-value="yUnit" @change="changeInput" />
    </div>
</template>

<script setup lang="ts">
import { ElInput } from 'element-plus'
import { ref, watch } from 'vue'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()
type PropsType = {
    sendUnit: string
}
const prop = defineProps<PropsType>()
const yUnit = ref<string>(prop.sendUnit)
interface Emits {
    (e: 'changeUnit', value: string): void
}
watch(
    () => prop.sendUnit,
    () => {
        yUnit.value = prop.sendUnit
    }
)
const emit = defineEmits<Emits>()
const changeInput = () => {
    emit('changeUnit', yUnit.value)
}
</script>
<style scoped lang="scss"></style>
