<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { CurrentOptionsType } from '@/types'
import * as echarts from 'echarts'

import { TreeDataViewStatistics } from '@/lib/common'

interface Props {
    options: CurrentOptionsType
    dataView: { list: any[] }
    name: string
    edit: boolean
}
const prop = defineProps<Props>()
const chartElement = ref()
let echart: any
let resizeTimeOutHnd: any
const chartResize = () => {
    resizeTimeOutHnd && clearTimeout(resizeTimeOutHnd)
    resizeTimeOutHnd = setTimeout(() => {
        if (echart) echart.resize()
    }, 60)
}
import useGaugeConfig from './echart/gaugeConfig'
import { formatNumberRoundOff } from "@/defaultDefine"
const excelDataObj = {
    name: '',
    value: 0
}
const setOptions = () => {
    const serieName = prop.name
    const serieNameKey = encodeURIComponent(serieName)
    const chartValueMap = prop.options.ChartOptions?.chartValueMap[serieNameKey] || {}
    const name = chartValueMap?.displayName || serieName
    const obj = TreeDataViewStatistics[chartValueMap?.bindFunction || 'NONE'].call(
        null,
        prop.dataView.list,
        prop.options?.DataSourceConfig?.valKey || undefined
    )
    let currentValue = obj.value
    const time = obj.time

    // 格式化小数点
    if (chartValueMap?.decimal) {
        currentValue = formatNumberRoundOff(
            currentValue,
            +chartValueMap.decimal,
            chartValueMap.isRoundOff
        )
    }
    const { gaugeSeries } = useGaugeConfig(
        chartValueMap,
        [
            {
                value: currentValue,
                // 显示别名
                name,
                time
            }
        ],
        Math.min(chartElement.value.clientHeight, chartElement.value.clientWidth)
    )

    // ChartValueMap：映射的配置
    const option: any = {
        series: gaugeSeries
    }
    excelDataObj.name = name
    excelDataObj.value = currentValue
    if (chartValueMap.hide) return
    if (!chartElement.value) return
    echart.clear()
    echart.setOption(option)
}

watch(
    [() => prop.dataView, () => prop.options],
    () => {
        if (prop.dataView) setOptions()
        chartResize()
    },
    { deep: true }
)
// 下载echart
const exportEchart = () => {
    return echart.getDataURL({
        type: 'png', // 或者 'jpeg'
        pixelRatio: 2, // 导出的图片分辨率比例
        backgroundColor: '#fff' // 导出的图片背景色，默认使用 option 里的 backgroundColor
    })
}
defineExpose({
    exportEchart,
    excelDataObj
})
onMounted(async () => {
    if (!chartElement.value) return
    echart = echarts.init(chartElement.value)
    if (prop.dataView) {
        setOptions()
        setTimeout(() => {
            chartResize()
        }, 300)
    }
    window.addEventListener('gridItemResize', chartResize)
    window.addEventListener('resize', chartResize)
})
onUnmounted(() => {
    window.removeEventListener('gridItemResize', chartResize)
    window.removeEventListener('resize', chartResize)
})
</script>

<template>
    <div class="wc-chart-echart-gauge" ref="chartElement"></div>
</template>
