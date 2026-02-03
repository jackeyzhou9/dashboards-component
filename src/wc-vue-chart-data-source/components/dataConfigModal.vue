<template>
    <a-modal v-model:open="modalOpen" width="700px">
        <template #title>
            <Separate :title="$t('dataConfiguration', true)" :notButtomLine="true" />
        </template>
        <template #footer>
            <a-button v-if="!HideRestoreDefault" @click="restoreDefault">{{
                $t('restoreDefault')
            }}</a-button>
            <a-button type="primary" @click="confirm">{{ $t('ok') }}</a-button>
        </template>
        <el-form ref="formRef" :model="dataObj" label-width="80px">
            <div class="data-box">
                <el-form-item
                    v-for="item in dataList"
                    :key="item.key"
                    :label="`${item.label}：`"
                    :prop="item.key"
                    :rules="item.rules"
                >
                    <el-select
                        v-model="dataObj[item.key as KeyType]"
                        :multiple="item.isMore"
                        :collapse-tags="item.isMore"
                        :collapse-tags-tooltip="item.isMore"
                        :max-collapse-tags="item.isMore ? 3 : 1"
                        :placeholder="$t('pleaseSelect')"
                        style="width: 400px"
                    >
                        <el-option
                            v-for="optItem in options"
                            :key="optItem.value"
                            :label="optItem.label"
                            :value="optItem.value"
                        />
                    </el-select>
                </el-form-item>
            </div>
        </el-form>
    </a-modal>
</template>

<script setup lang="ts">
import { nextTick, ref, watch, watchEffect } from 'vue'
import Separate from '@/stubs/Separate.vue'
import useTranslate from '@/hook/useTranslate'
import { ChartType, DataSourceType } from '@/types'
const { $t } = useTranslate()
const props = defineProps<{
    keysOptions?: { label: string; value: string }[]
    modelValue: boolean
    HideRestoreDefault?: boolean
    dashboardType: string | undefined
    selectedObj?: DataSourceType
}>()
const modalOpen = ref<boolean>(props.modelValue)
const emit = defineEmits<{
    (e: 'update:modelValue', value: boolean): void
    (e: 'confirm', value: DataSourceType): void
}>()
watchEffect(() => {
    emit('update:modelValue', modalOpen.value)
})
let oldType: string | undefined
const changeDataList = async () => {
    dataList.value = []
    await nextTick()
    dataList.value = [
        {
            label: $t('dataSet'),
            key: 'groupKey',
            includesType: [
                ChartType.Timeseries,
                ChartType.Bar,
                ChartType.Gauge,
                ChartType.Pie,
                ChartType.statusCustom,
                ChartType.customChart
            ],
            rules: {
                required: true,
                validator: commonValidator,
                message: `${$t('pleaseSelect')}${$t('dataSet')}`,
                trigger: 'blur'
            },
            moreSel: []
        },
        {
            label: 'X',
            key: 'xKey',
            rules: {
                required: true,
                validator: commonValidator,
                message: `${$t('pleaseSelect')}X`,
                trigger: 'blur'
            },
            includesType: [ChartType.Timeseries, ChartType.Bar, ChartType.customChart],
            moreSel: []
        },
        {
            label: $t('value'),
            key: 'valKey',
            rules: {
                required: true,
                validator: commonValidator,
                message: `${$t('pleaseSelect')}${$t('value')}`,
                trigger: 'blur'
            },
            includesType: [
                ChartType.Timeseries,
                ChartType.Bar,
                ChartType.Gauge,
                ChartType.Pie,
                ChartType.statusCustom,
                ChartType.customChart,
                ChartType.TablePanel
            ],
            moreSel: [ChartType.TablePanel]
        }
    ]
        .filter(ele => ele.includesType.includes(props.dashboardType as ChartType))
        .map(ele => {
            const isMore = ele.moreSel.includes(props.dashboardType as ChartType)
            const key = ele.key as KeyType
            if (isMore) {
                dataObj.value[ele.key as KeyType] = (
                    Array.isArray(dataObj.value[key])
                        ? dataObj.value[key]
                        : dataObj.value[key]
                          ? [dataObj.value[key]]
                          : []
                ) as string | string[]
            } else {
                dataObj.value[key] = Array.isArray(dataObj.value[key])
                    ? dataObj.value[key][0] || ''
                    : dataObj.value[key]
            }
            return {
                ...ele,
                isMore
            }
        })
}
watch(
    () => props.modelValue,
    () => {
        modalOpen.value = props.modelValue
        if (props.modelValue && (!oldType || oldType !== props.dashboardType)) {
            dataObj.value.groupKey = props.selectedObj?.groupKey
            dataObj.value.xKey = props.selectedObj?.xKey
            dataObj.value.valKey = props.selectedObj?.valKey
            changeDataList()
            oldType = props.dashboardType
        }
    }
)
const options = ref<{ label: string; value: string }[]>([])
type KeyType = 'groupKey' | 'xKey' | 'valKey'
const dataObj = ref<DataSourceType>({
    groupKey: props.selectedObj?.groupKey,
    xKey: props.selectedObj?.xKey,
    valKey: props.selectedObj?.valKey
})
const dataList = ref()
const formRef = ref()
const restoreDefault = () => {
    Object.keys(dataObj.value).forEach(ele => (dataObj.value[ele as KeyType] = ''))
    modalOpen.value = false
    emit('confirm', dataObj.value)
}
const confirm = async () => {
    await formRef.value.validate((valid: boolean) => {
        if (valid) {
            modalOpen.value = false
            emit('confirm', dataObj.value)
        }
    })
}
const commonValidator = (rule: any, value: any, callback: any) => {
    if ((Array.isArray(value) && !value.length) || !value) {
        callback(new Error(rule.message))
    } else {
        callback()
    }
}

watch(
    () => props.keysOptions,
    res => {
        if (res) {
            options.value = props.keysOptions ?? []
        }
    },
    {
        immediate: true
    }
)
watch(
    () => props.selectedObj,
    res => {
        if (res) {
            dataObj.value.groupKey = props.selectedObj?.groupKey ?? ''
            dataObj.value.xKey = props.selectedObj?.xKey ?? ''
            dataObj.value.valKey = props.selectedObj?.valKey ?? ''
        }
    },
    {
        immediate: true
    }
)
defineExpose({
    GetDataConfig: () => dataList.value
})
</script>
<style scoped lang="scss">
.data-box {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 48px 0;
}
</style>
