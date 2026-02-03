<template>
    <div class="flex flex-col p-x-10px p-y-7px">
        <a-form ref="formRef">
            <a-form-item
                :label="`${t('aggregationTime', true)}`"
                name="time"
                :labelCol="{ span: 24 }"
                class="mb-12px"
            >
                <div class="flex-cs gap-[4px]">
                    <a-input-number
                        class="flex-1"
                        v-model:value="formState.time"
                        :precision="0"
                        allow-clear
                        :placeholder="`${t('pleaseEnter', true)}`"
                        @blur="changeVal"
                    />
                    <a-form-item-rest>
                        <a-select
                            class="flex-1"
                            v-model:value="formState.timeUnit"
                            :placeholder="`${t('pleaseSelectTheTimeUnit', true)}`"
                            :options="timeUnitOptionsFormat"
                            @change="changeVal"
                        />
                    </a-form-item-rest>
                </div>
            </a-form-item>
            <a-form-item name="createEmpty" class="empty-item mb-12px" :labelCol="{ span: 24 }">
                <a-checkbox
                    v-model:checked="formState.createEmpty"
                    class="emptyCheckout"
                    @change="changeVal"
                >
                    {{ t('createAnEmptyTableForAnEmptyWindow', true) }}</a-checkbox
                >
            </a-form-item>
            <a-form-item
                :label="`${t('aggregationMethod', true)}`"
                name="aggFunc"
                :labelCol="{ span: 24 }"
                class="mb-0"
            >
                <a-select
                    v-model:value="formState.aggFunc"
                    class="flex-1"
                    :placeholder="`${t('pleaseSelectTheAggregationMethod', true)}`"
                    :options="aggFuncOptionsFormat"
                    @change="changeVal"
                />
            </a-form-item>
        </a-form>
    </div>
</template>

<script setup lang="ts">
import {
    aggFuncOptions,
    aggTimeUnitOptions
} from '@/adapters/data-governance/contents'
import {
    formatInfluxAggTime,
    timeUnitLevelArr
} from '@/adapters/data-governance/index'
import { computed, ref, watch } from 'vue'
import { formatToDateIsoStr, parseToStructuredQuery } from '@/adapters/package-shared'
import { decryptString } from '@/adapters/package-shared'
import useTranslate from '@/hook/useTranslate'
import dayjs from 'dayjs'
import { ExternalDataQueryListType, ExternalFormStateType } from '@/types'

const props = defineProps<{
    globalTime: number | string[]
    defaultFormState?: ExternalFormStateType
}>()
const { $t: t } = useTranslate()
const formRef = ref()

const formState = ref<ExternalFormStateType>({
    aggFunc: aggFuncOptions?.[0]?.value,
    createEmpty: false,
    time: 10,
    timeUnit: timeUnitLevelArr[0]
})
const setFormState = () => {
    formState.value.aggFunc = props.defaultFormState?.aggFunc ?? aggFuncOptions?.[0]?.value
    formState.value.createEmpty = props.defaultFormState?.createEmpty ?? false
    formState.value.time = props.defaultFormState?.time ?? 10
    formState.value.timeUnit = props.defaultFormState?.timeUnit ?? timeUnitLevelArr[0]
}
watch(
    () => props.defaultFormState,
    () => {
        setFormState()
    },
    {
        immediate: true
    }
)
const timeStatus = computed(() =>
    Array.isArray(props.globalTime)
        ? {
              startTime: dayjs(props.globalTime?.[0] ?? '').format('YYYY-MM-DD hh:mm:ss'),
              endTime: dayjs(props.globalTime?.[1] ?? '').format('YYYY-MM-DD hh:mm:ss')
          }
        : {
              startTime: dayjs()
                  .subtract(props.globalTime, 'minutes')
                  .format('YYYY-MM-DD hh:mm:ss'),
              endTime: dayjs().format('YYYY-MM-DD hh:mm:ss')
          }
)
// 聚合时间单位选项
const timeUnitOptionsFormat = computed(() => {
    const { timeUnit } = formatInfluxAggTime([timeStatus.value.startTime, timeStatus.value.endTime])
    const level = timeUnitLevelArr.indexOf(timeUnit)
    return aggTimeUnitOptions.map((item: { label: string }, i: number) => ({
        ...item,
        label: t(item.label, true),
        disabled: i < level
    }))
})
// 聚合方法选项
const aggFuncOptionsFormat = computed(() =>
    aggFuncOptions.map((item: { label: string }) => ({ ...item, label: t(item.label, true) }))
)
const emit = defineEmits<{
    (e: 'changeFormState', value: ExternalFormStateType): void
}>()
const changeVal = () => {
    emit('changeFormState', formState.value)
}
let bucketName = ''
const getBucketName = async () => {
    bucketName = await decryptString(localStorage.getItem('bucketName'))
    try {
        bucketName = JSON.parse(bucketName)
    } catch (_) {}
}
getBucketName()
// 表单生成查询语句
async function formToCode(curQuery: ExternalDataQueryListType) {
    if (!bucketName) {
        await getBucketName()
    }
    let query = parseToStructuredQuery(
        bucketName,
        formatToDateIsoStr(timeStatus.value.startTime),
        'Etc/GMT',
        {
            time: formState.value.time,
            timeUnit: formState.value.timeUnit,
            aggFunc: formState.value.aggFunc,
            createEmpty: formState.value.createEmpty,
            dataConfig: [
                {
                    uuid: curQuery.dataSetList[0].uuid,
                    keyList: curQuery.keysList
                }
            ]
        },
        {
            ...(timeStatus.value.endTime
                ? { endTime: formatToDateIsoStr(timeStatus.value.endTime) }
                : {}),
            name: curQuery.name
        }
    )
    query = query.replace(`${formatToDateIsoStr(timeStatus.value.startTime)}`, 'v.timeRangeStart')
    query = query.replace(`${formatToDateIsoStr(timeStatus.value.endTime)}`, 'v.timeRangeStop')
    return query
}
defineExpose({
    formToCode
})
</script>
