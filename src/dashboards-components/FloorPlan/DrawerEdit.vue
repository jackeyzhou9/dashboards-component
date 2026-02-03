<template>
    <a-drawer
        placement="right"
        closable
        :mask="false"
        :open="state.openDrawer"
        :get-container="false"
        :style="{ position: 'absolute' }"
        @close="close"
        rootClassName="map-edit-drawer"
        width="330px"
    >
        <template #title>
            <div class="title-text">
                <img src="./icons/pointlist.svg" alt="" />
                {{ t('pointList', true) }}
            </div>
        </template>
        <div class="drawer-content">
            <a-input
                v-model:value="state.keyword"
                :placeholder="`${t('enterKeywordSearch', true)}`"
                enter-button
                @search="onSearch"
            >
                <template #prefix>
                    <SearchOutlined />
                </template>
            </a-input>
            <div class="drawer-content--body">
                <a-collapse
                    v-model:activeKey="state.activeKey"
                    accordion
                    @change="onChange"
                    expandIconPosition="end"
                    :class="{ 'is-panel': panelId }"
                >
                    <template v-if="panelId">
                        <a-collapse-panel
                            v-for="(v, i) in filterPanelPointList"
                            :key="v.id"
                            :header="`${i + 1}.${v.name}`"
                            :class="{ active: pointId === v.id }"
                            v-bind="
                                v.category === PointCategory.Form ? { collapsible: 'disabled' } : {}
                            "
                        >
                            <a-list item-layout="horizontal" :data-source="v.status">
                                <template #renderItem="{ item }">
                                    <a-list-item>
                                        <a-list-item-meta>
                                            <template #title>
                                                {{ item.label }}
                                            </template>
                                            <template #avatar>
                                                <img :src="item.icon" alt="" />
                                            </template>
                                        </a-list-item-meta>
                                        <div :style="{ color: item.color || '#000' }">
                                            {{ item.value }}
                                        </div>
                                    </a-list-item>
                                </template>
                            </a-list>
                        </a-collapse-panel>
                    </template>
                    <template v-else>
                        <a-collapse-panel
                            v-for="(v, i) in filterPointList"
                            :key="v.id"
                            :header="`${i + 1}.${v.name}`"
                            :class="{ active: pointId === v.id }"
                            v-bind="
                                v.category === PointCategory.Form ? { collapsible: 'disabled' } : {}
                            "
                        >
                            <a-list item-layout="horizontal" :data-source="v.status">
                                <template #renderItem="{ item }">
                                    <a-list-item>
                                        <a-list-item-meta>
                                            <template #title>
                                                {{ item.label }}
                                            </template>
                                            <template #avatar>
                                                <img :src="item.icon" alt="" />
                                            </template>
                                        </a-list-item-meta>
                                        <div :style="{ color: item.color || '#000' }">
                                            {{ item.value }}
                                        </div>
                                    </a-list-item>
                                </template>
                            </a-list>
                        </a-collapse-panel>
                    </template>
                </a-collapse>
            </div>
        </div>
    </a-drawer>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue'
import { AlarmSetting, PointItem } from './types'
import { useMapStore } from '@/toolkit/useMapStore'
import { getAlarmSettingColor } from './utils'
import { PropType } from 'vue'
import { watch } from 'vue'
import { useI18n } from '@/toolkit/translate'
import { SearchOutlined } from '@ant-design/icons-vue'
import { PointCategory } from '@package/definition'

const emit = defineEmits<{
    (e: 'change', value: string): void
}>()
const props = defineProps({
    pointList: {
        type: Array as PropType<PointItem[]>,
        default: () => []
    },
    pointId: {
        type: String,
        default: ''
    },
    panelId: {
        type: String,
        default: ''
    }
})

const { t } = useI18n()
const { baseDeviceList, getInstruction, getIcon } = useMapStore()
const state = reactive({
    openDrawer: false,
    keyword: '',
    activeKey: ''
})

// 处理点列表
const filterPointList = computed(() => {
    const list: any[] = []
    for (let i = 0; i < props.pointList?.length; i++) {
        const point = props.pointList[i]
        if (!point) continue
        // 搜索过滤掉非关键字点
        if (state.keyword && !point.name.includes(state.keyword)) continue
        const deviceList = point.devices || []
        // 拿到设备信息
        const device = baseDeviceList.value.find(item => item.id === deviceList[0]?.id)
        const status: any[] = []
        if (device) {
            const alarmSettings = deviceList[0]?.extension?.alarmSettings || []
            const deviceStates = device.states || []
            if (deviceStates.length === 0) {
                const deviceStatus = device?.status || {}
                Object.keys(deviceStatus).forEach(key => {
                    status.push({
                        label: key,
                        icon: getIcon(device.instruction, key),
                        value: deviceStatus[key],
                        color: ''
                    })
                })
            } else {
                const states = deviceList[0]?.extension?.states || []
                // 遍历设备状态,拿到对应的状态值
                for (let j = 0; j < states.length; j++) {
                    const name = states[j]
                    // 拿到报警规则
                    const alarmSetting = alarmSettings.find(
                        v => v.selectStatus === name
                    ) as AlarmSetting
                    const template = device.states.find(v => v.name === name)?.template || null
                    // 获取设备指令值
                    let value = device.status?.[name] ?? '-'
                    if (value !== '-' && template?.unit) {
                        value = `${value} ${template.unit}`
                    }
                    status.push({
                        label: getInstruction(device.instruction, name), // 获取指令国际化
                        icon: getIcon(device.instruction, name), // 获取点图标
                        value,
                        // 拿到预警颜色
                        color: getAlarmSettingColor(
                            alarmSetting,
                            template?.type,
                            device.status?.[name]
                        )
                    })
                }
            }
        }
        list.push({
            id: point.uuid,
            name: point.name,
            status,
            category: point.category
        })
    }
    return list
})
// 处理点列表
const filterPanelPointList = computed(() => {
    const list: any[] = []
    for (let i = 0; i < props.pointList?.length; i++) {
        const point = props.pointList[i]
        if (!point) continue
        // 搜索过滤掉非关键字点
        if (state.keyword && !point.name.includes(state.keyword)) continue
        list.push({
            id: point.uuid,
            name: point.name,
            category: point.category
        })
    }
    return list
})

watch(
    () => props.pointId,
    val => {
        // activeKey.value = val
        state.activeKey = val
    },
    { immediate: true }
)

// 切换
function onChange(key: string) {
    emit('change', key)
}
// 搜索
function onSearch() {}
// 打开抽屉
function open() {
    state.openDrawer = true
}
// 关闭抽屉
function close() {
    state.openDrawer = false
}

defineExpose({ open, close })
</script>

<style lang="scss">
.map-edit-drawer {
    .ant-drawer-content-wrapper {
        box-shadow: 0px 5px 7px 0px rgba(180, 180, 180, 0.5);
    }
    .ant-drawer-body {
        padding: 0;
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
        }
    }
    .drawer-content {
        height: 100%;
        display: flex;
        padding: 0 18px;
        flex-direction: column;
        .ant-input-affix-wrapper {
            border-radius: 6px;
            border: 1px solid #e2e4f0;
            font-weight: 400;
            font-size: 12px;
            .ant-input-prefix {
                font-size: 14px;
                color: #c8cad8;
                margin-right: 7px;
            }
            &.ant-input-affix-wrapper-focused {
                border-color: #4166ff;
            }
        }
        .drawer-content--body {
            flex: 1;
            overflow-y: auto;
            height: 0;
            margin-top: 12px;
            .ant-collapse {
                flex: 1;
                overflow-y: auto;
                border-radius: 0;
                border: none;
                background: #fff;
                .ant-collapse-item {
                    border: 0;
                    & + .ant-collapse-item {
                        margin-top: 4px;
                    }
                    &.active {
                        .ant-collapse-header {
                            background: #f6f8ff;
                        }
                    }
                    &.ant-collapse-item-disabled {
                        opacity: 0.6;
                    }
                    .ant-collapse-header {
                        height: 32px;
                        border-radius: 6px;
                        background: #fff;
                        padding: 0 12px;
                        align-items: center;
                        .ant-collapse-header-text {
                            font-weight: 400;
                            font-size: 12px;
                            color: #1b1d1f;
                        }
                        .ant-collapse-expand-icon {
                            margin-left: 10px;
                        }
                    }
                    .ant-collapse-content {
                        border: 0;
                        .ant-collapse-content-box {
                            padding: 4px 14px;
                        }
                    }
                }
                &.is-panel {
                    .ant-collapse-item {
                        .ant-collapse-header {
                            .ant-collapse-expand-icon {
                                display: none;
                            }
                        }
                        .ant-collapse-content {
                            display: none;
                        }
                    }
                }
            }
            .ant-list {
                .ant-list-item {
                    padding: 4px 0;
                    font-weight: 400;
                    font-size: 12px;
                    color: #1b1d1f;
                    border: 0;
                    .ant-list-item-meta {
                        .ant-list-item-meta-avatar {
                            margin-right: 8px;
                            img {
                                width: 18px;
                                height: 18px;
                            }
                        }
                        .ant-list-item-meta-title {
                            font-weight: 400;
                            font-size: 12px;
                            color: #1b1d1f;
                            margin: 0;
                        }
                    }
                }
                .ant-empty {
                    margin: 10px 0;
                }
            }
        }
    }
}
</style>
