<template>
    <div>
        <a-form-item :label="`${t('chooseType', true)}`" name="type" v-if="!formProps.panelId">
            <a-radio-group v-model:value="formState.type" :options="typeList" />
        </a-form-item>
        <a-form-item
            :label="`${t('pointName', true)}`"
            name="name"
            :rules="addFormRule({ message: `${t('pleaseFillInThePointName', true)}` })"
        >
            <a-input
                v-model:value="formState.name"
                :placeholder="`${t('pointName', true)}`"
                @change="onChangeName"
                :maxlength="120"
                :class="{ '!w-300px': formProps.panelId }"
                allowClear
            />
        </a-form-item>
        <a-form-item
            :label="`${t('pointIcon', true)}`"
            name="icon"
            :rules="addFormRule({ message: `${t('pleaseSelectAPointIcon', true)}` })"
        >
            <IconPopover v-model="formState.icon" @change="onSelectIcon" />
        </a-form-item>
    </div>
</template>

<script setup lang="ts">
import { useI18n } from '@/toolkit/translate'
import { useFormContext } from './useFormContext'
import { addFormRule } from '../utils'
import { PointCategory } from '@package/definition'
import IconPopover from '../IconPopover.vue'

const emit = defineEmits<{
    (e: 'changeIcon', value: string): void
    (e: 'changeName', value: string): void
}>()
const { t } = useI18n()
const { formState, formProps } = useFormContext()

const typeList = computed(() => [
    { label: `${t('device', true)}`, value: PointCategory.Device },
    { label: `${t('centerControlPanel', true)}`, value: PointCategory.Dashboard },
    { label: `${t('gatewayConfiguration', true)}`, value: PointCategory.Gateway },
    { label: `${t('file', true)}`, value: 1, disabled: true }
])
// 选择图标
function onSelectIcon(v: string) {
    emit('changeIcon', v)
}
// 改变名称
function onChangeName() {
    emit('changeName', formState.name)
}
</script>
