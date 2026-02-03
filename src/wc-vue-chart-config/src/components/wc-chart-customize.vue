<template>
    <div
        ref="rootElement"
        :style="{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-around',
            alignItems: 'center'
        }"
    >
        <div
            v-for="item in showList"
            :key="item"
            :style="getStyleGague(item)"
            style="display: flex; flex-direction: column; overflow: hidden"
        >
            <p
                v-if="customGraphConfig.displayTitle ?? true"
                class="customize-title"
                :title="itemConfig(item)?.displayName || item"
                :style="{
                    color: warningFormat(item).titleColor || customGraphConfig?.titleColor,
                    fontSize: `${returnConfig().titleFontSize}px`,
                    lineHeight: `${returnConfig().titleFontSize + 4}px`,
                    'text-align': returnConfig().justifyTitle
                }"
            >
                {{ itemConfig(item)?.displayName || item }}
            </p>
            <div
                class="customize"
                :style="{
                    height: `calc(100% - ${returnConfig().titleFontSize + 4}px)`
                }"
            >
                <div
                    class="customize-dec"
                    :class="customGraphConfig.justifyContent"
                    :style="{
                        width: !returnConfig().displayGraphic ? '100%' : '50%'
                    }"
                >
                    <div>
                        <el-image
                            v-if="returnConfig().displayIcon"
                            :src="returnImg(item)"
                            :style="
                                returnConfig().statusImgSize && !returnConfig().imgAaption
                                    ? {
                                          width: `${returnConfig().statusImgSize}px`,
                                          height: `${returnConfig().statusImgSize}px`
                                      }
                                    : {
                                          maxWidth: !returnConfig().displayGraphic ? '70%' : ' 50%',
                                          height: '100%'
                                      }
                            "
                            fit="contain"
                        />
                        <p>
                            <!-- 避免为0判断成false -->
                            <span
                                :style="{
                                    color:
                                        warningFormat(item).color || customGraphConfig?.valueColor,
                                    fontSize: `${returnConfig().contentFontSize}px`
                                }"
                            >
                                {{ `${warningFormat(item).title || ''}` || justShowVal(item) }}
                            </span>
                            <span
                                v-if="itemConfig(item)?.unit && warningFormat(item).isUnit"
                                :style="{
                                    color:
                                        warningFormat(item).unitColor ||
                                        customGraphConfig?.unitColor,
                                    fontSize: `${(customGraphConfig.contentFontSize ?? CusetomizeContentFontSize) - 2}px`
                                }"
                                >{{ itemConfig(item)?.unit }}</span
                            >
                        </p>
                    </div>
                </div>
                <div
                    :class="{
                        GraphicHide: !returnConfig().displayGraphic
                    }"
                    class="customize-chart"
                    :data-key="item"
                    ref="chartDom"
                ></div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import {
    ChartOptionsType,
    ChartType,
    DataSourceOptionsType,
    DataSourceType,
    DataViewType,
    GraphStylesType,
    TreeDataViewType
} from '@/types'
import light from './icons/light.svg'
import * as echarts from 'echarts'
import { DataViewStatistics, groupData } from '@/lib/common'
import {
    commonWarningFormat,
    CusetomizeBgColor,
    CusetomizeBgRadius,
    CusetomizeChartColor,
    CusetomizeContentFontSize,
    CusetomizeContentJustification,
    CusetomizeTitleFontSize,
    formatNumberRoundOff
} from "@/defaultDefine"
import { acountCloums, getAmountFormat } from './common'
import { cloneDeep } from 'lodash-es'
interface Props {
    GraphStyles: GraphStylesType
    ChartOptions?: ChartOptionsType
    dataViewList: any[] | { [key: string]: any }
    DataSourceOptions?: DataSourceOptionsType
    DataSourceConfig?: DataSourceType
    edit: boolean
}
const prop = defineProps<Props>()
const cloumsNum = ref<number>(2)
const row = ref<number>(0)
const rootElement = ref()
const statusHeight = ref('')
const myAcountCloums = async () => {
    await nextTick()
    const { sendRow, height, cloums } = acountCloums(
        rootElement,
        {
            cloums: customGraphConfig.value?.cloums,
            cloumsAaption: customGraphConfig.value?.cloumsAaption,
            total: showList.value.length
        },
        2
    )
    row.value = sendRow
    cloumsNum.value = cloums
    statusHeight.value = `calc(${height}% - 5px)`
}
const getStyleGague = item => {
    const fillBgType = warningFormat(item).fillBg?.type || customGraphConfig.value?.fillBg?.type
    const bgColorArr =
        warningFormat(item).fillBg?.color || customGraphConfig.value?.fillBg?.color || []
    // 最后一行的比例需要重新算
    const paddingSize = returnConfig().bgRadius - 20 < 12 ? 12 : returnConfig().bgRadius - 20
    return {
        height: statusHeight.value,
        width: `calc(${Math.floor(100 / cloumsNum.value)}% - 10px)`,
        background:
            fillBgType === 'gradient'
                ? `linear-gradient(to right, ${bgColorArr[0]}, ${bgColorArr[1] || bgColorArr[0]})`
                : bgColorArr[0] || CusetomizeBgColor,
        borderRadius: `${returnConfig().bgRadius}px`,
        // 最小是12px
        paddingLeft: `${paddingSize}px`,
        paddingRight: `${paddingSize}px`
    }
}
const chartDom = ref()
const echartObj = {}
const CartTypeMap: { [key: string]: string } = {
    timeseries_panel: 'line',
    bar_chart: 'bar'
}

const setEchart = async () => {
    await nextTick()
    if (!chartDom.value) {
        return
    }
    chartDom.value.forEach(element => {
        const axisConfig = () => {
            return {
                axisLine: {
                    show: false
                },
                // /网格线
                splitLine: {
                    // 坐标轴在grid区域中的分割线
                    show: false
                },
                axisLabel: {
                    // 坐标轴刻度标签
                    show: false
                }
            }
        }
        const key = element.attributes['data-key']?.value
        const dataKey = groupDataView.value.find(ele => ele.group === key)
        if (!echartObj[key]) {
            echartObj[key] = echarts.init(element, null, {
                renderer: 'svg'
            })
        }
        const colorArr =
            warningFormat(key).fillChart?.color || customGraphConfig.value?.fillChart?.color || []
        const fillCharType =
            warningFormat(key).fillChart?.type || customGraphConfig.value?.fillChart?.type
        const option = {
            xAxis: {
                type: 'category',
                boundaryGap: true,
                data: dataKey.columns,
                axisTick: {
                    show: false
                },
                ...axisConfig()
            },
            yAxis: {
                type: 'value',
                min: val => val.min,
                ...axisConfig()
            },
            grid: {
                left: '8%',
                right: '8%',
                bottom: customGraphConfig.value?.chartType === ChartType.Bar ? '5%' : '20%',
                top: '10%',
                containLabel: true
            },
            legend: {
                show: false
            },
            dataZoom: {
                type: 'inside', // 横向滑动条
                show: true,
                zoomLock: true,
                moveOnMouseMove: false,
                startValue: dataKey.values.length - 10, // 开始的条数
                endValue: dataKey.values.length // 结束的条数
            },
            series: [
                {
                    data: dataKey.values,
                    connectNulls: true,
                    type: CartTypeMap[customGraphConfig.value?.chartType || ChartType.Timeseries],
                    smooth: true,
                    showSymbol: false,
                    itemStyle: {
                        // 定义一个线性渐变色
                        color:
                            fillCharType === 'gradient'
                                ? new echarts.graphic.LinearGradient(
                                      0,
                                      CartTypeMap[customGraphConfig.value!.chartType] === 'line'
                                          ? 0
                                          : 1,
                                      CartTypeMap[customGraphConfig.value!.chartType] === 'line'
                                          ? 1
                                          : 0,
                                      0, // x1, y1, x2, y2 分别代表渐变起点和终点的位置，这里是从左到右
                                      [
                                          {
                                              offset: 0,
                                              color: colorArr[0]
                                          }, // 起点颜色
                                          { offset: 1, color: colorArr[1] || colorArr[0] } // 终点颜色
                                      ]
                                  )
                                : colorArr[0] || CusetomizeChartColor
                    }
                }
            ]
        }
        option && echartObj[key].setOption(option)
        // 避免进入编辑页面一开始无法获取正确宽度问题
        setTimeout(() => {
            echartObj[key].resize({
                animation: {
                    duration: 1000,
                    easing: 'cubicInOut'
                }
            })
        }, 200)
    })
}
const returnLastVal = key => {
    const val = DataViewStatistics[itemConfig(key)?.bindFunction || 'NONE'].call(
        null,
        groupDataView.value.find(ele => ele.group === key)
    )
    const chartObj = itemConfig(key)
    return formatNumberRoundOff(val, chartObj?.decimal ?? 0, chartObj?.isRoundOff)
}
// 警戒值计算
const warningFormat = key => {
    const val = returnLastVal(key)
    let obj: any = { isUnit: true }
    const commonColor = colorKey => {
        if (obj[colorKey]?.color && obj[colorKey]?.color.every(ele => !ele)) {
            obj[colorKey].color = ''
        }
    }
    if (itemConfig(key)?.alertSetting) {
        obj = commonWarningFormat(itemConfig(key)?.alertList || [], val || '') || {}
        obj.isUnit = Object.prototype.hasOwnProperty.call(obj, 'isUnit') ? obj.isUnit : true
        commonColor('fillBg')
        commonColor('fillChart')
    }
    return obj
}
const serieNames = ref<string[]>([])
const groupDataView = ref()
const customGraphConfig = computed(() => prop.GraphStyles.customGraph)
const chartValueMap = computed(() => prop?.ChartOptions?.chartValueMap || {})
const showList = computed(() => serieNames.value.filter(ele => !itemConfig(ele)?.hide))
const itemConfig = key => {
    return chartValueMap.value[encodeURIComponent(key)]
}
//
const formatData = () => {
    if (prop.dataViewList) {
        const data: {
            TreeDataView: TreeDataViewType
            GroupDataView: DataViewType[]
            GroupNames: string[]
        } = groupData(prop.dataViewList, cloneDeep(prop.DataSourceConfig))
        groupDataView.value = data.GroupDataView
        serieNames.value = data.GroupNames
        if (prop.edit) setSerieNames()
        myAcountCloums()
    }
}
const justShowVal = key => {
    const val = returnLastVal(key)
    return itemConfig(key)?.internationalDataFormat ? getAmountFormat(val) : val
}
interface Emits {
    (e: 'chartoptionschange', value: { ChartOptions: ChartOptionsType }): void
}
const emit = defineEmits<Emits>()
const setSerieNames = () => {
    let ChartOptions = prop?.ChartOptions
    if (!ChartOptions) return
    ChartOptions = { ...ChartOptions }
    ChartOptions.serieNames = serieNames.value || []
    if (!serieNames.value.length) {
        ChartOptions.chartValueMap = {}
    }
    emit('chartoptionschange', { ChartOptions })
}
const returnImg = key => {
    const img = itemConfig(key)?.picture ? itemConfig(key).picture : light
    return warningFormat(key).img || img
}
watch(
    () => prop.dataViewList,
    () => {
        init()
    }
)
watch(
    () => [prop.GraphStyles, prop.ChartOptions],
    async () => {
        myAcountCloums()
        setEchart()
    }
)
const returnConfig = () => {
    return {
        bgRadius: customGraphConfig.value.bgRadius ?? CusetomizeBgRadius,
        titleFontSize: customGraphConfig.value.titleFontSize ?? CusetomizeTitleFontSize,
        contentFontSize: customGraphConfig.value.contentFontSize ?? CusetomizeContentFontSize,
        displayTitle: customGraphConfig.value.displayTitle ?? true,
        displayGraphic: customGraphConfig.value.displayGraphic ?? true,
        displayIcon: customGraphConfig.value.displayIcon ?? true,
        statusImgSize: customGraphConfig.value.statusImgSize,
        imgAaption: customGraphConfig.value.imgAaption ?? false,
        justifyTitle: customGraphConfig.value.justifyTitle ?? CusetomizeContentJustification,
        justifyContent: customGraphConfig.value.justifyContent ?? CusetomizeContentJustification
    }
}
const init = async () => {
    formatData()
    setEchart()
}
onMounted(() => {
    init()
})
</script>
<style scoped lang="scss">
.customize {
    border-radius: 12px;
    padding: 6px 0;
    display: flex;
    box-sizing: border-box;
    overflow: hidden;
    &-title {
        overflow: hidden; // 超出的文本隐藏
        text-overflow: ellipsis; // 溢出用省略号显示
        white-space: nowrap; // 溢出不换行
        margin-bottom: 0;
    }
    &-dec {
        display: flex;
        flex-direction: column;
        font-size: 14px;
        width: 50%;
        height: 100%;
        overflow: hidden;
        > div {
            display: flex;
            align-items: center;
            height: 100%;
            > p {
                color: #1a1c41;
                margin: 0;
                overflow: hidden;
                margin-left: 6px;
                > span:last-child {
                    color: #7b8299;
                }
            }
        }
        &.left > div {
            justify-content: flex-start;
        }
        &.right > div {
            justify-content: flex-end;
        }
        &.center > div {
            justify-content: center;
        }
    }
    &-chart {
        width: 50%;
    }
}
.GraphicHide {
    display: none;
}
</style>
