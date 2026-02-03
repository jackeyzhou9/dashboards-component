<template>
    <div class="panel-device-alarm">
        <div class="device-alarm--content" v-if="formState.panelDeviceList.length">
            <div class="panel-device--list">
                <template v-for="(device, i) in formState.panelDeviceList" :key="device.state">
                    <div class="device-item">
                        <div class="device-item--content">
                            <a-form-item
                                :label="`${t('selectDevice', true)}`"
                                :name="['panelDeviceList', i, 'id']"
                                :rules="
                                    addFormRule({ message: `${t('pleaseSelectASelectDevice')}` })
                                "
                            >
                                <div class="flex-cs item-device">
                                    <a-select
                                        v-model:value="device.id"
                                        allowClear
                                        showSearch
                                        :filterOption="filterFun"
                                        :placeholder="`${t('selectDevice', true)}`"
                                        :options="deviceList"
                                        @change="onSelectDevice(device)"
                                        class="!w-[220px]"
                                    />
                                    <a-button @click="delDevice(i)">
                                        <template #icon>
                                            <img :src="iconDel" alt="" class="block" />
                                        </template>
                                    </a-button>
                                </div>
                            </a-form-item>
                            <a-form-item
                                :label="`${t('selectInstruction', true)}`"
                                :name="['panelDeviceList', i, 'state']"
                                :rules="
                                    addFormRule({ message: `${t('pleaseSelectAInstruction')}` })
                                "
                            >
                                <a-select
                                    v-model:value="device.state"
                                    allowClear
                                    showSearch
                                    :filterOption="filterFun"
                                    :placeholder="`${t('selectInstruction', true)}`"
                                    :options="deviceStatus(i)"
                                    @change="onSelectDeviceStatus(device, i)"
                                    class="!w-[220px]"
                                />
                            </a-form-item>
                            <template v-for="(alarm, j) in device.alarmSettings" :key="alarm.state">
                                <a-form-item
                                    label=""
                                    class="item-alarm-box"
                                    :name="['panelDeviceList', i, 'alarmSettings', j, 'value']"
                                    :rules="
                                        addFormRule({
                                            message: `${t('pleaseSetTheAlarmValue', true)}`,
                                            type: alarmNumberAttr(i) ? 'number' : 'string',
                                            min: alarmNumberAttr(i)?.minimum,
                                            max: alarmNumberAttr(i)?.maximum,
                                            rule: alarm.rule,
                                            repeatList: device.alarmSettings,
                                            repeatIndex: j
                                        })
                                    "
                                >
                                    <div class="flex-cs gap-[8px] w-full">
                                        <a-form-item-rest>
                                            <a-select
                                                class="alarm-rule"
                                                v-model:value="alarm.rule"
                                                :disabled="!alarmNumberAttr(i)"
                                                :showArrow="false"
                                                :filterOption="filterFun"
                                                :placeholder="`${t('selectInstruction', true)}`"
                                                :options="alarmRules"
                                                popupClassName="alarm-rule-popup"
                                                @change="validForm(i, j)"
                                            />
                                            <ColorPicker
                                                class="alarm-color"
                                                v-model="alarm.color"
                                                :predefine="ALARM_COLORS"
                                                @change="validForm(i, j)"
                                            />
                                        </a-form-item-rest>
                                        <div class="flex-1">
                                            <a-input-number
                                                v-if="alarmNumberAttr(i)"
                                                v-model:value="alarm.value"
                                                :min="alarmNumberAttr(i)?.minimum"
                                                :max="alarmNumberAttr(i)?.maximum"
                                                :step="1"
                                                class="!w-full"
                                            />
                                            <a-select
                                                v-else
                                                v-model:value="alarm.value"
                                                class="!w-full"
                                                :placeholder="`${t('pleaseSetTheAlarmValue', true)}`"
                                                :options="alarmThresholdsOptions(i, j)"
                                            />
                                        </div>
                                        <a-button
                                            class="icon-btn"
                                            v-if="j === 0"
                                            @click="addAlarmSetting(i)"
                                            :disabled="alarmDisabledAdd(i, j)"
                                        >
                                            <template #icon>
                                                <PlusOutlined />
                                            </template>
                                        </a-button>
                                        <a-button
                                            class="icon-btn"
                                            v-else
                                            @click="delAlarmSetting(i, j)"
                                        >
                                            <template #icon>
                                                <img :src="iconDel" alt="" />
                                            </template>
                                        </a-button>
                                    </div>
                                </a-form-item>
                            </template>
                        </div>
                    </div>
                </template>
            </div>
        </div>
        <div class="device-alarm--btn" @click="addDevice">
            <PlusOutlined />
        </div>
    </div>
</template>

<script setup lang="ts">
import { PlusOutlined } from '@ant-design/icons-vue'
import { useI18n } from '@/toolkit/translate'
import { useMapStore } from '@/toolkit/useMapStore'
import { filterFun } from '@/toolkit/util'
import { useFormContext } from './useFormContext'
import iconDel from '@/assets/icon-del.svg'
import { addFormRule } from '../utils'
import { PanelDeviceItem } from '../types'
import { ALARM_COLORS, ALARM_RULES } from '../contents'
import ColorPicker from './ColorPicker.vue'

const DEFAULT_RULE = '='
const { t } = useI18n()
const { baseDeviceList, getInstruction } = useMapStore()
const { formState, mapFormRef } = useFormContext()

// 报警规则
const alarmRules = ALARM_RULES.map(v => ({ label: v, value: v }))
// 设备列表
const deviceList = computed(() =>
    baseDeviceList.value
        .map(v => ({ label: v.name, value: v.id, disabled: !v.canUse || false }))
        .sort((a, b) => (a.disabled === b.disabled ? 0 : a.disabled ? 1 : -1))
)
// 设备指令
const deviceStatus = computed(() => {
    return (i: number) => {
        const id = formState.panelDeviceList[i]?.id
        if (!id) return []
        // 获取到当前选择的设备
        const device = baseDeviceList.value.find(v => v.id === id)
        return (
            device?.states?.map(v => ({
                label: getInstruction(device.instruction, v.name), // 获取指令国际化
                value: v.name,
                template: v.template
            })) || []
        )
    }
})
// 当前设置的阈值是否是数字
const alarmNumberAttr = computed(() => {
    return (i: number) => {
        const device = formState.panelDeviceList[i] as PanelDeviceItem
        if (!device) return null
        const state = deviceStatus.value(i).find(v => v.value === device.state) // 指令对象
        if (!state) return null
        const template = state?.template || null // 指令携带的模板信息
        // 如果是数字类型，返回最大值和最小值
        if (['number', 'integer'].includes(template.type)) {
            return { minimum: template.minimum, maximum: template.maximum }
        }
        return null
    }
})
// 当前阈值枚举
const alarmThresholdsOptions = computed(() => {
    return (i: number, j: number) => {
        const device = formState.panelDeviceList[i] as PanelDeviceItem
        if (!device) return []
        const state = deviceStatus.value(i).find(v => v.value === device.state) // 指令对象
        // 如果没有选择状态，或者当前阈值是数字类型，返回空数组
        if (!state || alarmNumberAttr.value(i)) return []
        const template = state?.template || null // 指令携带的模板信息
        let enums: string[] = []
        // 如果是字符串类型，返回枚举值
        if (template?.type === 'string') {
            enums = template?.enum || []
        }
        // 如果是布尔类型，返回 true 和 false
        if (template?.type === 'boolean') {
            enums = ['true', 'false']
        }
        const cVal = device.alarmSettings?.[j]?.value
        return enums.map((v: string) => {
            return {
                label: v,
                value: v,
                // 如果当前阈值已存在，且不是当前选择的阈值，禁用
                disabled: device.alarmSettings?.some(vv => vv.value === v) && cVal !== v
            }
        })
    }
})
// 是否禁用阈值添加按钮
const alarmDisabledAdd = computed(() => {
    return (i: number, j: number) => {
        const device = formState.panelDeviceList[i] as PanelDeviceItem
        if (!device) return false
        // 拿到当前阈值的枚举列表
        const alarmThresholds = alarmThresholdsOptions.value(i, j)
        const numberAttr = alarmNumberAttr.value(i)
        // 判断是否是数字阈值，如果是，则需要判断是否达到边界
        if (numberAttr) {
            // const alarmSettings = device.alarmSettings || []
            // const item = alarmSettings[alarmSettings.length - 1]
            // const val = item?.value
            // // 如果达到边界，不再添加
            // if (
            //     (['<', '<='].includes(item.rule) && val <= numberAttr?.minimum) ||
            //     (['>', '>=', '='].includes(item.rule) && val >= numberAttr?.maximum)
            // ) {
            //     return true
            // }
            return false
        }
        // 这里需要额外注意一下，如果只有一个阈值或没有阈值，都要禁用，因为只有一个阈值的时候，其实就是它本身，所以是无法再添加阈值了的
        return (alarmThresholds?.filter(v => v.disabled === false)?.length || 0) <= 1
    }
})

// 添加设备
function addDevice() {
    formState.panelDeviceList.push({
        id: null,
        state: null,
        alarmSettings: []
    })
}
// 删除设备
function delDevice(index: number) {
    formState.panelDeviceList.splice(index, 1)
}
// 添加阈值
function addAlarmSetting(i: number) {
    const device = formState.panelDeviceList[i]
    if (!device) return
    const alarmSettings = device.alarmSettings // 当前设置的阈值
    const j = alarmSettings.length // 当前设置的阈值数量
    const newAlarmSetting: ArrayType<PanelDeviceItem['alarmSettings']> = {
        index: j,
        value: '',
        color: ALARM_COLORS[j] || ALARM_COLORS[ALARM_COLORS.length - 1],
        rule: DEFAULT_RULE
    }
    const numberAttr = alarmNumberAttr.value(i)
    // 如果是数字类型的阈值
    if (numberAttr) {
        // 如果是第一个阈值，取最小值 或 10
        if (j === 0) {
            newAlarmSetting.value = numberAttr?.minimum || 10
        } else {
            const max = numberAttr?.maximum || Infinity
            const min = numberAttr?.minimum || -Infinity
            const cVal = +alarmSettings[j - 1]?.value
            let value = cVal + 10
            if (value > max) {
                value = max
            } else if (value < min) {
                value = min
            }
            newAlarmSetting.value = value
        }
    } else {
        // 阈值枚举列表
        const alarmThresholds = alarmThresholdsOptions.value(i, j)
        // 如果是枚举类型，直接取第一个没有禁用的值
        newAlarmSetting.value = alarmThresholds?.find(v => !v.disabled)?.value || ''
    }
    alarmSettings.push(newAlarmSetting)
}
// 删除阈值
function delAlarmSetting(i: number, j: number) {
    const item = formState.panelDeviceList[i]
    if (!item) return
    item.alarmSettings.splice(j, 1)
    mapFormRef.value?.clearValidate([['panelDeviceList', i, 'alarmSettings', j, 'value']])
}
// 选择设备
function onSelectDevice(item: PanelDeviceItem) {
    item.state = null
    item.alarmSettings = []
}
// 选择设备指令
function onSelectDeviceStatus(item: PanelDeviceItem, index: number) {
    item.alarmSettings = []
    addAlarmSetting(index)
}
// 检查表单
function validForm(i: number, j: number) {
    nextTick(() => {
        mapFormRef.value?.validateFields([['panelDeviceList', i, 'alarmSettings', j, 'value']])
    })
}
</script>

<style lang="scss" scoped>
.panel-device-alarm {
    height: 100%;
    padding-bottom: 14px;
    display: flex;
    align-items: flex-start;
    gap: 12px;
    .device-alarm--content {
        height: 100%;
        overflow-y: hidden;
        overflow-x: auto;
        flex: 0 0 auto;
        max-width: calc(100% - 36px - 12px);
    }
    .device-alarm--btn {
        flex: none;
        display: flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;
        width: 36px;
        height: 100%;
        border-radius: 6px;
        border: 1px dashed #c8cad8;
        color: #4166ff;
        font-size: 14px;
        &:hover {
            border: 1px solid #4166ff;
        }
    }
    .panel-device--list {
        display: flex;
        height: 100%;
        gap: 12px;
        .device-item {
            width: 370px;
            height: 100%;
            background: #f6f6f6;
            border-radius: 6px;
            overflow: hidden;
            .device-item--content {
                overflow-x: hidden;
                overflow-y: auto;
                height: 100%;
                padding: 12px 12px 0;
            }
            .item-device {
                .ant-btn {
                    background: transparent;
                    padding: 0;
                    border: none;
                    font-size: 14px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 0 6px;
                    line-height: normal;
                }
            }
            .item-alarm-box {
                background: #ffffff;
                border-radius: 6px;
                border: 1px solid #e2e4f0;
                box-sizing: border-box;
                :deep(.ant-form-item-control-input) {
                    padding: 7px 10px;
                    box-sizing: border-box;
                }
                :deep(.alarm-rule) {
                    width: 32px !important;
                    text-align: center;
                    .ant-select-selector {
                        padding: 0;
                    }
                    .ant-select-selection-search {
                        left: 0;
                        right: 0;
                        .ant-select-selection-search-input {
                            text-align: center;
                        }
                    }
                }
                :deep(.alarm-color) {
                    .el-color-picker__trigger {
                        padding: 0;
                        border-radius: 6px;
                        overflow: hidden;
                        .el-color-picker__color {
                            border-radius: 6px;
                            border: 0;
                            .el-icon {
                                display: none;
                            }
                        }
                    }
                }
                .icon-btn {
                    margin-left: -8px;
                    width: 32px;
                    height: 32px;
                    background: transparent;
                    padding: 0;
                    border: none;
                    line-height: 1;
                    color: #4166ff;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    img {
                        display: block;
                        width: 14px;
                        height: 14px;
                    }
                    .anticon {
                        font-size: 16px;
                    }
                    &:disabled {
                        color: rgba(0, 0, 0, 0.25);
                    }
                    &:hover {
                        opacity: 0.8;
                    }
                }
            }
        }
    }
}
</style>

<style lang="scss">
.alarm-rule-popup {
    // padding: 0;
    .ant-select-item {
        padding-left: 0;
        padding-right: 0;
        text-align: center;
    }
}
</style>
