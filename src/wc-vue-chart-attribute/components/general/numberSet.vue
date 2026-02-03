<template>
    <baseItem :titleKey="titleKey">
        <el-input-number
            v-model:model-value="numberValue"
            v-bind="
                props.config || {
                    min: 0,
                    max: 5
                }
            "
            :disabled="checkedValue && !isNoChecked && islockNumber"
            @change="emit('getNumber', numberValue)"
        />
        <el-checkbox
            v-if="!isNoChecked"
            v-model="checkedValue"
            :label="$t(checkLabel || 'roundOff')"
            class="ml-16px"
            size="small"
            @change="emit('getCheckedValue', checkedValue)"
        />
    </baseItem>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElInputNumber, ElCheckbox } from 'element-plus'
import useTranslate from '@/hook/useTranslate'
import baseItem from './baseItem.vue'
const { $t } = useTranslate()
interface Props {
    defaultNumber?: number
    defaultCheckedValue?: boolean
    isNoChecked?: boolean
    islockNumber?: boolean
    titleKey: string
    checkLabel?: string
    config?: {
        min: number
        max: number
    }
}
const props = defineProps<Props>()

const numberValue = ref(props.defaultNumber || 0)
const checkedValue = ref(props.defaultCheckedValue)
watch(
    () => props.defaultNumber,
    () => {
        numberValue.value = props.defaultNumber || 0
    }
)
watch(
    () => props.defaultCheckedValue,
    () => {
        checkedValue.value = props.defaultCheckedValue
    }
)
interface Emits {
    (e: 'getNumber', value: number): void
    (e: 'getCheckedValue', value: boolean): void
}
const emit = defineEmits<Emits>()
</script>
<style scoped lang="scss"></style>
