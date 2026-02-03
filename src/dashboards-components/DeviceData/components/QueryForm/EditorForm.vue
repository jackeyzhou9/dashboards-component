<template>
    <a-form :model="formState" class="editor-form">
        <div class="form-item--box flex-1">
            <div class="box-header">
                <a-form-item
                    name="deviceList"
                    v-bind="validateInfos.deviceList"
                    :label="`${t('deviceData', true)}`"
                >
                    <CusSelectDeviceModal
                        :showCount="true"
                        :deviceList="deviceListOptions"
                        :deviceTypeList="deviceTypeListFormat"
                        :nodeList="zoneTreeOptions"
                        selectMode="multiple"
                        v-model="formState.deviceList"
                        @update:modelValue="clearValidate('deviceList')"
                        :filtered="false"
                    />
                </a-form-item>
            </div>
            <div class="flex-cs flex-1 overflow-hidden">
                <div class="flex-1 h-full py-[7px] flex-col overflow-hidden flex gap-[4px]">
                    <div class="flex-none px-[14px]">
                        <a-input
                            v-model:value="state.deviceListKeyword"
                            :maxlength="70"
                            allowClear
                            :placeholder="t('search', true)"
                            class="search-input"
                        >
                            <template #prefix>
                                <SearchIcon />
                            </template>
                        </a-input>
                    </div>
                    <el-scrollbar class="flex-1">
                        <div class="selected-list">
                            <div
                                class="selected-item"
                                v-for="v in selectedDeviceListOptions"
                                :key="v.value"
                            >
                                <div class="selected-item--label">{{ v.label }}</div>
                                <div class="selected-item--icon" @click.stop="delSelectedDevice(v)">
                                    <DelSelectedIcon />
                                </div>
                            </div>
                        </div>
                    </el-scrollbar>
                </div>
                <div class="box-divider"></div>
                <div class="flex-1 h-full py-[7px]">
                    <el-scrollbar class="h-full">
                        <a-checkbox-group
                            v-model:value="formState.instructionList"
                            :options="instructionListOptions"
                            @change="clearValidate('instructionList')"
                        />
                    </el-scrollbar>
                </div>
            </div>
        </div>
        <div class="ml-[20px] form-more--box">
            <a-form-item
                :label="`${t('aggregationTime', true)}`"
                name="time"
                :labelCol="{ span: 24 }"
                v-bind="validateInfos.time"
            >
                <div class="flex-cs gap-[4px]">
                    <a-input-number
                        class="w-[110px]"
                        v-model:value="formState.time"
                        :min="minTime"
                        :precision="0"
                        allow-clear
                        :placeholder="`${t('pleaseEnter', true)}`"
                        @change="clearValidate('time')"
                    />
                    <a-form-item-rest>
                        <a-select
                            class="!w-[100px]"
                            v-model:value="formState.timeUnit"
                            :placeholder="`${t('pleaseSelectTheTimeUnit', true)}`"
                            :options="timeUnitOptionsFormat"
                            @change="clearValidate('timeUnit')"
                        />
                    </a-form-item-rest>
                </div>
            </a-form-item>
            <a-form-item
                name="createEmpty"
                :labelCol="{ span: 24 }"
                v-bind="validateInfos.createEmpty"
            >
                <a-checkbox v-model:checked="formState.createEmpty" class="emptyCheckout">
                    {{ t('createAnEmptyTableForAnEmptyWindow', true) }}</a-checkbox
                >
            </a-form-item>
            <a-form-item
                :label="`${t('aggregationMethod', true)}`"
                name="aggFunc"
                :labelCol="{ span: 24 }"
                v-bind="validateInfos.aggFunc"
            >
                <a-select
                    v-model:value="formState.aggFunc"
                    :placeholder="`${t('pleaseSelectTheAggregationMethod', true)}`"
                    @change="clearValidate('aggFunc')"
                    :options="aggFuncOptionsFormat"
                />
            </a-form-item>
        </div>
    </a-form>
</template>

<script setup lang="ts">
import { PropType, reactive } from 'vue'
import { FormStateType, InfluxAggUnit } from './helpers/types'
import { Form, message } from 'ant-design-vue'
import { useI18n } from '@/toolkit/translate'
import { aggFuncOptions, getDefaultFormState, timeUnitOptions } from './helpers/contents'
import CusSelectDeviceModal from '@/adapters/CusSelectDeviceModal.vue'
import SearchIcon from '@/components/icon/SearchIcon.vue'
import DelSelectedIcon from './icons/DelSelectedIcon.vue'
import { formatInfluxAggTime, timeUnitLevelArr } from './helpers'

const { t, locale } = useI18n()
const useForm = Form.useForm

const emit = defineEmits(['update:modelValue'])
const props = defineProps({
    modelValue: {
        type: Object as PropType<FormStateType>,
        default: null,
        required: true
    },
    zoneTree: {
        type: Array as PropType<any[]>,
        default: () => []
    },
    deviceList: {
        type: Array as PropType<any[]>,
        default: () => []
    },
    deviceProfile: {
        type: Object as PropType<Record<string, any[]> | null>,
        default: null
    },
    timeRange: {
        type: Array as PropType<string[]>,
        default: () => []
    }
})

const state = reactive({
    deviceTypeKeyword: '',
    deviceListKeyword: ''
})
const formState = computed({
    get: () => props.modelValue || getDefaultFormState(),
    set: (v: FormStateType) => {
        emit('update:modelValue', v)
    }
})

const formRules = computed(() => ({
    deviceList: [
        {
            required: true,
            message: `${t('pleaseSelectTheDevice', true)}`,
            trigger: ['submit']
        }
    ],
    time: [
        {
            required: true,
            message: `${t('pleaseEnterTheAggregationTime', true)}`,
            trigger: ['submit']
        }
    ],
    aggFunc: [
        {
            required: true,
            message: `${t('pleaseSelectTheAggregationMethod', true)}`,
            trigger: ['submit']
        }
    ]
}))

// 聚合时间单位选项
const timeUnitOptionsFormat = computed(() => {
    const { timeUnit } = formatInfluxAggTime(props.timeRange)
    const level = timeUnitLevelArr.indexOf(timeUnit)
    return timeUnitOptions.map((item, i) => ({
        ...item,
        label: t(item.label, true),
        disabled: i < level
    }))
})
// 聚合方法选项
const aggFuncOptionsFormat = computed(() =>
    aggFuncOptions.map(item => ({ ...item, label: t(item.label, true) }))
)
// 区域树选项
const zoneTreeOptions = computed(() => {
    function formatTree(tree: any[]) {
        return tree.map(v => ({
            fullPath: v.path === '/' ? `${v.name}` : `${v.path} / ${v.name}`,
            label: v.name,
            value: v.areaId,
            children: v.children ? formatTree(v.children) : []
        }))
    }
    return formatTree(props.zoneTree)
})
// 设备类型选项
const deviceTypeListFormat = computed(() => {
    const list = Object.keys(props.deviceProfile || {})
    const keyword = state.deviceTypeKeyword.toLowerCase()
    const result: any[] = []
    for (let i = 0; i < list.length; i++) {
        const item = list[i]
        if (keyword === '' || item.toLowerCase().includes(keyword)) {
            // result.push({ label: item, value: item })
            result.push({ profileCustomID: item })
        }
    }
    return result
})
// 设备列表选项
const deviceListOptions = computed(() => {
    return props.deviceList.map(item => ({
        label: item.deviceName,
        value: item.deviceCustomId,
        instructionPrefix: item.instructionPrefix,
        profileCustomID: item.profileCustomId,
        disabled: item?.disabled ?? false,
        zoneId: item.areaId,
        description: ''
    }))
})
// 已选设备列表选项
const selectedDeviceListOptions = computed(() => {
    const result: typeof deviceListOptions.value = []
    const keyword = state.deviceListKeyword.toLowerCase()
    for (let i = 0; i < deviceListOptions.value.length; i++) {
        const item = deviceListOptions.value[i]
        // 过滤掉没有选择的设备
        if (!formState.value.deviceList?.includes(item.value)) continue
        if (keyword === '' || item.label.toLowerCase().includes(keyword)) {
            result.push(item)
        }
    }
    return result
})
// 指令列表选项
const instructionListOptions = computed(() => {
    const result: any[] = []
    for (let i = 0; i < deviceListOptions.value.length; i++) {
        const item = deviceListOptions.value[i]
        // 过滤掉没有选择的设备
        if (!formState.value.deviceList?.includes(item.value)) continue
        const profileCustomId = item?.profileCustomID
        // 过滤掉没有配置文件 ID 的设备
        if (!profileCustomId) continue
        const deviceProfile = props.deviceProfile?.[profileCustomId]
        // 过滤掉没有配置文件的设备
        if (!deviceProfile) continue
        for (let j = 0; j < deviceProfile.length; j++) {
            const instruction = deviceProfile[j]
            // 去重
            if (result.find(v => v.value === instruction.key)) continue
            result.push({
                label: instruction?.i18n?.[locale.value] || instruction.key,
                value: instruction.key
            })
        }
    }
    return result
})
// 最小聚合时间
const minTime = computed(() => {
    const { aggTime, timeUnit } = formatInfluxAggTime(props.timeRange)
    if (timeUnit === formState.value?.timeUnit) return aggTime || 1
    return formState.value?.timeUnit === InfluxAggUnit.Minute ? 10 : 1
})

watch(
    () => instructionListOptions.value,
    value => {
        if (!value?.length) return
        value = value || []
        formState.value.instructionList = formState.value.instructionList.filter(v =>
            value.find(item => item.value === v)
        )
    },
    { immediate: true, deep: true }
)
watch(
    () => minTime.value,
    value => {
        if (+formState.value.time < value) {
            formState.value.time = `${value}`
        }
    },
    { immediate: true }
)

const { validate: validateForm, validateInfos, clearValidate } = useForm(formState, formRules)

// 删除已选设备
function delSelectedDevice(v: (typeof selectedDeviceListOptions.value)[number]) {
    formState.value.deviceList = formState.value.deviceList?.filter(id => id !== v.value) || []
}
// 检测表单
async function validate() {
    let valid = true
    if (formState.value.deviceList?.length && !formState.value.instructionList?.length) {
        const msg = instructionListOptions.value?.length
            ? `${t('pleaseSelectTheDirectives', true)}`
            : `${t('theDeviceCurrentlyHasNoInstructions', true)}`
        message.error(msg)
        valid = false
    }
    try {
        await validateForm()
    } catch (_) {
        valid = false
    }
    return valid
}

defineExpose({ validate, clearValidate })
</script>

<style scoped lang="scss">
.editor-form {
    $height: 240px;
    display: flex;
    justify-content: space-between;
    .form-item--box {
        max-width: 630px;
        height: $height;
        background: #ffffff;
        border-radius: 6px;
        border: 1px solid #e2e4f0;
        box-sizing: border-box;
        padding: 0;
        display: flex;
        flex-direction: column;
        .box-header {
            flex: none;
            padding: 10px 14px;
            border-bottom: 1px solid #e2e4f0;
            :deep(.ant-form-item) {
                margin-bottom: 0;
            }
            :deep(.select-cus-device-popup) {
                min-width: 500px !important;
            }
        }
        .box-divider {
            width: 0;
            height: 100%;
            border-left: 1px solid #e2e4f0;
        }
        :deep(.search-input) {
            background: #f6f6f6;
            border: none;
            border-radius: 6px;
            box-shadow: none;
            .ant-input {
                background: transparent;
            }
        }
    }
    .form-more--box {
        width: 244px;
        height: $height;
        background: #f6f6f6;
        border-radius: 6px;
        padding: 14px 16px;
        box-sizing: border-box;
        :deep(.ant-form-item) {
            margin-bottom: 14px;
            .ant-form-item-label {
                & > label {
                    font-weight: 400;
                    font-size: 12px;
                    color: #1b1d1f;
                    line-height: 20px;
                    height: 20px;
                }
            }
        }
        :deep(.emptyCheckout) {
            > span:last-child {
                width: 100%;
            }
        }
    }
    .selected-list,
    .ant-checkbox-group {
        width: 100%;
        display: block;
        user-select: none;
        padding: 0 14px;
        .selected-item,
        :deep(.ant-checkbox-wrapper) {
            display: flex;
            align-items: center;
            height: 32px;
            border-radius: 6px;
            font-weight: 400;
            font-size: 12px;
            color: #1b1d1f;
            line-height: 16px;
            padding: 7px 12px;
            box-sizing: border-box;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            cursor: pointer;
            margin: 0;
            &.ant-checkbox-wrapper {
                flex-direction: row-reverse;
            }
            span {
                padding: 0;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }
            span:not(.ant-checkbox) {
                flex: 1;
            }
            .ant-checkbox {
                margin-left: 4px;
            }
            &.ant-checkbox-wrapper-checked {
                background: #f6f8ff !important;
            }
            &.ant-checkbox-wrapper-disabled {
                color: #868b91;
            }
            & + .ant-checkbox-wrapper,
            & + .selected-item {
                margin-top: 4px;
            }
            &:hover {
                background: #f6f6f6;
            }
        }
        .selected-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            .selected-item--label {
                flex: 1;
            }
            .selected-item--icon {
                flex: none;
                display: flex;
                align-items: center;
                justify-content: center;
                margin-left: 12px;
                cursor: pointer;
                svg {
                    width: 15px;
                    height: 15px;
                }
            }
        }
    }
}
</style>
