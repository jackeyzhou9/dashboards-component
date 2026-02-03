<template>
    <div class="common-item">
        <div v-if="props.titleKey" class="common-head">
            <div class="name">{{ $t(props.titleKey) }}</div>
        </div>
        <div class="open-box">
            <el-segmented v-model="openStatus" :options="baseOpenList" @change="emitConfigChange" />
            <slot></slot>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import useTranslate from '@/hook/useTranslate'
import { ElSegmented } from 'element-plus'
const { $t } = useTranslate()
interface Emits {
    (e: 'configChange'): void
    (e: 'update:modelValue', value: boolean): void
}
const emit = defineEmits<Emits>()
const emitConfigChange = () => {
    emit('update:modelValue', openStatus.value)
    emit('configChange')
}

interface Props {
    titleKey?: string
    openType?: string
    modelValue: boolean | undefined
}
const props = defineProps<Props>()

const baseOpenList: {
    label: string
    value: boolean
}[] =
    props.openType === 'open'
        ? [
              { value: false, label: $t('off') },
              { value: true, label: $t('on') }
          ]
        : [
              { value: false, label: $t('hidden') },
              { value: true, label: $t('show') }
          ]
const openStatus = ref<boolean>(props.modelValue || false)
watch(
    () => props.modelValue,
    () => {
        openStatus.value = props.modelValue
    }
)
</script>
<style scoped lang="scss">
.open-box {
    display: flex;
    align-items: center;
}
</style>
