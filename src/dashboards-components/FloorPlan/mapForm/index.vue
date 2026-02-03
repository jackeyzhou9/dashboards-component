<template>
    <div class="map-form-wrap" :class="{ 'is-panel': !!panelId }">
        <div class="map-form-top">
            <div class="top-tabs" v-if="!!panelId">
                <el-tabs v-model="state.mode">
                    <template v-for="v in modeList" :key="v.value">
                        <el-tab-pane :label="v.label" :name="v.value">
                            <template #label>
                                <div class="flex-cs gap-[10px]">
                                    <i class="iconfont" :class="v.icon" />
                                    <span>{{ v.label }}</span>
                                </div>
                            </template>
                        </el-tab-pane>
                    </template>
                </el-tabs>
            </div>
            <div class="top-title" v-else>{{ t('editPoint', true) }}</div>
            <div class="top-btn-group">
                <a-button @click="onSave(true)">
                    <template #icon>
                        <img :src="iconSave" alt="" />
                    </template>
                </a-button>
                <a-button @click="onDelete">
                    <template #icon>
                        <img :src="iconDel" alt="" />
                    </template>
                </a-button>
            </div>
        </div>
        <div class="map-form-body">
            <div class="map-form-body--header" v-if="!panelId">
                <el-segmented v-model="state.mode" :options="modeList" :key="modeList.length" />
                <a-button
                    type="link"
                    v-show="state.mode === 'alarm'"
                    @click="addAlarmSetting"
                    :disabled="state.disabledAddAlarmSetting"
                >
                    <template #icon>
                        <PlusOutlined />
                    </template>
                    {{ t('addDeviceStatus', true) }}
                </a-button>
            </div>
            <a-form
                class="map-form-body--form"
                labelAlign="right"
                autocomplete="off"
                :model="formState"
                ref="mapFormRef"
                hideRequiredMark
                noStyle
            >
                <FormInfo
                    v-show="state.mode === 'info'"
                    @changeIcon="onSelectIcon"
                    @changeName="onChangeName"
                />
                <template v-if="formProps.panelId">
                    <!-- 面板配置 -->
                    <PanelConfig v-show="state.mode === 'panel'" :panelId="panelId" />
                    <!-- 设备报警配置 -->
                    <PanelDeviceAlarm v-show="state.mode === 'alarm'" />
                    <!-- 点击事件配置 -->
                    <!-- <PanelClickEventList
                        v-show="state.mode === 'clickEvent'"
                        :panelId="panelId"
                        v-model:list="formState.clickEventList"
                        ref="clickEventRef"
                    /> -->
                </template>
                <template v-else>
                    <!-- 中控面板 -->
                    <template v-if="formState.type === PointCategory.Dashboard">
                        <ControlPanel v-show="state.mode === 'controlPanel'" />
                    </template>
                    <!-- 网关配置 -->
                    <template v-if="formState.type === PointCategory.Gateway">
                        <GatewayPanel v-show="state.mode === 'gateway'" />
                    </template>
                    <!-- 设备报警配置 -->
                    <template v-else>
                        <DeviceAlarm
                            v-model:disabled-add-alarm-setting="state.disabledAddAlarmSetting"
                            :disabledDeviceList="formProps.disabledDeviceList"
                            ref="deviceAlarmRef"
                        />
                    </template>
                </template>
            </a-form>
        </div>
    </div>
</template>

<script setup lang="ts">
import { message } from 'ant-design-vue'
import { computed, nextTick, reactive, ref } from 'vue'
import iconSave from '@/assets/icon-save.svg'
import iconDel from '@/assets/icon-del.svg'
import { PropType } from 'vue'
import { useI18n } from '@/toolkit/translate'
import { PointItem, AlarmSetting, PanelDeviceItem } from '../types'
import { PlusOutlined } from '@ant-design/icons-vue'
import { DEFAULT_POINT_ICON_KEY } from '../contents'
import GatewayPanel from './GatewayPanel.vue'
import ControlPanel from './ControlPanel.vue'
import FormInfo from './Info.vue'
import PanelConfig from './PanelConfig.vue'
import PanelDeviceAlarm from './PanelDeviceAlarm.vue'
import DeviceAlarm from './DeviceAlarm.vue'
import { createFormContext } from './useFormContext'
// import { PanelClickEventList, PanelClickEventItemType } from '@/components/common/PanelEvent/index'
import { PointCategory } from '@package/definition'

const emit = defineEmits<{
    (e: 'save', value: PointItem, ...args: any[]): void
    (e: 'changeIcon', value: string): void
    (e: 'changeName', value: string): void
    (e: 'delete'): void
}>()
const props = defineProps({
    disabledDeviceList: {
        type: Array as PropType<string[]>,
        default: () => []
    },
    // 是否是中控面板内嵌的平面地图
    panelId: {
        type: String,
        default: ''
    },
    show: {
        type: Boolean,
        default: false
    }
})

const { t } = useI18n()
const mapFormRef = ref<any>()
const deviceAlarmRef = ref<any>()
// const clickEventRef = ref<any>()
const state = reactive({
    mode: 'info' as
        | 'info'
        | 'device'
        | 'alarm'
        | 'controlPanel'
        | 'gateway'
        | 'panel'
        | 'clickEvent', // 模式
    iconPopover: false, // 图标弹窗
    disabledAddAlarmSetting: false, // 图标弹窗
    activeKey: [] as string[] // 设备折叠面板
})
const formState = reactive({
    type: 0, // 点类型
    name: '', // 点名称
    icon: '', // 点图标
    device: '', // 点设备
    status: [] as string[], // 设备指令
    // clickEventList: [] as PanelClickEventItemType[], // 点击事件列表
    alarmSettings: [] as AlarmSetting[], // 报警设置
    parentId: [] as string[], // 区域结构
    dashboardId: null as string | null, // 仪表盘 ID
    gatewayId: null as string | null, // 网关 ID
    profileList: [] as string[], // 网关子设备
    platform: '', // 网关平台
    unSelectHidePanel: true, // 取消选择时隐藏面板
    showPanelList: [] as string[], // 显示的面板
    hidePanelList: [] as string[], // 隐藏的面板
    panelDeviceList: [] as PanelDeviceItem[] // 设备列表（这个是给面板平面地图用的）
})

const formProps = computed(() => ({
    panelId: props.panelId,
    disabledDeviceList: props.disabledDeviceList
}))
createFormContext({ formState, baseState: state, mapFormRef, formProps })

// 模式列表
const modeList = computed(() => {
    if (formProps.value.panelId) {
        return [
            {
                label: `${t('pointLocationInformation', true)}`,
                value: 'info',
                icon: 'icon-dianweixinxi'
            },
            { label: `${t('panelConfiguration', true)}`, value: 'panel', icon: 'icon-huaban' },
            // { label: `${t('clickEvent', true)}`, value: 'clickEvent', icon: 'icon-huaban' },
            { label: `${t('alarmSettings', true)}`, value: 'alarm', icon: 'icon-baojingshezhi' }
        ] as const
    }
    if (formState.type === PointCategory.Dashboard) {
        return [
            { label: `${t('pointInformation', true)}`, value: 'info', icon: null },
            { label: `${t('dashboardConfiguration', true)}`, value: 'controlPanel', icon: null }
        ] as const
    }
    if (formState.type === PointCategory.Gateway) {
        return [
            { label: `${t('pointInformation', true)}`, value: 'info', icon: null },
            { label: `${t('gatewayConfiguration', true)}`, value: 'gateway', icon: null }
        ] as const
    }
    return [
        { label: `${t('pointInformation', true)}`, value: 'info', icon: null },
        { label: `${t('deviceInformation', true)}`, value: 'device', icon: null },
        { label: `${t('alarmSettings', true)}`, value: 'alarm', icon: null }
    ] as const
})
// 选择图标
function onSelectIcon(v: string) {
    emit('changeIcon', v)
}
// 改变名称
function onChangeName() {
    emit('changeName', formState.name)
}
// 添加报警设置
function addAlarmSetting() {
    nextTick(() => {
        deviceAlarmRef.value?.addAlarmSetting()
    })
}
// 保存
async function onSave(...args: any[]) {
    if (props.show) {
        const isValid = await checkForm()
        if (!isValid) return false
    }
    emit('save', getFormData(), ...args)
    return true
}
// 删除
async function onDelete() {
    emit('delete')
}
// 设置数据
function setData(point: PointItem) {
    if (!point) return
    state.mode = 'info'
    formState.type = point.category || 0
    formState.name = point.name || ''
    formState.icon = point.icon || DEFAULT_POINT_ICON_KEY
    formState.showPanelList = point.panel?.showPanelList || []
    formState.hidePanelList = point.panel?.hidePanelList || []
    formState.panelDeviceList = point.panel?.deviceList || []
    formState.unSelectHidePanel = point.panel?.unSelectHidePanel ?? true
    const deviceList = point.devices || []
    formState.parentId = point.extension?.parentId || []
    formState.dashboardId = point.extension?.dashboardId || null
    formState.gatewayId = point.extension?.gatewayId || null
    formState.profileList = point.extension?.profileList || []
    formState.platform = point.extension?.platform || ''
    formState.device = deviceList[0]?.id || ''
    formState.status = (deviceList[0]?.extension?.states || []).map(v => v) // 这里拷贝一份，防止后续操作影响原数据
    const alarmSettings = deviceList[0]?.extension?.alarmSettings || []
    formState.alarmSettings = alarmSettings.map(v => {
        return {
            selectStatus: v.selectStatus,
            alarmSelectRule: v.alarmSelectRule,
            alertIndex: v.alertIndex,
            setThresholds: v.setThresholds.map(vv => ({ value: vv.value, color: vv.color }))
        }
    })
    mapFormRef.value?.clearValidate()
}
// 检测表单
async function checkForm() {
    // const clickEventValid = await clickEventRef.value?.validate()
    try {
        await mapFormRef.value?.validate()
        // if (!clickEventValid) {
        //     state.mode = 'clickEvent'
        //     return false
        // }
        return true
    } catch (error: any) {
        const errorField = error.errorFields?.[0]
        // 根据错误字段判断当前模式
        if (errorField.name.some(v => ['name', 'icon'].includes(v))) {
            state.mode = 'info'
        } else if (props.panelId) {
            if (errorField.name.some(v => ['showPanelList', 'hidePanelList'].includes(v))) {
                state.mode = 'panel'
            } else {
                state.mode = 'alarm'
            }
        } else if (errorField.name.some(v => ['device', 'status'].includes(v))) {
            state.mode = 'device'
        } else if (errorField.name.some(v => ['parentId', 'dashboardId'].includes(v))) {
            state.mode = 'controlPanel'
        } else if (errorField.name.some(v => ['gatewayId', 'profileList'].includes(v))) {
            state.mode = 'gateway'
            // } else if (!clickEventValid) {
            //     state.mode = 'clickEvent'
            //     return false
        } else {
            state.mode = 'alarm'
        }
        message.error(t('pleaseCompleteTheInformation', true))
    }
    return false
}
// 获取表单数据
function getFormData() {
    const result = {} as PointItem
    result.category = formState.type
    result.name = formState.name
    result.icon = formState.icon
    // 中控面板
    if (formState.type === PointCategory.Dashboard) {
        result.extension = {
            parentId: formState.parentId || [],
            dashboardId: formState.dashboardId || ''
        }
    }
    // 网关配置
    else if (formState.type === PointCategory.Gateway) {
        result.extension = {
            gatewayId: formState.gatewayId || '',
            platform: formState.platform || '',
            profileList: formState.profileList || []
        }
    }
    // 面板配置
    else if (props.panelId) {
        result.panel = {
            deviceList: formState.panelDeviceList || [],
            showPanelList: formState.showPanelList || [],
            hidePanelList: formState.hidePanelList || [],
            unSelectHidePanel: formState.unSelectHidePanel ?? true
        }
    }
    // 常规设备
    else {
        result.devices = formState.device
            ? [
                  {
                      id: formState.device,
                      extension: {
                          states: formState.status.map(v => v), // 这里拷贝一份，防止后续操作影响原数据
                          alarmSettings: formState.alarmSettings.map(v => ({
                              // 修复 alarmSelectRule 为 undefined 时，对比时出现数据变更提示的问题
                              ...(v.alarmSelectRule && { alarmSelectRule: v.alarmSelectRule }),
                              selectStatus: v.selectStatus,
                              alertIndex: v.alertIndex,
                              setThresholds: v.setThresholds.map(vv => ({
                                  value: vv.value,
                                  color: vv.color
                              }))
                          }))
                      }
                  }
              ]
            : []
    }
    return result
}

defineExpose({ checkForm, setData, getFormData, onSave })
</script>

<style lang="scss" scoped>
.map-form-wrap {
    height: 100%;
    display: flex;
    flex-direction: column;
    &.is-panel {
        .map-form-top {
            &::before {
                display: none;
            }
        }
        .map-form-body {
            padding: 4px 0 0;
        }
    }
    .map-form-top {
        height: 38px;
        background: #f6f6f6;
        font-weight: 400;
        font-size: 14px;
        color: #1b1d1f;
        padding: 0 30px;
        position: relative;
        display: flex;
        align-items: center;
        &::before {
            content: '';
            position: absolute;
            left: 30px;
            width: 2px;
            height: 14px;
            background: #4166ff;
            top: 50%;
            margin-top: -7px;
        }
        .top-title {
            flex: 1;
            padding-left: 10px;
        }
        .top-tabs {
            flex: 1;
            :deep(.el-tabs) {
                .el-tabs__content {
                    display: none;
                }
                .el-tabs__header {
                    padding: 0;
                    margin: 0;
                    background: transparent;
                    .el-tabs__nav-wrap {
                        margin: 0;
                    }
                    .el-tabs__nav-scroll {
                        background: transparent;
                    }
                }
                .el-tabs__active-bar {
                    height: 2px;
                    background: #4166ff;
                }
                .el-tabs__item {
                    font-weight: 400;
                    font-size: 14px;
                    color: #1b1d1f;
                    line-height: 20px;
                    height: 38px;
                    padding: 0 20px;
                    &:nth-child(2) {
                        padding-left: 0;
                    }
                    &.is-active {
                        font-weight: 500;
                    }
                }
            }
        }
        .top-btn-group {
            display: flex;
            align-items: center;
            margin-left: 10px;
            .ant-btn {
                margin-left: 10px;
                background: transparent;
                padding: 0;
                border: none;
                font-size: 14px;
                & + .ant-btn {
                    margin-left: 6px;
                }
            }
        }
    }
    .map-form-body {
        flex: 1;
        height: 0;
        display: flex;
        flex-direction: column;
        padding: 14px 30px 0;
        box-sizing: border-box;
    }
    .map-form-body--header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        :deep(.el-segmented) {
            width: 392px;
            height: 34px;
            padding: 1px;
            border-radius: 6px;
            border: 1px solid #e2e4f0;
            box-sizing: border-box;
            background-color: #fff;
            .el-segmented__item-selected {
                background: #4166ff;
                border-radius: 6px;
            }
            .el-segmented__item {
                width: 128px;
                height: 30px;
                border-radius: 6px;
                font-weight: 400;
                font-size: 14px;
                color: #868b91;
                &.is-selected {
                    color: #fff;
                    font-weight: 500;
                }
            }
        }
        .ant-btn {
            font-weight: 500;
            font-size: 12px;
            color: #4166ff;
            &:disabled {
                color: rgba(0, 0, 0, 0.25);
            }
        }
    }
    .map-form-body--form {
        flex: 1;
        height: 0;
        margin-top: 16px;
        overflow-y: auto;
        :deep(.ant-form-item) {
            margin-bottom: 16px;
            color: #1b1d1f;
            --border-color: #e2e4f0;
            --border-hover-color: #4166ff;
            &.ant-form-item-has-error {
                --border-color: #ff4d4f;
                --border-hover-color: #ff4d4f;
            }
            .ant-form-item-label {
                padding-right: 16px;
                overflow: visible;
                label {
                    justify-content: flex-end;
                    width: 80px;
                    font-weight: 400;
                    font-size: 12px;
                    color: #1b1d1f;
                }
            }
            .ant-form-item-control-input-content {
                display: flex;
                align-items: center;
            }
            .ant-radio-group {
                .ant-radio-wrapper {
                    margin-right: 66px;
                }
            }
            .ant-input-affix-wrapper {
                width: 210px;
                border-radius: 6px;
                border: 1px solid var(--border-color);
                font-weight: 400;
                font-size: 12px;
                &.ant-input-affix-wrapper-focused,
                &:hover {
                    border-color: var(--border-hover-color);
                }
            }
            .ant-input-number {
                width: 210px;
                border-radius: 6px;
                border: 1px solid var(--border-color);
                font-weight: 400;
                font-size: 12px;
                &.ant-input-number-focused,
                &:hover {
                    border-color: var(--border-hover-color);
                }
            }
            .ant-select {
                width: 210px;
                .ant-select-selector {
                    border: 1px solid var(--border-color);
                }
                &.ant-select-focused,
                &:hover {
                    .ant-select-selector {
                        border-color: var(--border-hover-color);
                    }
                }
                &.ant-select-disabled {
                    .ant-select-selector {
                        border-color: var(--border-color) !important;
                    }
                }
                .ant-select-arrow {
                    width: 23px;
                    height: 23px;
                    background: #f6f6f6;
                    border-radius: 5px;
                }
            }
        }
    }
}
</style>
