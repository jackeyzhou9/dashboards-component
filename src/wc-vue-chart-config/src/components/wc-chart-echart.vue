<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import {
    ChartOptionsType,
    ModelType,
    DataViewType,
    CurrentOptionsType,
    TreeDataViewType,
    DataSourceOptionsType,
    DataSourceType
} from '@/types'

import wcChartEchartGauge from './wc-chart-echart-gauge.vue'
import wcChartEchartCommon from './wc-chart-echart-commmon.vue'
import * as themeColorObj from '@/themeColor'
import { groupData, filterExistedColor, insideFormatData } from '@/lib/common'
import { themeTypeDefault } from "@/defaultDefine"
interface Props {
    class: string
    options: CurrentOptionsType
    dataViewList: any[] | { [key: string]: number | string }
    type: ModelType
    edit: boolean
    DataSourceOptions?: DataSourceOptionsType
    DataSourceConfig?: DataSourceType
}
const prop = defineProps<Props>()
interface Emits {
    (e: 'chartoptionschange', value: ChartOptionsType): void
}
const emit = defineEmits<Emits>()

const rootElement = ref()

const treeDataView = ref<TreeDataViewType>({}) // 分组数据
const groupDataView = ref<DataViewType[]>([])
const serieNames = ref<string[]>([])
// 设置 serviceName的别名
const setSerieNames = (keys: string[]) => {
    let ChartOptions = prop.options?.ChartOptions
    if (!ChartOptions) return
    ChartOptions = { ...ChartOptions }
    ChartOptions.serieNames = keys
    changeTheme(false, ChartOptions)
    if (!keys.length) {
        ChartOptions.chartValueMap = {}
    }
    emit('chartoptionschange', { ...prop.options.ChartOptions, ...{ ChartOptions } })
}
// 切换主题
const changeTheme = (refresh = false, sendChartOptions?: ChartOptionsType | undefined) => {
    const ChartOptions = sendChartOptions || prop.options?.ChartOptions
    // 当重新请求数据时使用默认颜色
    // 并且去掉重复使用的颜色
    const themeColor = filterExistedColor(
        themeColorObj[prop.options.ThemeOptions?.type || themeTypeDefault].color,
        ChartOptions.serieNames
            .filter(mapEl => ChartOptions.chartValueMap[encodeURIComponent(mapEl)]?.color)
            .map(mapEl => ChartOptions.chartValueMap[encodeURIComponent(mapEl)])
    )
    ChartOptions.serieNames.forEach(ele => {
        const obj = ChartOptions.chartValueMap[encodeURIComponent(ele)] || {}
        ChartOptions.chartValueMap[encodeURIComponent(ele)] = {
            ...obj,
            color: obj.color || themeColor.splice(0, 1)[0],
            isInside: prop.DataSourceOptions?.dataSoureUid === 'inside'
        }
    })
    refresh && emit('chartoptionschange', { ...prop.options.ChartOptions, ...{ ChartOptions } })
}
const chartCommon = ref()
const gaugeRef = ref()
import useGaugeDownload from './echart/useGaugeDownload'
import { cloneDeep } from 'lodash-es'
const { dowloadGaugeEchart, dowloadGaugeExcel } = useGaugeDownload(gaugeRef)
defineExpose({
    downloadEchart: () => {
        gaugeRef.value && dowloadGaugeEchart()
        chartCommon.value && chartCommon.value.downloadEchart()
    },
    downloadExcel: () => {
        gaugeRef.value && dowloadGaugeExcel()
        chartCommon.value && chartCommon.value.downloadExcel()
    }
})
watch(
    () => prop.options.ThemeOptions,
    (newVal, oldVal) => {
        if (JSON.stringify(newVal) !== JSON.stringify(oldVal)) {
            changeTheme(true)
        }
    }
)
const gagueheight = ref('')
const cloumsNum = ref<number>(5)
const row = ref<number>(0)
const showGague = ref<boolean>(false)
const setGaugeCloums = async () => {
    showGague.value = false
    await nextTick()
    if (!rootElement?.value?.clientWidth) {
        return
    }
    cloumsNum.value = 5
    let flag = true
    const contentWidth = rootElement.value.clientWidth
    const num = Object.keys(treeDataView.value).filter(ele => !hideChartSet(ele)).length
    while (flag) {
        const singleWidth = Math.floor(contentWidth / cloumsNum.value)
        if (singleWidth > 160) {
            flag = false
        } else {
            cloumsNum.value--
        }
        if (!cloumsNum.value) {
            flag = false
        }
    }
    if (cloumsNum.value > num) cloumsNum.value = num
    row.value = Math.ceil(num / cloumsNum.value)
    gagueheight.value = `${Math.floor(100 / row.value)}%`
    showGague.value = true
}
const getStyleGague = () => {
    // const num = index + 1
    // const widthProportion =
    //     Math.ceil(num / cloumsNum.value) === row.value
    //         ? Object.keys(treeDataView.value).length % cloumsNum.value || cloumsNum.value
    //         : cloumsNum.value
    // 最后一行的比例需要重新算
    return {
        height: gagueheight.value,
        width: `${Math.floor(100 / cloumsNum.value)}%`
    }
}
const gaugeSet = () => {
    prop.type === 'gauge' && setGaugeCloums()
}
const requestData = (bol: boolean) => {
    if (prop.dataViewList) {
        let data: {
            TreeDataView: TreeDataViewType
            GroupDataView: DataViewType[]
            GroupNames: string[]
        }
        if (prop.DataSourceOptions?.dataSoureUid === 'inside') {
            data = insideFormatData(
                prop.dataViewList,
                prop.DataSourceOptions.insideObj?.listSelected
            )
        } else {
            // 当为外部数据时必须有这些字段
            if (
                prop.DataSourceOptions?.dataSoureUid === 'externalData' &&
                !Object.keys(prop.DataSourceConfig).every(ele => prop.DataSourceConfig[ele])
            ) {
                return
            }
            data = groupData(prop.dataViewList, cloneDeep(prop.DataSourceConfig))
        }
        treeDataView.value = data.TreeDataView
        groupDataView.value = data.GroupDataView
        serieNames.value = data.GroupNames
        if (prop.edit && bol) setSerieNames(serieNames.value)
        gaugeSet()
    }
}
watch(
    () => prop.dataViewList,
    () => {
        requestData(true)
    },
    {
        immediate: true
    }
)
const hideChartSet = (serieName: string) => {
    const serieNameKey = encodeURIComponent(serieName)
    if (
        prop.options.ChartOptions?.chartValueMap &&
        prop.options.ChartOptions?.chartValueMap[serieNameKey]
    ) {
        const chartValueMap = prop.options.ChartOptions?.chartValueMap[serieNameKey]
        return chartValueMap.hide
    }
    return false
}
watch(
    () => prop.options.ChartOptions?.chartValueMap,
    () => {
        gaugeSet()
    }
)
onMounted(async () => {
    gaugeSet()
})
</script>

<template>
    <div ref="rootElement" class="wc-chart-echart chart" :class="prop.class">
        <wcChartEchartCommon
            v-if="['timeseries_panel', 'bar_chart', 'pie_chart'].includes(prop.type)"
            ref="chartCommon"
            :edit="prop.edit"
            :group-data-view="groupDataView"
            :options="prop.options"
            :tree-data-view="treeDataView"
            :type="prop.type"
        />
        <div v-else-if="prop.type === 'gauge'" class="chart wc-chart-echart-gauge-box">
            <template v-if="showGague">
                <template v-for="(serieName, index) in Object.keys(treeDataView)">
                    <wcChartEchartGauge
                        v-if="!hideChartSet(serieName)"
                        :key="index"
                        ref="gaugeRef"
                        :style="getStyleGague()"
                        :dataView="treeDataView[serieName]"
                        :name="serieName"
                        :edit="prop.edit"
                        :options="prop.options"
                    />
                </template>
            </template>
        </div>
    </div>
</template>

<style scoped>
.wc-chart-echart {
    width: 100%;
    height: 100%;
    box-sizing: border-box;
}
.wc-chart-echart .no-data {
    background: transparent;
}
.chart[hide='true'] {
    visibility: hidden;
}
.chart .tooltip {
    font-size: 12px;
}
.chart .tooltip .date {
    color: #7c7a7a;
}
.chart .tooltip .item {
    margin: 5px 2px;
    display: flex;
    justify-content: space-between;
}
.chart .tooltip .name {
    color: #8e8e8e;
}
.chart .tooltip .unit {
    color: #d0d0d0;
    margin-left: 3px;
}
.chart .tooltip .val-unit {
    margin-left: 10px;
}
.wc-chart-echart-gauge-box {
    display: block;
    flex-wrap: wrap;
    width: 100%;
    height: 100%;
    overflow: hidden;
}
.wc-chart-echart-gauge-box > .wc-chart-echart-gauge {
    display: inline-flex;
}
</style>
