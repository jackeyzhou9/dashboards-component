<template>
    <div ref="boxRef" class="common-item">
        <div class="common-head">
            <div v-if="titleKey" class="name">{{ $t(titleKey.trim()) }}</div>
        </div>
        <slot></slot>
    </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()
type PropsType = {
    titleKey?: string
}
defineProps<PropsType>()
interface Emits {
    (e: 'getboxWidth', value: number): void
}
const emit = defineEmits<Emits>()
const boxRef = ref()
onMounted(() => {
    emit('getboxWidth', boxRef.value.offsetWidth)
})
</script>
<style scoped lang="scss"></style>
