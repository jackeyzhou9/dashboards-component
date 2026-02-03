<template>
    <a-drawer
        placement="right"
        :closable="false"
        :mask="false"
        :open="state.openDrawer"
        :get-container="false"
        :style="{ position: 'absolute' }"
        rootClassName="map-view-drawer"
        width="330px"
    >
        <template #title>
            <div
                class="title-text"
                v-if="state.category === PointCategory.Gateway && state.mode === 'edit'"
            >
                <div class="back-icon" @click="closeDeviceControl">
                    <img src="./icons/backIcon.svg" alt="" />
                </div>
                {{ state.gatewayInfo?.name }}
            </div>
            <div class="title-text" v-else>
                <img src="./icons/pointlist.svg" alt="" />
                {{ state.pointDetail?.name }}
            </div>
        </template>
        <div class="drawer-content is-gateway" v-if="state.category === PointCategory.Gateway">
            <div class="drawer-content--body">
                <div v-if="state.mode === 'view'" class="gateway-list">
                    <template v-for="v in state.gatewayList" :key="v.id">
                        <div class="gateway--item">
                            <div class="gateway--item__content">
                                <div class="gateway--item__content-label">{{ v.name }}</div>
                                <div class="gateway--item__content-value" v-if="v.description">
                                    {{ v.description }}
                                </div>
                            </div>
                            <div
                                class="gateway--item__icon"
                                @click="openDeviceControl(v)"
                                v-if="v.controls?.length > 0"
                            >
                                <img src="./icons/deviceControl.svg" alt="" />
                            </div>
                        </div>
                    </template>
                </div>
                <div
                    class="ctr-iframe"
                    v-else-if="state.mode === 'edit' && iframeSrc"
                    :key="iframeSrc"
                >
                    <iframe :src="iframeSrc"></iframe>
                </div>
            </div>
        </div>
        <div class="drawer-content" v-else>
            <div class="drawer-content--segmented">
                <el-segmented
                    v-model="state.mode"
                    :options="modeList"
                    @change="onModeChange"
                    :key="modeList.length"
                />
            </div>
            <div class="drawer-content--body">
                <div v-if="state.mode === 'view'" class="device-box">
                    <div class="device-status">
                        <template v-for="v in deviceStatusList" :key="v.label">
                            <div class="device-status--item">
                                <div class="status--item__icon">
                                    <img :src="v.icon" alt="" />
                                </div>
                                <div class="status--item__content">
                                    <div class="status--item__content-label">{{ v.label }}</div>
                                    <div
                                        class="status--item__content-value"
                                        :style="{ color: v.color || '#000' }"
                                    >
                                        {{ v.value }}
                                    </div>
                                </div>
                            </div>
                        </template>
                    </div>
                    <div class="device-alarm" v-if="deviceStatusFilter?.length">
                        <template v-for="(v, i) in deviceStatusFilter" :key="`${v.label}_${i}`">
                            <div class="device-alarm--list">
                                <div class="warn-icon" v-if="showWarnIcon">
                                    <img src="./icons/warn.svg" alt="" v-if="v.color" />
                                </div>
                                <div class="device-alarm--item">
                                    <div class="alarm--item__title">
                                        <template v-if="locale === 'zh-cn'">
                                            <!-- {{ i + 1 }}. 当前的 {{ v.label }} 高于正常值 -->
                                            <!-- {{ i + 1 }}. 当状态满足以下条件时 -->
                                            {{ i + 1 }}. "{{ v.label }}" 的当前值触发了以下条件：
                                        </template>
                                        <template v-else-if="locale === 'zh-tw'">
                                            <!-- {{ i + 1 }}. 目前的 {{ v.label }} 高於正常值 -->
                                            <!-- {{ i + 1 }}. 當狀態滿足以下條件時 -->
                                            {{ i + 1 }}. "{{ v.label }}" 的當前值觸發了以下條件：
                                        </template>
                                        <template v-else>
                                            <!-- {{ i + 1 }}. The current {{ v.label }} is above normal -->
                                            <!-- {{ i + 1 }}. When the state satisfies the following conditions -->
                                            {{ i + 1 }}. The current value of "{{ v.label }}"
                                            triggered the following condition:
                                        </template>
                                    </div>
                                    <div class="alarm--item__content">
                                        <div
                                            class="alarm--item__list"
                                            :class="{ 'alarm--item__list-unit': v.isNumber }"
                                            v-for="(vv, i) in v?.setThresholds"
                                            :key="`${vv.value}-${i}`"
                                        >
                                            <div
                                                class="alarm--item__list-color"
                                                :style="{ backgroundColor: vv.color }"
                                            ></div>
                                            <div class="alarm--item__list-unit" v-if="v.isNumber">
                                                {{ v.rule }}
                                            </div>
                                            <div class="alarm--item__list-text">
                                                {{ vv.value }}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </template>
                    </div>
                </div>
                <div class="ctr-iframe" v-else-if="state.mode === 'edit' && iframeSrc">
                    <iframe :src="iframeSrc"></iframe>
                </div>
            </div>
        </div>
        <template
            #footer
            v-if="
                state.category !== PointCategory.Gateway ||
                (state.category === PointCategory.Gateway && state.mode === 'view')
            "
        >
            <div class="drawer-footer">
                <a-button @click="close">{{ t('cancel', true) }}</a-button>
                <a-button type="primary" @click="onEdit">{{ t('edit', true) }}</a-button>
            </div>
        </template>
    </a-drawer>
</template>

<script setup lang="ts">
import { reactive, computed, toRef } from 'vue'
import { PointItem, AlarmSetting } from './types'
import { useMapStore } from '@/toolkit/useMapStore'
import { getAlarmSettingColor, getColor } from './utils'
import { useI18n } from '@/toolkit/translate'
import { useRoute, useRouter } from 'vue-router'
import { PointCategory } from '@package/definition'
import { apiInstance } from '@/service/initApi'

const token = import.meta.env.SAAS_DEVICE_TOKEN
const cbosv3url = import.meta.env.SAAS_CBOSV3_URL

const emit = defineEmits<{
    (e: 'close'): void
}>()
const props = defineProps({
    dashboardId: {
        type: [String, Number],
        required: true
    },
    mapId: {
        type: [String, Number],
        required: true
    }
})

const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()
const { baseDeviceList, getInstruction, getIcon } = useMapStore(toRef(props.dashboardId))

const state = reactive({
    openDrawer: false,
    category: PointCategory.Device as PointCategory,
    pointDetail: null as PointItem | null,
    mode: 'view' as 'view' | 'edit',
    gatewayInfo: null as any,
    gatewayList: [] as any[]
})

const currentDevice = computed(() => {
    const deviceId = state.pointDetail?.devices[0]?.id
    return baseDeviceList.value?.find(v => v.id === deviceId)
})
const iframeSrc = computed(() => {
    if (
        (state.category === PointCategory.Device && !currentDevice.value?.id) ||
        (state.category === PointCategory.Gateway && !state.gatewayInfo)
    ) {
        return ''
    }
    const organizeId = localStorage.getItem('organizeId')
    if (state.category === PointCategory.Gateway) {
        return `${cbosv3url}/ctrl.html?h=${cbosv3url}&d=${state.gatewayInfo?.id}&t=${token}&o=${organizeId || ''}`
    }
    return `${cbosv3url}/ctrl.html?h=${cbosv3url}&d=${currentDevice.value?.id}&t=${token}&o=${organizeId || ''}`
})
const modeList = computed(() => {
    return [
        { label: `${t('viewDevice', true)}`, value: 'view' },
        {
            label: `${t('controllingDevice', true)}`,
            value: 'edit',
            disabled: iframeSrc.value && !currentDevice.value?.controls?.length
        }
    ].filter(v => !v.disabled)
})
const deviceStatus = computed(() => {
    const deviceList = state.pointDetail?.devices || []
    if (!currentDevice.value || !deviceList.length) return []
    const alarmSettings = deviceList[0]?.extension?.alarmSettings || []
    const status: any[] = []
    const currentDeviceStates = currentDevice.value?.states || []
    if (!currentDeviceStates.length) {
        // 没有设备状态,直接显示设备指令
        const currentDeviceStatus = currentDevice.value?.status || {}
        Object.keys(currentDeviceStates).forEach(key => {
            const rawValue = currentDeviceStatus[key]
            status.push({
                label: getInstruction(currentDevice.value?.instruction, key),
                icon: getIcon(currentDevice.value?.instruction, key),
                value: rawValue ?? '-',
                rawValue,
                color: '',
                setThresholds: [],
                rule: '=',
                isNumber: false
            })
        })
    } else {
        const states = deviceList[0]?.extension?.states || []
        // 遍历设备状态,拿到对应的状态值
        for (let i = 0; i < states.length; i++) {
            const name = states[i]
            const template =
                currentDevice.value?.states?.find(v => v.name === name)?.template || null
            if (!template) continue
            const isSetting = alarmSettings.some(v => v.selectStatus === name)
            // 没有设置警告规则，直接显示设备指令
            if (!isSetting) {
                const rawValue = currentDevice.value?.status?.[name]
                let value = rawValue ?? '-'
                if (value !== '-' && template?.unit) {
                    value = `${value} ${template.unit}`
                }
                status.push({
                    label: getInstruction(currentDevice.value?.instruction, name), // 获取指令国际化
                    icon: getIcon(currentDevice.value?.instruction, name), // 获取点图标
                    value,
                    rawValue,
                    color: '',
                    setThresholds: [],
                    rule: '=',
                    isNumber: ['number', 'integer'].includes(template?.type)
                })
                continue
            }
            // 否则，显示警告规则
            const maxLen = Math.max(alarmSettings.length, 1)
            for (let j = 0; j < maxLen; j++) {
                // 拿到报警规则
                const alarmSetting =
                    alarmSettings?.[j]?.selectStatus === name
                        ? (alarmSettings[j] as AlarmSetting)
                        : null
                if (!alarmSetting) continue
                // 获取设备指令值
                const rawValue = currentDevice.value?.status?.[name]
                let value = rawValue ?? '-'
                if (value !== '-' && template?.unit) {
                    value = `${value} ${template.unit}`
                }
                status.push({
                    label: getInstruction(currentDevice.value?.instruction, name), // 获取指令国际化
                    icon: getIcon(currentDevice.value?.instruction, name), // 获取点图标
                    value,
                    rawValue,
                    // 拿到预警颜色
                    color: getAlarmSettingColor(
                        alarmSetting,
                        template?.type,
                        currentDevice.value?.status?.[name]
                    ),
                    setThresholds: alarmSetting?.setThresholds || [],
                    rule: alarmSetting?.alarmSelectRule || '=',
                    isNumber: ['number', 'integer'].includes(template?.type)
                })
            }
        }
    }
    return status
})
const deviceStatusFilter = computed(() =>
    deviceStatus.value.filter(v => !!v?.setThresholds?.length)
)
const deviceStatusList = computed(() => {
    // 去重
    const result: any[] = []
    for (let i = 0; i < deviceStatus.value.length; i++) {
        const item = deviceStatus.value[i]
        const index = result.findIndex(v => v.label === item.label)
        item.setThresholds = item.setThresholds.map((v: any) => {
            v.rule = item.rule
            return v
        })
        if (index === -1) {
            // 这里相当于做一层深拷贝，不要让 setThresholds 引用到同一个地址
            result.push({
                ...item,
                setThresholds: [...item.setThresholds]
            })
        } else {
            result[index].setThresholds.push(...item.setThresholds)
        }
    }
    return result.map(v => {
        v.color = getColor(v, v.rawValue)
        return v
    })
})
const showWarnIcon = computed(() => deviceStatus.value.some(v => v.color))

// 切换模式
function onModeChange(value: 'view' | 'edit') {
    state.mode = value
}
// 编辑
function onEdit() {
    let historyQuery = ''
    try {
        historyQuery = JSON.stringify(route.query)
    } catch (error) {
        console.error(error)
    }
    router.push({
        name: 'FloorPlanDashboardEdit',
        params: {
            id: props.dashboardId
        },
        query: {
            historyQuery,
            mapId: props.mapId,
            dashboardId: props.dashboardId,
            pointUUID: state.pointDetail?.uuid
        }
    })
    // close()
}
// 打开设备控制
function openDeviceControl(v: any) {
    state.mode = 'edit'
    state.gatewayInfo = v
}
// 关闭设备控制
function closeDeviceControl() {
    state.mode = 'view'
    state.gatewayInfo = null
}
// 打开抽屉
function open(pointDetail: PointItem) {
    if (!pointDetail) {
        throw new Error('pointDetail is required!')
    }
    state.pointDetail = pointDetail
    state.openDrawer = true
    state.category = pointDetail.category ?? PointCategory.Device
    state.mode = 'view'
    if (pointDetail.category === PointCategory.Gateway) {
        getPointGatewayDeviceList()
    }
}
// 关闭抽屉
function close() {
    state.openDrawer = false
    state.pointDetail = null
    emit('close')
}
// 获取室内地图设备信息
async function getPointGatewayDeviceList() {
    state.gatewayList = []
    if (!state.pointDetail?.id) return
    const { data: res } = await apiInstance.bp.listPointGatewayDevice(
        state.pointDetail?.id as number
    )
    state.gatewayList = res.list || []
}

defineExpose({ open, close })
</script>

<style lang="scss">
.map-view-drawer {
    bottom: -24px;
    .ant-drawer-body {
        padding: 0;
    }
    .ant-drawer-content-wrapper {
        box-shadow: 0px 5px 7px 0px rgba(180, 180, 180, 0.5);
    }
    .ant-drawer-wrapper-body {
        .ant-drawer-header {
            position: relative;
            padding: 18px 18px 12px;
            border: 0;
        }
        .ant-drawer-close {
            position: absolute;
            right: 10px;
            top: 50%;
            margin: -20px 0 0;
            padding: 10px;
            font-size: 14px;
            width: 40px;
            height: 40px;
            box-sizing: border-box;
        }
        .title-text {
            font-weight: 500;
            font-size: 14px;
            color: #1b1d1f;
            line-height: 20px;
            display: flex;
            align-items: center;
            img {
                width: 14px;
                height: 14px;
                margin-right: 6px;
            }
            .back-icon {
                width: 30px;
                height: 30px;
                background: #f6f6f6;
                border-radius: 6px;
                padding: 8px;
                box-sizing: border-box;
                margin-right: 10px;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                img {
                    max-width: 100%;
                    max-height: 100%;
                    margin: 0;
                }
            }
        }
    }
    .drawer-content {
        height: 100%;
        display: flex;
        flex-direction: column;
        padding: 0;
        .drawer-content--segmented {
            padding: 0 18px;
        }
        .el-segmented {
            width: 100%;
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
        .drawer-content--body {
            flex: 1;
            overflow-y: auto;
            height: 0;
            margin-top: 16px;
        }
        .ctr-iframe {
            width: 100%;
            height: 100%;
            margin: auto;
            iframe {
                width: 100%;
                height: 100%;
                border: none;
            }
        }
        .device-box {
            .device-status {
                display: flex;
                flex-wrap: wrap;
                gap: 12px;
                padding: 0 18px;
                .device-status--item {
                    flex: 1;
                    min-width: 130px;
                    height: 81px;
                    background: #fafbfe;
                    border-radius: 6px;
                    padding: 10px 12px;
                    .status--item__icon {
                        width: 22px;
                        height: 22px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        img {
                            max-width: 100%;
                            max-height: 100%;
                        }
                    }
                    .status--item__content {
                        margin-top: 3px;
                        overflow: hidden;
                        text-overflow: ellipsis;
                        white-space: nowrap;
                        font-weight: 400;
                        font-size: 12px;
                        .status--item__content-label {
                            color: #868b91;
                        }
                        .status--item__content-value {
                            margin-top: 3px;
                            color: #1b1d1f;
                        }
                    }
                }
            }
            .device-alarm {
                border-top: 1px solid #e2e4f0;
                margin-top: 20px;
                padding: 20px 18px;
                position: relative;
                .warn-icon {
                    width: 18px;
                    height: 18px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-top: 7px;
                    margin-right: 8px;
                    img {
                        max-width: 100%;
                        max-height: 100%;
                    }
                }
                .device-alarm--list {
                    display: flex;
                    & + .device-alarm--list {
                        margin-top: 10px;
                    }
                }
                .device-alarm--item {
                    flex: 1;
                    .alarm--item__title {
                        background: #f6f6f6;
                        border-radius: 6px;
                        font-weight: 400;
                        font-size: 12px;
                        color: #1b1d1f;
                        line-height: 18px;
                        padding: 7px 12px;
                    }
                    .alarm--item__content {
                        display: flex;
                        flex-wrap: wrap;
                        margin-left: -40px;
                        .alarm--item__list {
                            margin-top: 10px;
                            margin-left: 40px;
                            display: flex;
                            align-items: center;
                            &.alarm--item__list-unit {
                                .alarm--item__list-color {
                                    margin-right: 5px;
                                }
                            }
                            .alarm--item__list-color {
                                width: 12px;
                                height: 12px;
                                margin-right: 12px;
                                border-radius: 50%;
                            }
                            .alarm--item__list-unit {
                                font-weight: 400;
                                font-size: 12px;
                                color: #1b1d1f;
                                line-height: 18px;
                                margin-right: 5px;
                            }
                            .alarm--item__list-text {
                                font-weight: 400;
                                font-size: 12px;
                                color: #1b1d1f;
                                line-height: 18px;
                            }
                        }
                    }
                }
            }
        }
        &.is-gateway {
            border-top: 1px solid #e2e4f0;
        }
        .gateway-list {
            overflow: hidden;
            padding: 0 18px;
            .gateway--item {
                display: flex;
                align-items: center;
                overflow: hidden;
                padding: 15px 0;
                & + .gateway--item {
                    border-top: 1px solid #e2e4f0;
                }
                .gateway--item__content {
                    flex: 1;
                    overflow: hidden;
                    font-weight: 400;
                    line-height: 18px;
                    font-size: 12px;
                    .gateway--item__content-label {
                        color: #4166ff;
                    }
                    .gateway--item__content-value {
                        color: #1b1d1f;
                        margin-top: 2px;
                    }
                }
                .gateway--item__icon {
                    width: 30px;
                    height: 30px;
                    background: #e7ecff;
                    border-radius: 6px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 8px;
                    box-sizing: border-box;
                    flex: none;
                    margin-left: 10px;
                    cursor: pointer;
                    img {
                        max-width: 100%;
                        max-height: 100%;
                    }
                }
            }
        }
    }
    .ant-drawer-footer {
        padding: 20px 30px;
        border: 0;
    }
    .drawer-footer {
        display: flex;
        justify-content: flex-end;
        .ant-btn {
            width: 88px;
            height: 40px;
            border-radius: 8px;
            border: 1px solid #4166ff;
            font-weight: 500;
            font-size: 14px;
            margin: 0;
            &.ant-btn-default {
                color: #4166ff;
                background: transparent;
            }
            &.ant-btn-primary {
                background-color: #4166ff;
                color: #ffffff;
            }
            & + .ant-btn {
                margin-left: 20px;
            }
        }
    }
}
</style>
