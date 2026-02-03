<template>
    <div class="flex">
        <base-item titleKey="yAxleMinValue" class="mr-20px flex-1">
            <el-input-number
                v-model:model-value="limitConfig.yMin"
                controls-position="right"
                @change="changeConfig('yMin')"
        /></base-item>
        <base-item titleKey="yAxleMaxValue" class="flex-1">
            <el-input-number
                v-model:model-value="limitConfig.yMax"
                controls-position="right"
                @change="changeConfig('yMax')"
            />
        </base-item>
    </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import baseItem from './baseItem.vue'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()
import { ElInputNumber, ElNotification } from 'element-plus'
const limitConfig = ref({
    yMax: null,
    yMin: null
})
type PropsType = {
    yMax?: number
    yMin?: number
}
const prop = defineProps<PropsType>()
interface Emits {
    (e: 'changeYLimit', value: PropsType): void
}
watch(
    () => [prop.yMax, prop.yMin],
    () => {
        limitConfig.value.yMax = prop.yMax ?? limitConfig.value.yMax
        limitConfig.value.yMin = prop.yMin ?? limitConfig.value.yMin
    },
    {
        immediate: true
    }
)
const emit = defineEmits<Emits>()
const changeConfig = key => {
    if (limitConfig.value.yMax < limitConfig.value.yMin && limitConfig.value.yMax) {
        ElNotification({
            title: 'Error',
            message: $t('theMaximumValueMustBeGreaterthanTheMinimumValue'),
            type: 'error'
        })
        limitConfig.value[key] = null
        return
    }
    emit('changeYLimit', limitConfig.value)
}
</script>
<style scoped lang="scss"></style>
