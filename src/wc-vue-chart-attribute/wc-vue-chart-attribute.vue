<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch, provide, onErrorCaptured } from 'vue'
import controllerBigType from './components/controller-big-type.vue'
import panelOptions from './components/panel-options.vue'
import FloorPlanOptions from './components/floor-plan-options.vue'
import tooltipOptions from './components/tooltip-options.vue'
import legendOptions from './components/legend-options.vue'
import chartOptions from './components/chart-options.vue'
import formOptions from './components/form-options.vue'
import textOptions from './components/text-options.vue'
import iframeOptions from './components/iframe-options.vue'
import tabComponentOptions from './components/tab-component-options.vue'
import timeComponentOptions from './components/time-component-options.vue'
import graphStyles from './components/graph-styles.vue'
import controllerState from './components/controller-state.vue'
import controllerGroupInstruct from './components/controller-group-instruct.vue'
import controllerOptions from './components/controller-options.vue'
import controllerComponents from './components/controller-components.vue'
import ctrDevice from './components/device/ctr-device.vue'
import canvasOptions from './components/canvas-options.vue'
import tableOptions from './components/table-options.vue'
import themeOptions from './components/theme-options.vue'
import imgTextOptions from './components/imgTextOptions/index.vue'
import ClockOptions from './components/clock-options.vue'

import icon_barchart from '@/components/icons/icon-barchart.svg'
import icon_gauge from '@/components/icons/icon-gauge.svg'
import icon_status from '@/components/icons/icon_status.svg'
import icon_piechart from '@/components/icons/icon-piechart.svg'
import icon_table_panel from '@/components/icons/icon-table-panel.svg'
import icon_timeseries_panel from '@/components/icons/icon-timeseries-panel.svg'
import icon_text_panel from '@/components/icons/icon-text-panel.svg'
import icon_canvas from '@/components/icons/icon-canvas.svg'
import icon_tab_component from '@/components/icons/icon-tab-component.svg'
import icon_time_component from '@/components/icons/icon-time-component.svg'
import icon_imgText_component from '@/components/icons/icon-imgText-component.svg'
import icon_clock_component from '@/components/icons/icon-clock.svg'

import icon_custom_chart from '@/components/icons/icon-custom-chart.svg'
import icon_custom_table from '@/components/icons/icon-custom-table.svg'
import baseOptions from './components/base-options.vue'
import axleOptions from './components/axle-options.vue'
import { getClassify, generateRandomUID, initConfigTypeData } from '@/lib/common'
import dataOptions from './components/data-options.vue'
import {
    ConfigType,
    BigModelType,
    ModelType,
    ConfigAttributeType,
    default_model_type,
    DashboardsTypeList,
    ChartType
} from '@/types'
import { ElCollapse, ElCollapseItem } from 'element-plus'
import 'element-plus/dist/index.css'
import useTranslate from '@/hook/useTranslate'
import { cloneDeep } from 'lodash'
const { $t } = useTranslate()
interface ModelItemType {
    icon: string
    header: string
    content: string
    id: string
    belongsType: string
}

onErrorCaptured(err => {
    console.error('wc-vue-chart-attribute', err)
})

interface Props {
    config: Record<string, any> | undefined
    selectId?: ModelType
    header: string
    tab: string
    showData: unknown[] | Record<string, string>[]
}
const modelTypeData: ModelItemType[] = [
    {
        id: ChartType.TextPanel,
        icon: icon_text_panel,
        header: $t('text'),
        content: $t('supportsManyText'),
        belongsType: DashboardsTypeList.Other
    },
    {
        id: ChartType.Timeseries,
        icon: icon_timeseries_panel,
        header: $t('lineChart'),
        content: $t('timeBasedlineAreaAndBarCharts'),
        belongsType: DashboardsTypeList.ChartType
    },
    {
        id: ChartType.Bar,
        icon: icon_barchart,
        header: $t('barGraph'),
        content: $t('categoricalChartsWithGroupSupport'),
        belongsType: DashboardsTypeList.ChartType
    },

    {
        id: ChartType.Pie,
        icon: icon_piechart,
        header: $t('pie'),
        content: $t('theNewCorePieChartVisualization'),
        belongsType: DashboardsTypeList.ChartType
    },
    {
        id: ChartType.Gauge,
        icon: icon_gauge,
        header: $t('gauge'),
        content: $t('standardGaugeVisualization'),
        belongsType: DashboardsTypeList.ChartType
    },
    {
        id: ChartType.statusCustom,
        icon: icon_status,
        header: $t('statusCustom'),
        content: $t('setYourOwnStatus'),
        belongsType: DashboardsTypeList.Other
    },
    {
        id: ChartType.TablePanel,
        icon: icon_table_panel,
        header: $t('table'),
        content: $t('supportsManyStyles'),
        belongsType: DashboardsTypeList.ChartType
    },
    {
        id: ChartType.customChart,
        icon: icon_custom_chart,
        header: $t('customChart'),
        content: $t('explicitElementPlacement'),
        belongsType: DashboardsTypeList.ChartType
    },
    {
        id: ChartType.tableCustomize,
        icon: icon_custom_table,
        header: $t('customTable'),
        content: $t('explicitElementPlacement'),
        belongsType: DashboardsTypeList.ChartType
    },
    {
        id: ChartType.canvasPanel,
        icon: icon_canvas,
        header: $t('customPicture'),
        content: $t('explicitElementPlacement'),
        belongsType: DashboardsTypeList.Other
    },
    {
        id: ChartType.imgTextComponent,
        icon: icon_imgText_component,
        header: $t('graphicAndTextStatusComponent'),
        content: $t('imageAndTextStatusComponent'),
        belongsType: DashboardsTypeList.Other
    },
    {
        id: ChartType.tabComponent,
        icon: icon_tab_component,
        header: $t('tabComponent'),
        content: $t('tabComponentConfigurationInfo'),
        belongsType: DashboardsTypeList.QueryComponent
    },
    {
        id: ChartType.timeComponent,
        icon: icon_time_component,
        header: $t('timeComponent'),
        content: $t('timeComponentConfigurationInfo'),
        belongsType: DashboardsTypeList.QueryComponent
    },
    {
        id: ChartType.clockComponent,
        icon: icon_clock_component,
        header: $t('clockComponent'),
        content: $t('customClockDisplay'),
        belongsType: DashboardsTypeList.Other
    }
]

const prop = defineProps<Props>()
const default_select_id = default_model_type
const id: string = generateRandomUID()
const baseObj: ConfigType = { type: default_select_id, id }
const selectId = ref<ModelType>(prop.selectId || default_select_id)
const searchText = ref<string>('')
const validateOptionsRef = ref<any>()
const showSearchText = ref<boolean>(false)
interface Emits {
    (e: 'configChange', value: ConfigType): void
    (e: 'register', value: any): void
}
const emit = defineEmits<Emits>()
const configObj = ref<ConfigType>({})
const rootElement = ref()
const activeName = ref(['panel'])
const headerObj = ref(JSON.parse(prop.header || '{}'))
const curBigType = ref<BigModelType | undefined>(DashboardsTypeList.ChartType)
provide('headerObj', headerObj)
watch(
    () => prop.config,
    () => {
        configObj.value = cloneDeep(prop.config || {})
        initConfigTypeData(configObj.value)
    },
    { immediate: true, deep: true }
)
watch(curBigType, () => {
    if (curBigType.value === 'DeviceType') {
        if (configObj.value && getClassify(configObj.value?.type || 'none') !== curBigType.value) {
            configObj.value.type = 'controller'
            emit('configChange', { ...configObj.value })
        }
    } else if (
        curBigType.value === DashboardsTypeList.ChartType ||
        curBigType.value === DashboardsTypeList.Other ||
        curBigType.value === DashboardsTypeList.QueryComponent
    ) {
        if (configObj.value && getClassify(configObj.value?.type || 'none') !== curBigType.value) {
            configObj.value.type = 'none'
            searchText.value = ''
            showSearchText.value = false
            // emit('configChange', { ...configObj.value })
        }
    } else if (curBigType.value === 'MapType') {
        if (configObj.value && getClassify(configObj.value?.type || 'none') !== curBigType.value) {
            configObj.value.type = 'map_panel'
            emit('configChange', { ...configObj.value })
        }
    } else if (curBigType.value === 'IFrameType') {
        if (configObj.value && getClassify(configObj.value?.type || 'none') !== curBigType.value) {
            configObj.value.type = 'iframe'
            emit('configChange', { ...configObj.value })
        }
    } else if (curBigType.value === DashboardsTypeList.FloorPlan) {
        if (configObj.value && getClassify(configObj.value?.type || 'none') !== curBigType.value) {
            configObj.value.type = 'floor_plan'
            emit('configChange', { ...configObj.value })
        }
    } else if (curBigType.value === DashboardsTypeList.BIMPlan) {
        if (configObj.value && getClassify(configObj.value?.type || 'none') !== curBigType.value) {
            configObj.value.type = 'bim_plan'
            emit('configChange', { ...configObj.value })
        }
    }
})
const curModelTypeClickHandle = () => {
    showSearchText.value = true
}
const curChartItem = () => {
    if (!selectId.value) return null
    return modelTypeData.find(item => item.id === selectId.value)
}
const onAttributeConfigChange = (attr: ConfigAttributeType, ev: any) => {
    configObj.value[attr] = ev
    emit('configChange', { ...configObj.value })
}
const modelTypeClickHandle = (item: any) => {
    selectId.value = item.id
    showSearchText.value = false
    searchText.value = ''
    if (configObj.value) configObj.value.type = selectId.value || default_select_id
    emit('configChange', { ...configObj.value })
}
watch(
    () => prop.header,
    () => {
        headerObj.value = JSON.parse(prop.header || '{}')
    }
)

const init = () => {
    configObj.value = cloneDeep(prop.config || baseObj)
    initConfigTypeData(configObj.value)
    selectId.value = configObj.value.type || default_select_id
    emit('configChange', { ...configObj.value })
    if (configObj.value?.type) {
        curBigType.value = getClassify(configObj.value?.type)
    }
}
init()
function validate() {
    return validateOptionsRef.value?.validate()
}
onMounted(() => {
    emit('register', { validate })
})
onUnmounted(() => {})
</script>

<template>
    <div
        class="attr"
        style="overflow: auto; position: relative; padding: 10px 30px"
        ref="rootElement"
        data-bs-theme="light"
        v-bind="$attrs"
    >
        <controllerBigType :tab="prop.tab" v-model="curBigType" />
        <div calss="content" v-if="curBigType === 'DeviceType'">
            <ctrDevice
                :config="JSON.stringify(configObj?.ControllerOptions)"
                @configChange="ev => onAttributeConfigChange('ControllerOptions', ev)"
            />
        </div>
        <div
            calss="content"
            v-else-if="
                curBigType === DashboardsTypeList.ChartType ||
                curBigType === DashboardsTypeList.Other
            "
        >
            <div v-if="showSearchText || configObj.type === 'none'" class="chart-type-list">
                <div class="search-text">
                    <svg
                        class="icon-search"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        width="16"
                        height="16"
                    >
                        <path
                            d="M21.71,20.29,18,16.61A9,9,0,1,0,16.61,18l3.68,3.68a1,1,0,0,0,1.42,0A1,1,0,0,0,21.71,20.29ZM11,18a7,7,0,1,1,7-7A7,7,0,0,1,11,18Z"
                        ></path>
                    </svg>
                    <input
                        class="text"
                        type="text"
                        placeholder="Search for..."
                        v-model="searchText"
                    />
                </div>
                <div class="list">
                    <div
                        v-for="item in modelTypeData
                            .filter(ele => ele.belongsType === curBigType)
                            .filter(item =>
                                item.header.toLowerCase().includes(searchText.toLowerCase())
                            )"
                        :key="item.icon"
                        class="css-item"
                        :title="item.content"
                        @click="() => modelTypeClickHandle(item)"
                    >
                        <div class="icon" :class="item.id">
                            <img class="css-img" :src="item.icon" alt="" />
                        </div>
                        <div class="css-label">
                            <div class="css-head">{{ item.header }}</div>
                            <span class="css-content">{{ item.content }}</span>
                        </div>
                    </div>
                </div>
            </div>
            <div v-else class="chart-content-list">
                <div class="chart-type-item" @click="() => curModelTypeClickHandle()">
                    <div class="icon" :class="curChartItem()?.id">
                        <img class="css-img" :src="curChartItem()?.icon" alt="" />
                    </div>
                    <div class="css-label">{{ curChartItem()?.header }}</div>
                </div>
                <div class="content-scrollbar">
                    <!-- <panel-options
                        :config="JSON.stringify(configObj?.PanelOptions)"
                        @configChange="ev => onAttributeConfigChange('PanelOptions', ev)"
                    /> -->
                    <graph-styles
                        v-if="
                            [
                                ChartType.Timeseries,
                                ChartType.Bar,
                                ChartType.Pie,
                                ChartType.customChart
                            ].includes(selectId as ChartType)
                        "
                        :type="selectId"
                        :config="JSON.stringify(configObj?.GraphStyles)"
                        @configChange="ev => onAttributeConfigChange('GraphStyles', ev)"
                    />
                    <axle-options
                        v-if="[ChartType.Timeseries, ChartType.Bar].includes(selectId as ChartType)"
                        :config="configObj?.AxleOptions"
                        @configChange="ev => onAttributeConfigChange('AxleOptions', ev)"
                    />
                    <legend-options
                        v-if="
                            [ChartType.Timeseries, ChartType.Bar, ChartType.Pie].includes(
                                selectId as ChartType
                            )
                        "
                        :config="JSON.stringify(configObj?.LegendOptions)"
                        @configChange="ev => onAttributeConfigChange('LegendOptions', ev)"
                    />

                    <tooltip-options
                        v-if="[ChartType.Timeseries, ChartType.Bar].includes(selectId as ChartType)"
                        :config="JSON.stringify(configObj?.TooltipOptions)"
                        :type="selectId"
                        @configChange="ev => onAttributeConfigChange('TooltipOptions', ev)"
                    />
                    <data-options
                        v-if="[ChartType.Timeseries, ChartType.Bar].includes(selectId as ChartType)"
                        :type="selectId"
                        :config="JSON.stringify(configObj?.DataOptions || {})"
                        @configChange="ev => onAttributeConfigChange('DataOptions', ev)"
                    />
                    <base-options
                        v-if="[ChartType.statusCustom].includes(selectId as ChartType)"
                        :config="configObj?.BaseOptions"
                        @configChange="ev => onAttributeConfigChange('BaseOptions', ev)"
                    ></base-options>
                    <theme-options
                        v-if="
                            false &&
                            [ChartType.Timeseries, ChartType.Bar, ChartType.Pie].includes(
                                selectId as ChartType
                            )
                        "
                        :config="JSON.stringify(configObj?.ThemeOptions)"
                        @configChange="ev => onAttributeConfigChange('ThemeOptions', ev)"
                    ></theme-options>
                    <table-options
                        v-if="
                            [ChartType.TablePanel, ChartType.tableCustomize].includes(
                                selectId as ChartType
                            )
                        "
                        :type="selectId"
                        :config="JSON.stringify(configObj?.TableOptions)"
                        :showData="showData"
                        :DataSourceOptions="configObj?.DataSourceOptions"
                        @configChange="ev => onAttributeConfigChange('TableOptions', ev)"
                    />
                    <chart-options
                        v-if="
                            [
                                ChartType.Timeseries,
                                ChartType.Bar,
                                ChartType.Pie,
                                ChartType.Gauge,
                                ChartType.customChart,
                                ChartType.statusCustom,
                                ChartType.TablePanel,
                                ChartType.tableCustomize
                            ].includes(selectId as ChartType)
                        "
                        :config="JSON.stringify(configObj?.ChartOptions)"
                        :type="configObj.type"
                        @configChange="ev => onAttributeConfigChange('ChartOptions', ev)"
                    />

                    <form-options
                        v-if="[ChartType.FormPanel].includes(selectId as ChartType)"
                        :config="JSON.stringify(configObj?.FormOptions)"
                        @configChange="ev => onAttributeConfigChange('FormOptions', ev)"
                    />
                    <text-options
                        v-if="[ChartType.TextPanel].includes(selectId as ChartType)"
                        :config="JSON.stringify(configObj?.TextOptions)"
                        @configChange="ev => onAttributeConfigChange('TextOptions', ev)"
                    />

                    <template v-if="['controller'].includes(selectId)">
                        <el-collapse
                            v-if="configObj?.ControllerOptions?.ObjectActiveId"
                            v-model="activeName"
                        >
                            <el-collapse-item title="Controller Instructor" name="panel">
                                <controller-state
                                    :config="JSON.stringify(configObj?.ControllerOptions)"
                                    @configChange="
                                        ev => onAttributeConfigChange('ControllerOptions', ev)
                                    "
                                />
                                <controller-group-instruct
                                    :config="JSON.stringify(configObj?.ControllerOptions)"
                                    @configChange="
                                        ev => onAttributeConfigChange('ControllerOptions', ev)
                                    "
                                />
                            </el-collapse-item>
                        </el-collapse>
                        <controller-options
                            :config="JSON.stringify(configObj?.ControllerOptions)"
                            @configChange="ev => onAttributeConfigChange('ControllerOptions', ev)"
                        />
                        <controller-components
                            :config="JSON.stringify(configObj?.ControllerOptions)"
                            @configChange="ev => onAttributeConfigChange('ControllerOptions', ev)"
                        />
                    </template>

                    <template v-if="[ChartType.canvasPanel].includes(selectId as ChartType)">
                        <canvasOptions
                            :config="JSON.stringify(configObj?.CanvasOptions)"
                            @configChange="ev => onAttributeConfigChange('CanvasOptions', ev)"
                        />
                    </template>
                    <template v-if="ChartType.imgTextComponent === (selectId as ChartType)">
                        <imgTextOptions
                            :DataSourceOptions="configObj?.DataSourceOptions"
                            :config="configObj?.ImgTextOptions"
                            :showData="showData"
                            @configChange="ev => onAttributeConfigChange('ImgTextOptions', ev)"
                        />
                    </template>
                    <template v-if="[ChartType.clockComponent].includes(selectId as ChartType)">
                        <ClockOptions
                            :config="configObj?.ClockOptions"
                            @configChange="ev => onAttributeConfigChange('ClockOptions', ev)"
                        />
                    </template>
                </div>
            </div>
        </div>
        <div calss="content" v-else-if="curBigType === 'MapType'">
            <panel-options
                :config="JSON.stringify(configObj?.PanelOptions)"
                @configChange="ev => onAttributeConfigChange('PanelOptions', ev)"
            />
        </div>
        <div calss="content" v-else-if="curBigType === 'IFrameType'">
            <iframe-options
                ref="validateOptionsRef"
                :config="JSON.stringify(configObj?.IFrameOptions)"
                @configChange="ev => onAttributeConfigChange('IFrameOptions', ev)"
            />
        </div>
        <div calss="content" v-else-if="curBigType === DashboardsTypeList.FloorPlan">
            <FloorPlanOptions
                ref="validateOptionsRef"
                :config="JSON.stringify(configObj?.FloorPlanOptions)"
                @configChange="ev => onAttributeConfigChange('FloorPlanOptions', ev)"
            />
        </div>
        <div calss="content" v-else-if="curBigType === DashboardsTypeList.BIMPlan">
            <FloorPlanOptions
                ref="validateOptionsRef"
                :config="JSON.stringify(configObj?.FloorPlanOptions)"
                @configChange="ev => onAttributeConfigChange('FloorPlanOptions', ev)"
            />
        </div>
        <div calss="content" v-else-if="curBigType === DashboardsTypeList.QueryComponent">
            <div v-if="showSearchText || configObj.type === 'none'" class="chart-type-list">
                <div class="search-text">
                    <svg
                        class="icon-search"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        width="16"
                        height="16"
                    >
                        <path
                            d="M21.71,20.29,18,16.61A9,9,0,1,0,16.61,18l3.68,3.68a1,1,0,0,0,1.42,0A1,1,0,0,0,21.71,20.29ZM11,18a7,7,0,1,1,7-7A7,7,0,0,1,11,18Z"
                        ></path>
                    </svg>
                    <input
                        class="text"
                        type="text"
                        placeholder="Search for..."
                        v-model="searchText"
                    />
                </div>
                <div class="list">
                    <div
                        v-for="item in modelTypeData
                            .filter(ele => ele.belongsType === curBigType)
                            .filter(item =>
                                item.header.toLowerCase().includes(searchText.toLowerCase())
                            )"
                        :key="item.icon"
                        class="css-item"
                        :title="item.content"
                        @click="() => modelTypeClickHandle(item)"
                    >
                        <div class="icon" :class="item.id">
                            <img class="css-img" :src="item.icon" alt="" />
                        </div>
                        <div class="css-label">
                            <div class="css-head">{{ item.header }}</div>
                            <span class="css-content">{{ item.content }}</span>
                        </div>
                    </div>
                </div>
            </div>
            <div v-else class="chart-content-list">
                <div class="chart-type-item" @click="() => curModelTypeClickHandle()">
                    <div class="icon" :class="curChartItem()?.id">
                        <img class="css-img" :src="curChartItem()?.icon" alt="" />
                    </div>
                    <div class="css-label">{{ curChartItem()?.header }}</div>
                </div>
                <div class="content-scrollbar">
                    <tab-component-options
                        v-if="[ChartType.tabComponent].includes(selectId as ChartType)"
                        ref="validateOptionsRef"
                        :config="JSON.stringify(configObj?.TabComponentOptions)"
                        @configChange="ev => onAttributeConfigChange('TabComponentOptions', ev)"
                    />
                    <time-component-options
                        v-if="[ChartType.timeComponent].includes(selectId as ChartType)"
                        ref="validateOptionsRef"
                        :config="JSON.stringify(configObj?.TimeComponentOptions)"
                        @configChange="ev => onAttributeConfigChange('TimeComponentOptions', ev)"
                    />
                </div>
            </div>
        </div>
    </div>
</template>
<style>
.chart-content-list .el-collapse-item:not(.is-active) {
    margin-bottom: 10px;
}
</style>
