<template>
    <div class="panel-event--item">
        <div class="flex-cs justify-between gap-[20px]">
            <div class="item-title">{{ t('event', true) }} {{ eventIndex }}</div>
            <a-button class="del-btn" @click="onDel">
                <template #icon>
                    <img :src="iconDel" alt="" class="block" />
                </template>
            </a-button>
        </div>
        <a-form-item :label="`${t('eventType', true)}`" :name="['eventList', index, 'type']">
            <div class="flex-cs item-device">
                <a-select
                    v-model:value="formItem.type"
                    :placeholder="`${t('selectType', true)}`"
                    :options="typeOptions"
                    class="!w-[260px]"
                />
            </div>
        </a-form-item>

        <template v-if="formItem.type === PanelClickEventTypeEnum.PanelShowHide">
            <a-form-item
                :label="`${t('displayPanel', true)}`"
                :name="['eventList', index, 'showPanelList']"
            >
                <div class="flex-cs gap-[12px]">
                    <PanelTreeSelect
                        class="!w-[260px]"
                        v-model="formItem.showPanelList"
                        :disabledList="formItem.hidePanelList"
                        :placeholder="t('pleaseSelectThePanelToDisplay', true)"
                    />
                </div>
            </a-form-item>
            <a-form-item
                :label="`${t('hidePanel', true)}`"
                :name="['eventList', index, 'hidePanelList']"
            >
                <PanelTreeSelect
                    class="!w-[260px]"
                    v-model="formItem.hidePanelList"
                    :disabledList="formItem.showPanelList"
                    :placeholder="t('pleaseSelectThePanelToHide', true)"
                />
            </a-form-item>
        </template>
        <template v-if="formItem.type === PanelClickEventTypeEnum.IotControl">
            <a-form-item
                :label="`${t('selectDevice', true)}`"
                :name="['eventList', index, 'deviceList']"
                :rules="[
                    {
                        required: true,
                        message: `${t('pleaseSelectTheDevice', true)}`,
                        trigger: 'change'
                    }
                ]"
            >
                <CusSelectDeviceModal
                    :showCount="true"
                    :deviceList="deviceListOptions"
                    :deviceTypeList="deviceTypeListOptions"
                    :nodeList="zoneTreeOptions"
                    selectMode="combobox"
                    v-model="formItem.deviceList"
                    :filtered="false"
                    class="!w-[260px]"
                    :popupTarget="getPopupContainer"
                />
            </a-form-item>
            <a-form-item
                :label="`${t('selectInstruction', true)}`"
                :name="['eventList', index, 'instructionList']"
                :rules="[
                    {
                        required: true,
                        message: `${t('pleaseSelectTheInstruction', true)}`,
                        trigger: 'change'
                    }
                ]"
            >
                <a-select
                    v-model:value="formItem.instructionList"
                    :options="instructionListOptions"
                    allowClear
                    :placeholder="`${t('selectInstruction', true)}`"
                    class="!w-[260px]"
                />
            </a-form-item>
        </template>
        <template v-if="formItem.type === PanelClickEventTypeEnum.DataControl">
            <a-form-item
                :label="`${t('selectDataSoure')}`"
                :name="['eventList', index, 'dataSoure']"
                :rules="[
                    {
                        required: true,
                        message: `${t('pleaseSelectDataSoure', true)}`,
                        trigger: 'change'
                    }
                ]"
            >
                <a-select
                    v-model:value="formItem.dataSoure"
                    :options="dataSoureArr"
                    :placeholder="`${t('selectDataSoure')}`"
                    class="!w-[246px]"
                />
            </a-form-item>
            <a-form-item
                :name="['eventList', index, 'dataSetList']"
                :class="{
                    'soure-waring': soureWaringFlag
                }"
                :rules="[
                    {
                        required: true,
                        validator: dataSetListvalidator,
                        trigger: 'blur'
                    }
                ]"
            >
                <externalSoureConfig
                    ref="soureRef"
                    isEventClick
                    :defaultDataKey="defaultDataKey[formItem.dataSoure]"
                    :defaultQueryList="{
                        [defaultDataKey[formItem.dataSoure]]: formItem.dataSetList ?? []
                    }"
                    :showData="[]"
                    :encoderList="[]"
                    :selectedObj="{}"
                    :dashboardType="''"
                    :soureType="formItem.dataSoure"
                    :globalTime="0"
                    @changeContent="ChangeData"
                    @changeSource="ChangeData"
                />
            </a-form-item>
        </template>
    </div>
</template>

<script setup lang="ts">
import { useI18n } from '@/toolkit/translate'
import { PanelClickEventTypeEnum } from './helper/types'
import iconDel from '@/assets/icon-del.svg'
import { getEventDefaultItem } from './helper/contents'
import { useListContext } from './helper/useListContext'
import PanelTreeSelect from '@/dashboards-components/BIMPanel/helper/PanelTreeSelect.vue'
import CusSelectDeviceModal from '@/adapters/CusSelectDeviceModal.vue'
import externalSoureConfig from '@plugin/wc-vue-chart-data-source/components/externalSoureConfig.vue'
import { useClickEvent } from './helper/useClickEvent'
import { DataKeyType } from '@plugin/wc-vue-chart-data-source/wc-vue-chart-data-source.vue'
import { ExternalDataQueryListType } from '@/types'
import { cloneDeep } from 'lodash'

const { t, locale } = useI18n()
const { formState } = useListContext()
const { state: rootState } = useClickEvent()

const props = defineProps({
    /** 事件索引 */
    index: {
        type: Number,
        default: 1
    },
    /** 当前面板id，用于禁用面板选择 */
    panelId: {
        type: String,
        default: ''
    }
})

const eventIndex = computed(() => {
    const len = formState.value?.eventList.length
    const index = props.index || 0
    return Math.max(len - index, 1)
})
const formItem = computed({
    get() {
        const eventList = formState.value?.eventList
        const eventItem = eventList[props.index]
        return eventItem || getEventDefaultItem()
    },
    set(val) {
        const eventList = formState.value?.eventList
        eventList[props.index] = val
        formState.value.eventList = eventList
    }
})
const typeOptions = computed(() => {
    return [
        { value: PanelClickEventTypeEnum.PanelShowHide, label: t('panelShowHide', true) },
        { value: PanelClickEventTypeEnum.IotControl, label: t('iotControl', true) },
        { value: PanelClickEventTypeEnum.DataControl, label: t('dataType', true) }
    ]
})

const typeKeyword = ref('')

// 设备列表选项
const deviceListOptions = computed(() => {
    return rootState.deviceList.map(item => ({
        label: item.deviceName,
        value: item.deviceCustomId,
        instructionPrefix: item.instructionPrefix,
        profileCustomID: item.profileCustomId,
        zoneId: item.areaId,
        description: ''
    }))
})
// 设备类型选项
const deviceTypeListOptions = computed(() => {
    const list = Object.keys(rootState.deviceProfile || {})
    const keyword = typeKeyword.value.toLowerCase()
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
// 指令列表选项
const instructionListOptions = computed(() => {
    const result: any[] = []
    for (let i = 0; i < deviceListOptions.value.length; i++) {
        const item = deviceListOptions.value[i]
        // 过滤掉没有选择的设备
        if (!formItem.value.deviceList?.includes(item.value)) continue
        const profileCustomId = item?.profileCustomID
        // 过滤掉没有配置文件 ID 的设备
        if (!profileCustomId) continue
        const deviceProfile = rootState.deviceProfile?.[profileCustomId]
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
    return formatTree(rootState.zoneTree)
})

// 获取弹窗容器
function getPopupContainer() {
    return document.body
}
// 删除
function onDel() {
    formState.value?.eventList.splice(props.index, 1)
}
const dataSoureArr = ref([
    {
        value: 'externalData',
        label: t('externalDataSource')
    },
    {
        value: 'carbonEmission',
        label: t('carbonEmission')
    },
    {
        value: 'structuredDataSource',
        label: t('structuredDataSource')
    },
    {
        value: 'unstructuredDataSource',
        label: t('unstructuredDataSource')
    }
])
const defaultDataKey: { [x: string]: DataKeyType } = {
    externalData: 'ExternalDataQueryList',
    carbonEmission: 'carbonEmissionQueryList',
    structuredDataSource: 'structuredDataQueryList',
    unstructuredDataSource: 'unstructuredDataQueryList'
}
const soureRef = ref()
const soureWaringFlag = ref(false)
const ChangeData = async () => {
    const data = await soureRef.value.GetExternalSoureQuery(false)
    formItem.value.dataSetList = cloneDeep(data.queryList) as ExternalDataQueryListType[]
}
const dataSetListvalidator = () => {
    if (formItem.value.dataSetList?.length) {
        let flag = true
        formItem.value.dataSetList?.forEach(element => {
            flag = element.dataSetList.every(el => el.choosedKeys.length)
        })
        if (flag) {
            soureWaringFlag.value = false

            return Promise.resolve()
        }
    }
    soureWaringFlag.value = true
    return Promise.reject(`${t('pleaseSelectDataSoure', true)}`)
}
</script>

<style scoped lang="scss">
.panel-event--item {
    overflow: hidden;
    min-width: 356px;
    min-height: 184px;
    background: #f6f6f6;
    border-radius: 6px;
    border: 1px solid #c8cad8;
    padding: 5px 10px 6px 16px;
    .item-title {
        font-weight: 500;
        font-size: 12px;
        color: #1b1d1f;
        line-height: 18px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        flex: 1;
    }
    .del-btn {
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

    :deep(.ant-form-item) {
        margin-bottom: 14px !important;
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
                width: auto !important;
                font-weight: 400;
                font-size: 12px;
                color: #1b1d1f;
                user-select: none;
                &::after {
                    display: none;
                }
            }
        }
        & > .ant-select {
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
.soure-waring {
    :deep(.external-box) {
        border-color: #ff4d4f;
    }
}
</style>
