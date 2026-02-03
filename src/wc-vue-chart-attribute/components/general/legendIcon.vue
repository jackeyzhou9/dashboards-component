<template>
    <div class="common-item">
        <div class="common-head">
            <div class="name">{{ $t('legendStyle') }}</div>
        </div>
        <icon-choose v-model="config!.icon" @change="changeIcon"></icon-choose>
    </div>
</template>

<script setup lang="ts">
import iconChoose from './iconChoose.vue'
import { IconType } from '@/types'
import { ref } from 'vue'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()
type PropsType = {
    icon?: IconType
}
interface LegendIconType {
    icon: IconType
}
const prop = defineProps<PropsType>()
const config = ref<LegendIconType>({
    icon: prop.icon || 'emptyCircle'
})
interface Emits {
    (e: 'emitIcon', value: LegendIconType): void
}
const emit = defineEmits<Emits>()
const changeIcon = () => {
    emit('emitIcon', config.value)
}
</script>
<style scoped lang="scss"></style>
