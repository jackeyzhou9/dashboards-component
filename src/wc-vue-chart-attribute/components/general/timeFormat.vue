<template>
    <baseItem titleKey="timeFormat">
        <el-checkbox-group v-model="timeList" class="time">
            <el-checkbox
                class="time-checkbox"
                v-for="(item, index) in IconList"
                :key="index"
                :label="item.label"
                :value="item.value"
                :disabled="disabledCom(index, item.value)"
                @change="emitConfigChange"
            />
        </el-checkbox-group>
    </baseItem>
</template>

<script setup lang="ts">
import { ElCheckboxGroup, ElCheckbox } from 'element-plus'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()
import baseItem from './baseItem.vue'
import { OptionType } from '@/types'
import { ref, watch } from 'vue'
interface Props {
    timeFormat?: string
}
const prop = defineProps<Props>()
type IconType = OptionType & {
    link: string
}
const IconList: IconType[] = [
    { value: 'YYYY', label: $t('year'), link: '-' },
    { value: 'MM', label: $t('month'), link: '-' },
    { value: 'DD', label: $t('day'), link: ' ' },
    { value: 'HH', label: $t('hours'), link: ':' },
    { value: 'mm', label: $t('minutes'), link: ':' },
    { value: 'ss', label: $t('seconds'), link: '' }
]
const timeList = ref<string[]>([])
const disabledCom = (_index, val) => {
    let flag = false
    switch (val) {
        case 'YYYY':
            if (timeList.value.every(ele => ele !== 'MM')) {
                flag = true
            }
            break
        case 'MM':
            if (
                (timeList.value.some(ele => ele === 'YYYY') &&
                    timeList.value.some(ele => ele === 'DD')) ||
                (timeList.value.every(ele => ele !== 'YYYY') &&
                    timeList.value.every(ele => ele !== 'DD'))
            ) {
                flag = true
            }
            break
        case 'DD':
            if (
                (timeList.value.some(ele => ele === 'MM') &&
                    timeList.value.some(ele => ele === 'HH')) ||
                (timeList.value.every(ele => ele !== 'MM') &&
                    timeList.value.every(ele => ele !== 'HH'))
            ) {
                flag = true
            }
            break
        case 'HH':
            if (
                (timeList.value.some(ele => ele === 'DD') &&
                    timeList.value.some(ele => ele === 'mm')) ||
                (timeList.value.every(ele => ele !== 'DD') &&
                    timeList.value.every(ele => ele !== 'mm'))
            ) {
                flag = true
            }
            break
        case 'mm':
            if (
                (timeList.value.some(ele => ele === 'HH') &&
                    timeList.value.some(ele => ele === 'ss')) ||
                (timeList.value.every(ele => ele !== 'HH') &&
                    timeList.value.every(ele => ele !== 'ss'))
            ) {
                flag = true
            }
            break
        case 'ss':
            if (timeList.value.every(ele => ele !== 'mm')) {
                flag = true
            }
            break
    }
    return flag
}
const isMyChange = ref(false)
watch(
    () => prop.timeFormat,
    val => {
        if (isMyChange.value) {
            isMyChange.value = false
            return
        }
        timeList.value =
            val
                ?.replace(new RegExp('-', 'g'), ' ')
                ?.replace(new RegExp(':', 'g'), ' ')
                ?.split(' ') || []
    },
    {
        immediate: true
    }
)
interface Emits {
    (e: 'change', value: string): void
}
const emit = defineEmits<Emits>()
const emitConfigChange = () => {
    isMyChange.value = true
    let formatStr = ''
    IconList.forEach((element, index) => {
        if (timeList.value.some(someE => someE === element.value)) {
            formatStr += `${formatStr ? IconList[index - 1]?.link || '' : ''}${element.value}`
        }
    })
    emit('change', formatStr)
}
</script>
<style scoped lang="scss">
.time {
    &:deep(.el-checkbox__input) {
        &.is-disabled.is-checked .el-checkbox__inner {
            background-color: #e2e4f0;
            &:after {
                border-color: #fff;
            }
        }
    }
    &:deep(.el-checkbox__input.is-disabled + span.el-checkbox__label) {
        color: #1b1d1f;
    }
}
</style>
