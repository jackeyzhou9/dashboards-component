<template>
    <div>
        <div v-show="baseState.mode === 'device'">
            <a-form-item :label="`${t('selectDevice', true)}`" name="device">
                <a-select
                    v-model:value="formState.device"
                    allowClear
                    showSearch
                    :filterOption="filterFun"
                    :placeholder="`${t('selectDevice', true)}`"
                    :options="deviceList"
                    @change="onSelectDevice"
                />
            </a-form-item>
            <a-form-item
                v-if="formState.device && deviceStatus?.length"
                :label="`${t('selectStatus', true)}`"
                name="status"
            >
                <a-checkbox-group
                    v-model:value="formState.status"
                    :options="deviceStatus"
                    @change="onSelectStatus"
                />
            </a-form-item>
        </div>
        <div v-show="baseState.mode === 'alarm'" class="alarm-setting-list">
            <template v-for="(v, i) in formState.alarmSettings" :key="v.selectStatus">
                <div class="alarm-setting-item">
                    <a-form-item
                        :label="`${t('selectStatus', true)}${i + 1}`"
                        :name="['alarmSettings', i, 'selectStatus']"
                        :rules="
                            addFormRule({
                                message: `${t('pleaseSelectAStatus', true)}`
                            })
                        "
                    >
                        <a-select
                            v-model:value="v.selectStatus"
                            :placeholder="`${t('selectStatus', true)}`"
                            @change="onChangeAlarmStatus(v, i)"
                            :options="alarmDeviceStatus(i)"
                        />
                        <a-button class="icon-btn" @click="delAlarmSetting(i)">
                            <template #icon>
                                <img :src="iconDel" alt="" />
                            </template>
                        </a-button>
                    </a-form-item>
                    <a-form-item
                        :label="`${t('alarmRule', true)}`"
                        :name="['alarmSettings', i, 'alarmSelectRule']"
                        :rules="addFormRule({ message: `${t('pleaseSelectAnAlarmRule')}` })"
                    >
                        <a-select
                            v-model:value="v.alarmSelectRule"
                            :placeholder="`${t('alarmRule', true)}`"
                            :options="alarmRules"
                            :disabled="alarmDisabledRules(i)"
                            @change="onAlarmSelectRuleChange(v, i)"
                        />
                    </a-form-item>
                    <template v-for="(vv, j) in v.setThresholds" :key="vv.id">
                        <a-form-item
                            :label="j === 0 ? `${t('setThreshold', true)}` : ' '"
                            :colon="j === 0"
                            :name="['alarmSettings', i, 'setThresholds', j, 'value']"
                            :rules="
                                addFormRule({
                                    message: `${t('pleaseSetThreshold', true)}`,
                                    type: alarmNumberAttr(i) ? 'number' : 'string',
                                    min: alarmNumberAttr(i)?.minimum,
                                    max: alarmNumberAttr(i)?.maximum,
                                    rule: v.alarmSelectRule,
                                    prevValue: +v.setThresholds[j - 1]?.value
                                })
                            "
                        >
                            <div class="thresholds-input">
                                <el-color-picker
                                    v-model="vv.color"
                                    show-alpha
                                    :predefine="ALARM_COLORS"
                                />
                                <a-input-number
                                    v-if="alarmNumberAttr(i)"
                                    v-model:value="vv.value"
                                    :min="alarmNumberAttr(i)?.minimum"
                                    :max="alarmNumberAttr(i)?.maximum"
                                    :step="1"
                                />
                                <a-select
                                    v-else
                                    v-model:value="vv.value"
                                    :placeholder="`${t('setThreshold', true)}`"
                                    :options="alarmThresholdsOptions(i, j)"
                                />
                            </div>
                            <a-button
                                class="add-icon-btn"
                                v-if="j === 0"
                                @click="addThresholds(i)"
                                :disabled="alarmDisabledAdd(i, j)"
                            >
                                <template #icon>
                                    <PlusOutlined />
                                </template>
                            </a-button>
                            <a-button class="icon-btn" v-else @click="delThresholds(i, j)">
                                <template #icon>
                                    <img :src="iconDel" alt="" />
                                </template>
                            </a-button>
                        </a-form-item>
                    </template>
                </div>
            </template>
        </div>
    </div>
</template>

<script setup lang="ts">
import { useI18n } from '@/toolkit/translate'
import { addFormRule } from '../utils'
import { filterFun } from '@/toolkit/util'
import { useFormContext } from './useFormContext'
import { PropType } from 'vue'
import { ALARM_COLORS, ALARM_RULES } from '../contents'
import { useMapStore } from '@/toolkit/useMapStore'
import { message } from 'ant-design-vue'
import { AlarmSetting } from '../types'
import iconDel from '@/assets/icon-del.svg'
import { PlusOutlined } from '@ant-design/icons-vue'

const { t } = useI18n()
const { baseDeviceList, getInstruction } = useMapStore()
const { formState, baseState, mapFormRef } = useFormContext()

const emit = defineEmits(['update:disabledAddAlarmSetting'])
const props = defineProps({
    disabledDeviceList: {
        type: Array as PropType<string[]>,
        default: () => []
    },
    disabledAddAlarmSetting: {
        type: Boolean,
        default: false
    }
})

// 设备列表
const deviceList = computed(() =>
    baseDeviceList.value
        .map(v => {
            // 是否启用
            let disabled = !v.canUse || false
            // 是否在禁用列表中
            if (!disabled) {
                disabled = props.disabledDeviceList.includes(v.id)
            }
            return { label: v.name, value: v.id, disabled }
        })
        .sort((a, b) => (a.disabled === b.disabled ? 0 : a.disabled ? 1 : -1))
)
// 设备指令
const deviceStatus = computed(() => {
    // 获取到当前选择的设备
    const device = baseDeviceList.value.find(v => v.id === formState.device)
    return (
        device?.states?.map(v => ({
            label: getInstruction(device.instruction, v.name), // 获取指令国际化
            value: v.name,
            template: v.template
        })) || []
    )
})
// 添加报警设置按钮是否禁用
const isDisabledAddAlarmSetting = computed(() => {
    const index = formState.alarmSettings.length
    const alarmDeviceStatusList = alarmDeviceStatus.value(index - 1)
    const firstStatus = alarmDeviceStatusList.find(v =>
        ['number', 'integer'].includes(v.template?.type)
    )
    return (
        !formState.device ||
        !deviceStatus.value.length ||
        (!firstStatus && formState.alarmSettings.length >= formState.status.length)
    )
})
// 报警规则
const alarmRules = ALARM_RULES.map(v => ({ label: v, value: v }))
// 获取当前设备的指令，过滤已经选择的指令
const alarmDeviceStatus = computed(() => {
    return (index: number) => {
        const item = formState.alarmSettings[index]
        const selectStatus = item?.selectStatus
        if (!selectStatus) return []
        const result: any[] = []
        for (let i = 0; i < deviceStatus.value.length; i++) {
            const v = deviceStatus.value[i]
            // 过滤掉没有选择的指令
            if (formState.status.includes(v.value)) {
                // 如果当前阈值已存在，且不是当前选择的阈值，禁用
                const disabled =
                    formState.alarmSettings.some(item => item.selectStatus === v.value) &&
                    v.value !== selectStatus &&
                    !['number', 'integer'].includes(v?.template?.type)
                result.push({ ...v, disabled })
            }
        }
        return result
    }
})
// 是否禁用报警规则
const alarmDisabledRules = computed(() => {
    return (index: number) => {
        const selectStatus = formState.alarmSettings[index]?.selectStatus
        if (!selectStatus) return true
        const template = deviceStatus.value.find(v => v.value === selectStatus)?.template
        // 如果是数字类型不禁用,否则枚举类型只能是 =
        return template?.type === 'number' || template?.type === 'integer' ? false : true
    }
})
// 当前设置的阈值是否是数字
const alarmNumberAttr = computed(() => {
    return (i: number) => {
        const item = formState.alarmSettings[i]
        if (!item) return null
        const selectStatus = deviceStatus.value.find(v => v.value === item.selectStatus) // 指令对象
        if (!selectStatus) return null
        const template = selectStatus?.template || null // 指令携带的模板信息
        // 如果是数字类型，返回最大值和最小值
        if (['number', 'integer'].includes(template.type)) {
            return {
                minimum: template.minimum,
                maximum: template.maximum
            }
        }
        return null
    }
})
// 当前阈值枚举
const alarmThresholdsOptions = computed(() => {
    return (i: number, j: number) => {
        const item = formState.alarmSettings[i]
        if (!item) return []
        const selectStatus = deviceStatus.value.find(v => v.value === item.selectStatus) // 指令对象
        // 如果没有选择状态，或者当前阈值是数字类型，返回空数组
        if (!selectStatus || alarmNumberAttr.value(i)) return []
        const template = selectStatus?.template || null // 指令携带的模板信息
        let enums: string[] = []
        // 如果是字符串类型，返回枚举值
        if (template?.type === 'string') {
            enums = template?.enum || []
        }
        // 如果是布尔类型，返回 true 和 false
        if (template?.type === 'boolean') {
            enums = ['true', 'false']
        }
        const cVal = item.setThresholds?.[j]?.value
        return enums.map((v: string) => {
            return {
                label: v,
                value: v,
                // 如果当前阈值已存在，且不是当前选择的阈值，禁用
                disabled: item.setThresholds?.some(vv => vv.value === v) && cVal !== v
            }
        })
    }
})
// 是否禁用阈值添加按钮
const alarmDisabledAdd = computed(() => {
    return (i: number, j: number) => {
        const item = formState.alarmSettings[i]
        if (!item) return false
        // 拿到当前阈值的枚举列表
        const alarmThresholds = alarmThresholdsOptions.value(i, j)
        const numberAttr = alarmNumberAttr.value(i)
        // 判断是否是数字阈值，如果是，则需要判断是否达到边界
        if (numberAttr) {
            const setThresholds = item.setThresholds || []
            const val = setThresholds[setThresholds.length - 1]?.value
            // 如果达到边界，不再添加
            if (
                (['<', '<='].includes(item.alarmSelectRule) && val <= numberAttr?.minimum) ||
                (['>', '>=', '='].includes(item.alarmSelectRule) && val >= numberAttr?.maximum)
            ) {
                return true
            }
            return false
        }
        // 这里需要额外注意一下，如果只有一个阈值或没有阈值，都要禁用，因为只有一个阈值的时候，其实就是它本身，所以是无法再添加阈值了的
        return (alarmThresholds?.filter(v => v.disabled === false)?.length || 0) <= 1
    }
})

watch(
    () => isDisabledAddAlarmSetting.value,
    v => {
        emit('update:disabledAddAlarmSetting', !!v)
    },
    { immediate: true }
)

// 删除报警设置
function delAlarmSetting(i: number) {
    formState.alarmSettings.splice(i, 1)
}
// 添加报警设置
function addAlarmSetting() {
    if (!formState.device) {
        message.error(`${t('pleaseSelectYourDeviceFirst', true)}`)
        return
    }
    const index = formState.alarmSettings.length
    const alarmDeviceStatusList = alarmDeviceStatus.value(index - 1)
    /**
     * formState.status 里面存的是所有选中的状态，意味着这些状态都是可以添加预警设置的
     * alarmDeviceStatusList 里面存的是将已经添加了预警设置的状态设置为禁用，所以这里首先要找到第一个没有禁用的状态，如果没有找到，直接使用当前索引的状态
     */
    const firstStatus = alarmDeviceStatusList.find(
        v =>
            !formState.alarmSettings.some(
                vv =>
                    vv.selectStatus === v.value && !['number', 'integer'].includes(v.template?.type)
            )
    )
    const selectStatus = firstStatus?.value || formState.status[index]
    // 如果没有可选状态，不再添加
    if (!selectStatus) return
    formState.alarmSettings.push({
        selectStatus,
        alertIndex: formState.alarmSettings.length,
        alarmSelectRule: '>',
        setThresholds: []
    })
    formState.alarmSettings[index].alarmSelectRule = alarmDisabledRules.value(index) ? '=' : '>'
    // 添加第一个阈值
    addThresholds(index)
}
// 添加阈值
function addThresholds(i: number) {
    const item = formState.alarmSettings[i]
    if (!item) return
    const setThresholds = item.setThresholds // 当前设置的阈值
    const j = setThresholds.length // 当前设置的阈值数量
    // 获取阈值辅助信息,如: 阈值枚举,是否是数字类型,是否禁用添加按钮
    let value: number | string = ''
    const numberAttr = alarmNumberAttr.value(i)
    // 如果是数字类型的阈值
    if (numberAttr) {
        // 如果是第一个阈值，取最小值 或 10
        if (j === 0) {
            value = numberAttr?.minimum || 10
        } else {
            const max = numberAttr?.maximum || Infinity
            const min = numberAttr?.minimum || -Infinity
            const cVal = +setThresholds[j - 1]?.value
            // 如果达到边界，不再添加
            if (
                max === min ||
                (['<', '<='].includes(item.alarmSelectRule) && cVal <= min) ||
                (['>', '>=', '='].includes(item.alarmSelectRule) && cVal >= max)
            ) {
                return
            }
            // 如果报警规则是 < 或 <=，step = -1 ，否则 step = 10
            const step = ['<', '<='].includes(item.alarmSelectRule) ? -1 : 10
            value = +setThresholds[j - 1]?.value + step
            if (value > max) {
                value = max
            } else if (value < min) {
                value = min
            }
        }
    } else {
        // 阈值枚举列表
        const alarmThresholds = alarmThresholdsOptions.value(i, j)
        // 如果是枚举类型，直接取第一个没有禁用的值
        value = alarmThresholds?.find(v => !v.disabled)?.value || ''
        // value = alarmThresholds?.filter(v => v.disabled === false)[0]?.value || ''
    }
    setThresholds.push({
        value,
        color: ALARM_COLORS[j] || ALARM_COLORS[ALARM_COLORS.length - 1]
    })
}
// 删除阈值
function delThresholds(i: number, j: number) {
    const item = formState.alarmSettings[i]
    if (!item) return
    item.setThresholds.splice(j, 1)
    mapFormRef.value?.clearValidate([['alarmSettings', i, 'setThresholds', j, 'value']])
}
// 选择设备
function onSelectDevice(v: string) {
    formState.device = v
    formState.status = deviceStatus.value.map(v => v.value) // 选中设备指令
    formState.alarmSettings = [] // 重置报警设置
}
// 选择状态
function onSelectStatus(v: string[]) {
    formState.status = v
    // 过滤掉不需要的报警设置
    formState.alarmSettings = formState.alarmSettings.filter(item =>
        formState.status.includes(item.selectStatus)
    )
}
// 报警规则改变，重置阈值
function onAlarmSelectRuleChange(item: AlarmSetting, i: number) {
    item.setThresholds = []
    addThresholds(i)
}
// 改变报警状态
function onChangeAlarmStatus(v: AlarmSetting, i: number) {
    v.setThresholds = []
    addThresholds(i)
    v.alarmSelectRule = alarmDisabledRules.value(i) ? '=' : '>'
}

defineExpose({
    addAlarmSetting
    // delAlarmSetting,
    // addThresholds,
    // delThresholds
})
</script>

<style lang="scss" scoped>
.alarm-setting-list {
    display: flex;
    margin-left: -50px;
    .alarm-setting-item {
        padding-left: 50px;
        .icon-btn {
            margin-left: 10px;
            width: 32px;
            height: 32px;
            padding: 0;
            border: none;
            background: #f6f6f6;
            border-radius: 5px;
            border-radius: 6px;
            line-height: 1;
            color: #1b1d1f;
            display: flex;
            align-items: center;
            justify-content: center;
            img {
                display: block;
                width: 14px;
                height: 14px;
            }
        }
        .add-icon-btn {
            width: 32px;
            height: 32px;
            margin-left: 10px;
            background: transparent;
            padding: 0;
            border: none;
            color: #4166ff;
            .anticon {
                font-size: 16px;
            }
            &:disabled {
                color: rgba(0, 0, 0, 0.25);
            }
        }
    }
    .thresholds-input {
        width: 210px;
        position: relative;
        :deep(.el-color-picker) {
            position: absolute;
            z-index: 2;
            .el-color-picker__trigger {
                border: none;
                border-radius: 50%;
                padding: 0;
                overflow: hidden;
                .el-color-picker__color {
                    width: 12px;
                    height: 12px;
                    border: none;
                    border-radius: 50%;
                    overflow: hidden;
                }
                .el-icon {
                    display: none;
                }
            }
        }
        :deep(.ant-input-number) {
            padding-left: 22px;
        }
        :deep(.ant-select) {
            .ant-select-selector {
                padding-left: 32px;
            }
        }
        :deep(.ant-input-number),
        :deep(.ant-select) {
            width: 100%;
            flex: 1;
            position: relative;
            z-index: 1;
        }
    }
}
</style>
