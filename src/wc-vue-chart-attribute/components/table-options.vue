<script setup lang="ts">
import colorPicker from '@/wc-vue-grid-style-sider/components/colorPicker.vue'
import { computed, ref, watch } from 'vue'
import { ChartType, DataSourceOptionsType, TableOptionsType } from '@/types'
import { ElCollapse, ElCollapseItem, ElInputNumber, ElButton } from 'element-plus'
import baseItem from './general/baseItem.vue'
import openBase from './general/openBase.vue'
import timeFormat from './general/timeFormat.vue'
import iconRefresh from '@/components/icons/icon-refresh.svg'
import useTranslate from '@/hook/useTranslate'
import { queryInspector } from '@/lib/common'
import sortSvg from '@/dashboards-components/DeviceData/components/chart/icon/sort.svg'
import { getPropertyListKeys } from '@/dashboards-components/DeviceData/helper/utils'
import RowColumnConversionModal from '@/dashboards-components/DeviceData/components/chart/RowColumnConversionModal.vue'
import { getJustificationList, TableTextAlignDefault } from './table-defines'
const { $t } = useTranslate()
interface Props {
    config?: string
    showData?: unknown[] | Record<string, string>[] | Record<string, string>
    DataSourceOptions?: DataSourceOptionsType
    type: string
}

const prop = defineProps<Props>()
interface Emits {
    (e: 'configChange', value: TableOptionsType): void
}
const emit = defineEmits<Emits>()
const configObj = ref<TableOptionsType>(
    JSON.parse(prop.config || 'null') || {
        dataType: 'original',
        pageSize: 10,
        extensionConfig: {}
    }
)
const rootElement = ref()
const activeName = ref(['panel', 'styleConfig'])
// 是否普通表格
const isTablePanel = computed(() => prop.type === ChartType.TablePanel)
const tableHeadColorList = ref(
    [
        {
            show: isTablePanel.value,
            list: [
                {
                    titleKey: 'headlineBackgroundColor',
                    valueKey: 'headlineBgColor'
                },
                {
                    titleKey: 'headlineTextColor',
                    valueKey: 'headlineTextColor'
                }
            ]
        },
        {
            show: true,
            list: [
                {
                    titleKey: 'columnHeadBackgroundColor',
                    valueKey: 'columnHeadBgColor'
                },
                {
                    titleKey: 'columnHeadTextColor',
                    valueKey: 'columnHeadTextColor'
                }
            ]
        }
    ].filter(ele => ele.show)
)
const tableContentColor = [
    {
        contentKey: 'contentBgColor',
        titleKey: 'contentBackgroundColor'
    },
    {
        contentKey: 'contentTextColor',
        titleKey: 'contentTextColor'
    }
]
const changeSize = () => {
    emitConfigChange()
    queryInspector()
}
const emitConfigChange = () => {
    emit('configChange', { ...configObj.value })
}
const justificationList = getJustificationList($t)
watch(
    () => prop.config,
    () => {
        setConfigObj()
    }
)

const setConfigObj = () => {
    configObj.value = JSON.parse(prop.config || 'null') || {
        dataType: 'original'
    }
    configObj.value.pageSize = configObj.value.pageSize || 5
    configObj.value.timeFormat = configObj.value.timeFormat || 'YYYY-MM-DD HH:mm:ss'
}
const getPropertyList = computed(() => {
    let currentData: any = prop.showData || []
    if (
        prop.DataSourceOptions?.dataSoureUid === 'inside' &&
        prop.DataSourceOptions?.insideSource === 'alarmList' &&
        Array.isArray(prop.showData)
    ) {
        currentData =
            prop.showData?.map(ele => {
                const returnObj = {}
                prop.DataSourceOptions?.insideObj?.listSelected?.forEach(forEle => {
                    returnObj[forEle.value] = ele![forEle.value]
                })
                return returnObj
            }) || []
    }
    return currentData
})
const openModal = ref(false)
const propertyList = ref<{ key: string; type: string }[]>([])
//
const handleOpenModal = () => {
    let propertyListKeys = getPropertyListKeys(getPropertyList.value)
    Object.keys(configObj.value?.extensionConfig || {}).forEach(ele => {
        // 去掉之前选择。但是此次查询数据没有的字段
        configObj.value.extensionConfig[ele] = configObj.value.extensionConfig[ele].filter(ele =>
            propertyListKeys.some(someEle => someEle === ele.key)
        )
        // 筛选已用的字段
        propertyListKeys = propertyListKeys.filter(filterEle =>
            configObj.value.extensionConfig[ele].every(eve => eve.key !== filterEle)
        )
    })
    propertyList.value = propertyListKeys.map(ele => ({
        key: ele,
        type: 'string'
    }))
    openModal.value = true
}
const handleOk = _data => {
    configObj.value.extensionConfig = {
        rows: _data.rows,
        columns: _data.columns,
        valueList: _data.valueList
    }
    openModal.value = false
    emitConfigChange()
}
const getTimeFormat = timeFormat => {
    configObj.value.timeFormat = timeFormat
    emitConfigChange()
}
// 是否属于内部数据
const isInside = computed(() => prop.DataSourceOptions?.dataSoureUid === 'inside')
const init = () => {
    setConfigObj()
    configObj.value.rollingRows = configObj.value.rollingRows ?? 2
    configObj.value.rollingInterval = configObj.value.rollingInterval ?? 1
    configObj.value.autoWrapText = configObj.value.autoWrapText ?? false
    configObj.value.showScrollbar = configObj.value.showScrollbar ?? false
    configObj.value.adaptiveContentWidth = configObj.value.adaptiveContentWidth ?? false
    configObj.value.textAlign = configObj.value.textAlign ?? TableTextAlignDefault
    configObj.value.borderLineWidth = configObj.value.borderLineWidth ?? 1
    configObj.value.borderLineColor = configObj.value.borderLineColor ?? '#fff'
    configObj.value.bodyFontSize = configObj.value?.bodyFontSize || 15
    // 当第一次设置时初始化
    if (!configObj.value.headlineBgColor) {
        configObj.value.headlineBgColor = configObj.value.headlineBgColor || '#e9eff4'
        configObj.value.headlineTextColor = configObj.value.headlineTextColor || '#000'
        configObj.value.columnHeadBgColor = configObj.value.columnHeadBgColor || '#e9eff4'
        configObj.value.columnHeadTextColor = configObj.value.columnHeadTextColor || '#000'
        configObj.value.contentBgColor = configObj.value.contentBgColor || [
            { color: '#f9f8fa' },
            { color: '#fff' }
        ]
        configObj.value.contentTextColor = configObj.value.contentTextColor || [
            { color: '#000' },
            { color: '#000' }
        ]
        emitConfigChange()
    }
}
init()
</script>
<template>
    <div class="value-options" ref="rootElement">
        <el-collapse v-model="activeName">
            <el-collapse-item :title="$t('tableConfig')" name="panel">
                <base-item v-if="isInside" titleKey="totalNumberPerPage">
                    <div style="display: flex; align-items: center">
                        <el-input-number
                            v-model="configObj.pageSize"
                            controls-position="right"
                            :min="5"
                            :max="5000"
                        />
                        <div
                            style="
                                margin-left: 10px;
                                width: 30px;
                                height: 30px;
                                background: #f6f6f6;
                                border-radius: 6px;
                                display: flex;
                                justify-content: center;
                                align-items: center;
                            "
                            @click="changeSize"
                        >
                            <img :src="iconRefresh" alt="" />
                        </div>
                    </div>
                </base-item>
                <base-item v-if="isTablePanel" titleKey="layout">
                    <div>
                        <el-button class="prevert" type="primary" @click="handleOpenModal">
                            <img :src="sortSvg" />
                        </el-button>
                        <RowColumnConversionModal
                            :openModal="openModal"
                            :rows="configObj?.extensionConfig?.rows || []"
                            :columns="configObj?.extensionConfig?.columns || []"
                            :valueList="configObj?.extensionConfig?.valueList || []"
                            :propertyList="propertyList"
                            @closeModal="openModal = false"
                            @handleOk="handleOk"
                        />
                    </div>
                </base-item>
                <base-item titleKey="borderLineColor">
                    <colorPicker v-model="configObj.borderLineColor" @change="emitConfigChange" />
                </base-item>
                <base-item titleKey="borderLineWidth">
                    <el-input-number
                        v-model="configObj.borderLineWidth"
                        controls-position="right"
                        :min="1"
                        :max="20"
                        @change="emitConfigChange"
                    />
                </base-item>
                <base-item v-if="isTablePanel" titleKey="tableTextSize">
                    <el-input-number
                        v-model="configObj.bodyFontSize"
                        controls-position="right"
                        :min="8"
                        :max="200"
                        @change="emitConfigChange"
                    />
                </base-item>
                <open-base
                    v-if="isTablePanel"
                    v-model="configObj.adaptiveContentWidth"
                    titleKey="adaptiveContentWidth"
                    openType="open"
                    @configChange="emitConfigChange"
                />
                <open-base
                    v-model="configObj.showScrollbar"
                    titleKey="showScrollbar"
                    @configChange="emitConfigChange"
                />
                <open-base
                    v-if="isTablePanel"
                    v-model="configObj.autoWrapText"
                    openType="open"
                    titleKey="automaticLineWrapping"
                    @configChange="emitConfigChange"
                />
                <open-base
                    v-if="isTablePanel"
                    v-model="configObj.enableAutomaticScrolling"
                    openType="open"
                    titleKey="enableAutomaticScrolling"
                    @configChange="emitConfigChange"
                />
                <template v-if="configObj.enableAutomaticScrolling">
                    <base-item titleKey="rollingRows">
                        <el-input-number
                            v-model="configObj.rollingRows"
                            controls-position="right"
                            :min="1"
                            :max="100"
                            @change="emitConfigChange"
                        />
                    </base-item>
                    <base-item titleKey="rollingInterval">
                        <el-input-number
                            v-model="configObj.rollingInterval"
                            controls-position="right"
                            :min="1"
                            :max="100"
                            @change="emitConfigChange"
                        />
                    </base-item>
                </template>

                <baseItem titleKey="justification">
                    <el-segmented
                        v-model="configObj.textAlign"
                        :options="justificationList"
                        @change="emitConfigChange"
                    />
                </baseItem>

                <timeFormat
                    v-if="isTablePanel"
                    :timeFormat="configObj.timeFormat"
                    @change="getTimeFormat"
                ></timeFormat>
            </el-collapse-item>
            <el-collapse-item :title="$t('styleConfig')" name="styleConfig">
                <!-- 表格行列颜色设置 -->
                <div v-for="(item, index) in tableHeadColorList" class="style-common" :key="index">
                    <base-item
                        v-for="(listItem, i) in item.list"
                        :titleKey="listItem.titleKey"
                        :key="i"
                    >
                        <colorPicker
                            v-model="configObj[listItem.valueKey]"
                            @change="emitConfigChange"
                        />
                    </base-item>
                </div>

                <!-- 表格内容颜色设置 -->
                <div v-if="isTablePanel" class="style-common">
                    <base-item
                        v-for="(faItem, i) in tableContentColor"
                        :titleKey="faItem.titleKey"
                        :key="i"
                    >
                        <div>
                            <template
                                v-for="(item, index) in configObj[faItem.contentKey]"
                                :key="index"
                            >
                                <colorPicker v-model="item.color" @change="emitConfigChange" />
                                <span
                                    v-if="index !== configObj[faItem.contentKey].length - 1"
                                    style="color: #868b91; font-size: 16px; margin: 0 4px"
                                    >+</span
                                >
                            </template>
                        </div>
                    </base-item>
                </div>
            </el-collapse-item>
        </el-collapse>
    </div>
</template>
<style lang="scss" scoped>
.value-options {
    --el-color-primary: #4166ff;
}
.style-common {
    display: flex;
    align-items: center;
}
.style-common:deep() {
    &:first-child.common-item {
        width: 200px;
    }
}
</style>
