<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import {
    ChartType,
    CurrentOptionsType,
    DataViewType,
    LegendOptionsType,
    ModelType,
    PlacementType,
    TreeDataViewType
} from '@/types'
import * as echarts from 'echarts'

interface Props {
    options: CurrentOptionsType
    groupDataView: DataViewType[]
    type: ModelType
    edit: boolean
    treeDataView: TreeDataViewType
}
const prop = defineProps<Props>()
import useLinebar from './echart/useLinebar'
import usePie from './echart/usePie'
import legendFigure from './echart/legendFigure.vue'
import useBaseOptions from './echart/useBaseOptions'
import * as themeColorObj from '@/themeColor'
import { DefaultIcon, legendDefault } from "@/defaultDefine"
import upSvg from './icons/upSvg.svg'
import downSvg from './icons/downSvg.svg'
import { ElIcon } from 'element-plus'
let getEchartConfig: {
    [x: string]: any
    setOptions: Function
} = {
    setOptions: Function
}
let key = ''
const changeType = () => {
    switch (prop.type) {
        case ChartType.Timeseries:
        case ChartType.Bar:
            getEchartConfig = useLinebar(prop)
            key = 'groupDataView'

            break
        case ChartType.Pie:
            getEchartConfig = usePie(prop)
            key = 'treeDataView'
            break
    }
}
changeType()
const chartElement = ref()
let echart: any

let resizeTimeOutHnd: any
const chartResize = () => {
    resizeTimeOutHnd && clearTimeout(resizeTimeOutHnd)
    resizeTimeOutHnd = setTimeout(() => {
        if (echart)
            echart.resize({
                animation: {
                    duration: 1000,
                    easing: 'cubicInOut'
                }
            })
    }, 0)
}
const iconColorList = ref<string[]>([])
// 变化echart
const { getBaseOptions } = useBaseOptions()
const changeEchart = (refreshData?) => {
    if (!echart) return
    const baseOptions = getBaseOptions(prop)
    const option = getEchartConfig.setOptions(baseOptions)
    const { chartValueMap } = prop.options.ChartOptions
    iconColorList.value = legendList.value.map(
        ele => chartValueMap[encodeURIComponent(ele.name)]?.color || ''
    )
    if (!refreshData) {
        echart.clear()
    }
    echart.setOption(option)
    chartResize()
}

watch(
    () => prop.type,
    () => {
        changeType()
        if (prop[key]) changeEchart()
    },
    { deep: true }
)
const legendList = ref<
    {
        displayName?: string
        hide?: boolean
        isClick?: boolean
        name: string
        color?: string
    }[]
>([])

const legendConfigObj = ref<LegendOptionsType>({})
const legendClick = item => {
    item.isClick = !item.isClick
    const baseOptions = getBaseOptions(prop)
    let option = getEchartConfig.setOptions(baseOptions)
    option = getEchartConfig.legendClick(legendList.value, option)
    echart.clear()
    echart.setOption(option)
}
const legendMouse = (obj, key) => {
    getEchartConfig?.legendMouse && getEchartConfig.legendMouse(obj, key, echart)
}
const lengdConfig = () => {
    if (
        ['bottom', 'top'].includes(legendConfigObj.value.placement) !==
        ['bottom', 'top'].includes(prop.options.LegendOptions.placement)
    ) {
        setLegendShow()
    }
    legendConfigObj.value = prop.options.LegendOptions
    legendConfigObj.value.placement = legendConfigObj.value.placement || legendDefault
    legendConfigObj.value.icon = legendConfigObj.value.icon || DefaultIcon
}
const getLegend = () => {
    const chartValueMap = prop.options.ChartOptions.chartValueMap
    legendList.value = prop.groupDataView.map(ele => ({
        name: ele.group,
        isClick: false,
        ...(chartValueMap[encodeURIComponent(ele.group)] || {})
    }))
    setLegendShow()
}
import html2canvas from 'html2canvas'
const domBox = ref()
// 下载echart图表
const downloadEchart = async () => {
    const link = document.createElement('a') // 创建一个a标签
    const canvas = await html2canvas(domBox.value)
    link.href = canvas.toDataURL('image/png')
    link.download = prop.type // 把a标签的download属性设置为filename
    link.target = '_blank' // 在新的浏览器窗口或标签页中打开链接
    link.click() // 模拟点击a标签，触发浏览器的下载功能
    link.remove() // 从DOM中删除a标签
}
defineExpose({
    downloadEchart,
    downloadExcel: getEchartConfig.downloadExcel
})
watch(
    () => prop[key],
    () => {
        if (prop[key]) getLegend(), changeEchart(true)
    }
)
watch(
    () => prop.options,
    () => {
        if (prop[key]) getLegend(), changeEchart()
        lengdConfig()
    }
)
const legendRef = ref()
const legendShow = ref(false)
const setLegendShow = async () => {
    await nextTick()
    legendShow.value =
        legendRef.value &&
        (['bottom', 'top'].includes(legendConfigObj.value.placement as string)
            ? legendRef.value.scrollWidth !== legendRef.value.clientWidth
            : legendRef.value.scrollHeight !== legendRef.value.clientHeight)
}

const scrollLegend = direction => {
    const leftKey = {
        bottom: 'left',
        top: 'left',
        right: 'top',
        left: 'top'
    }[legendConfigObj.value.placement as PlacementType]
    const rightKey = {
        bottom: 'right',
        top: 'right',
        right: 'bottom',
        left: 'bottom'
    }[legendConfigObj.value.placement as PlacementType]
    let num = 0
    const key = direction === 'left' ? leftKey : rightKey
    switch (key) {
        case 'right':
            num =
                legendRef.value.clientWidth *
                (legendRef.value.scrollLeft / legendRef.value.clientWidth + 1)
            break
        case 'left':
            num = legendRef.value.scrollLeft - legendRef.value.clientWidth
            break
        case 'bottom':
            num =
                legendRef.value.clientHeight *
                (legendRef.value.scrollTop / legendRef.value.clientHeight + 1)
            break
        case 'top':
            num = legendRef.value.scrollTop - legendRef.value.clientHeight
            break
    }
    legendRef.value.scrollTo({
        [['left', 'right'].includes(legendConfigObj.value.placement as string) ? 'top' : 'left']:
            num,
        behavior: 'smooth'
    })
}

onMounted(() => {
    if (!chartElement.value) return
    echarts.registerTheme('westeros', themeColorObj.westeros)
    echart = echarts.init(chartElement.value, 'westeros', {
        renderer: 'svg'
    })

    if (prop[key]) {
        getLegend()
        changeEchart()
        lengdConfig()
        // 编辑状态避免出现图表适配问题
        if (prop.edit) {
            setTimeout(() => {
                chartResize()
            }, 1000)
        }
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
    <div
        ref="domBox"
        class="echart-box"
        :class="{
            'legend-bot': legendConfigObj.placement === 'bottom',
            'legend-right': legendConfigObj.placement === 'right',
            'legend-left': legendConfigObj.placement === 'left',
            'legend-top': legendConfigObj.placement === 'top',
            'legend-absolute': legendConfigObj.placement === 'right' && prop.type === 'pie_chart'
        }"
    >
        <div class="wc-chart-echart-common" ref="chartElement"></div>
        <div v-if="legendConfigObj.visibility" class="echart-box-legend">
            <div
                class="legend-box"
                ref="legendRef"
                :class="legendShow ? 'top' : legendConfigObj.alignmentName"
                :style="{
                    width: legendShow ? 'calc(100% - 40px)' : '100%'
                }"
            >
                <p
                    v-for="(item, index) in legendList.filter(ele => !ele.hide)"
                    :key="item.name"
                    :class="{
                        click: item.isClick
                    }"
                    @mouseenter="legendMouse({ item, index }, 'enter')"
                    @mouseleave="legendMouse({ item, index }, 'leave')"
                    @click="legendClick(item)"
                >
                    <legend-figure
                        :icon="legendConfigObj.icon"
                        :iconColor="item?.color || iconColorList[index]"
                    ></legend-figure>
                    <span
                        :title="item.displayName || item.name"
                        :style="{
                            color: legendConfigObj.textColor ?? ''
                        }"
                        >{{ item.displayName || item.name }}</span
                    >
                </p>
            </div>
            <div v-if="legendShow" class="legend-scroll">
                <el-icon @click="scrollLegend('left')">
                    <img :src="upSvg" />
                </el-icon>
                <el-icon @click="scrollLegend('right')">
                    <img :src="downSvg" />
                </el-icon>
            </div>
        </div>
    </div>
</template>
<style scoped lang="scss">
.echart-box {
    width: 100%;
    height: 100%;
    display: flex;
    &.legend-bot {
        flex-direction: column;
    }
    &.legend-top {
        flex-direction: column-reverse;
    }
    &.legend-left {
        flex-direction: row-reverse;
    }
    &.legend-right,
    &.legend-left {
        & .echart-box-legend {
            max-width: 20%;
            & .legend-box {
                height: calc(100% - 20px);
                width: 100%;
                flex-direction: column;
            }
            & .legend-scroll {
                bottom: 0;
                top: auto;
                height: auto;
            }
        }
    }
    &.legend-top,
    &.legend-bot {
        & .legend-scroll {
            bottom: 5px;
            top: auto;
            height: auto;
            :deep(.el-icon) {
                transform: rotate(-90deg);
            }
        }
    }
    &.legend-top,
    &.legend-bot,
    &.legend-right,
    &.legend-left {
        & .echart-box-legend {
            & .legend-box {
                &.center {
                    justify-content: center;
                }
                &.top {
                    justify-content: flex-start;
                }
                &.bottom {
                    justify-content: flex-end;
                }
            }
        }
    }
}
.echart-box-legend {
    box-sizing: border-box;
    user-select: none;
    position: relative;
    .legend-box {
        display: flex;
        overflow: auto;
        padding: 10px 10px 0;
        position: relative;
        &::-webkit-scrollbar {
            display: none;
        }
        & > p {
            font-size: 12px;
            line-height: 12px;
            white-space: nowrap;
            cursor: pointer;
            position: relative;
            margin: 0px;
            margin-bottom: 10px;
            padding: 0 10px;
            color: #1b1d1f;
            &:not(:last-child) {
                margin-right: 30px;
            }
        }
        & > p.click {
            color: #c4c4c4;
        }
        & > p:hover > * {
            transform: scale(1.1);
            font-weight: bold;
        }
    }
    .legend-scroll {
        position: absolute;
        right: 0;
        top: 0;
        background-color: transparent;
        display: flex;
        height: 100%;
        align-items: center;
        :deep(.el-icon) {
            width: 20px;
            height: 20px;
        }
    }
}
.echart-box.legend-right .echart-box.legend-absolute .echart-box-legend {
    position: absolute;
    right: 0px;
    top: 0px;
}

.wc-chart-echart-common {
    flex: 1;
}
</style>
