import { ChartType, DataViewType } from '@/types'
import {
    AxleColorDefault,
    DefaultIcon,
    formatNumberRoundOff,
    lineTypeDefault,
    ValueColorDefault
} from "@/defaultDefine"
import useXlsx from '@/hook/useXlsx'
import { dayjs } from 'element-plus'
import { isValidTimeFormat } from '../common'
const useLinebar = prop => {
    const CartTypeMap: { [key: string]: string } = {
        timeseries_panel: 'line',
        bar_chart: 'bar'
    }
    let saveOption: any = {}
    let chartValueMap = {}

    const comAxleReturn = (axisKey, splitKey, labelKey, yUnit?) => ({
        // 坐标🧵轴线
        axisLine: {
            show: prop.options?.AxleOptions?.[axisKey].show ?? true,
            lineStyle: {
                color: prop.options?.AxleOptions?.[axisKey].color ?? AxleColorDefault
            }
        },
        // /网格线
        splitLine: {
            // 坐标轴在grid区域中的分割线
            show: prop.options?.AxleOptions?.[splitKey].show ?? false,
            lineStyle: {
                color: prop.options?.AxleOptions?.[splitKey].color ?? AxleColorDefault
            }
        },
        axisLabel: {
            // 坐标轴刻度标签
            show: prop.options?.AxleOptions?.[labelKey].show ?? true,
            color: prop.options?.AxleOptions?.[labelKey].color ?? ValueColorDefault,
            formatter: `{value} ${yUnit || ''}`
        }
    })
    const setOptions = baseOptions => {
        const configProp = prop.options
        const option: any = {
            ...baseOptions,
            tooltip: {
                ...baseOptions.tooltip,
                trigger: 'axis'
            },
            toolbox: {
                feature: {
                    dataZoom: {
                        show: configProp?.GraphStyles.displayToolbox ?? true,
                        yAxisIndex: 'none',
                        rangeMode: 'value'
                    }
                },
                top: -2,
                right: 30
            },
            grid: {
                left: '5%',
                right: '5%',
                bottom: '3%',
                top: '15%',
                containLabel: true
            },
            xAxis: {
                type: 'category',
                data: [],
                boundaryGap: true,
                ...comAxleReturn('xAxle', 'yAxleGridLine', 'xAxleCoordinates')
            },
            yAxis: [
                {
                    position: 'left',
                    alignTicks: true,
                    type: 'value',
                    max: configProp.AxleOptions?.yMax ?? null,
                    min: configProp.AxleOptions?.yMin ?? null,
                    ...comAxleReturn(
                        'yAxle',
                        'xAxleGridLine',
                        'yAxleCoordinates',
                        // y轴单位
                        configProp.DataOptions.yUnit
                    )
                }
            ],
            smooth: true, // 使线条平滑
            series: []
        }
        const visualMapOpen = configProp.DataOptions?.visualMap?.isOpen
        if (visualMapOpen) {
            option.visualMap = {
                top: 30,
                right: 5,
                pieces:
                    configProp.DataOptions?.visualMap?.areaList?.map(ele => {
                        const obj: {
                            color: string
                            gt?: number
                            lte?: number
                        } = {
                            color: ele.color
                        }
                        if (ele.start !== '') obj.gt = +ele.start
                        if (ele.end !== '') obj.lte = +ele.end
                        return obj
                    }) || [],
                outOfRange: {
                    color: '#999'
                }
            }
            // echart设定必须要连续的内容。当只有一个值当时候gt不能为空
            if (option.visualMap.pieces.length === 1) {
                option.visualMap.pieces[0].gt = option.visualMap.pieces[0]?.gt || 0
            }
        }
        const formatMarkLine = markObj => {
            const obj = {
                data: [
                    {
                        yAxis: markObj.yAxis
                    }
                ],
                lineStyle: {
                    color: markObj.color,
                    width: 1,
                    type: markObj.type
                }
            }
            return obj
        }
        const yAllOpen =
            configProp.ChartOptions?.serieNames?.length &&
            configProp.ChartOptions?.serieNames.every(
                ele => configProp.ChartOptions?.chartValueMap[encodeURIComponent(ele)]?.yOpen
            )
        // 设置series
        if (prop.groupDataView?.length) {
            const timeF = (val, rule) => {
                if (isValidTimeFormat(val)) {
                    return dayjs(val).format(rule) === 'Invalid Date'
                        ? val
                        : dayjs(val).format(rule)
                }
                return val
            }

            option.xAxis.data = prop.groupDataView[0].columns.map(ele =>
                timeF(ele, configProp.DataOptions?.timeFormat || 'YYYY-MM-DD HH:mm:ss')
            )
            // 当所有y轴都设置独立y轴。删除基础y轴
            if (yAllOpen) {
                option.yAxis = []
            }
            chartValueMap = configProp.ChartOptions?.chartValueMap
            const GraphStyles = configProp?.GraphStyles
            for (let i = 0; i < prop.groupDataView.length; i++) {
                const dataView: DataViewType = prop.groupDataView[i]
                const serieName: string = dataView.group
                const serie: any = {
                    name: serieName,
                    displayName: '',
                    type: CartTypeMap[prop.type],
                    connectNulls: true,
                    data: dataView.values.map(ele =>
                        formatNumberRoundOff(
                            ele,
                            configProp.DataOptions?.decimal,
                            configProp.DataOptions?.isRoundOff || false
                        )
                    ),
                    // 以下是bar(折线图)的配置
                    barWidth: 'auto',
                    barGap: '10%',
                    stack: '',
                    // 以下都是liner（线性图）的配置
                    showSymbol: GraphStyles.showSymbol || false,
                    symbolSize: GraphStyles.symbolSize || 1,
                    symbol: GraphStyles.symbol || DefaultIcon,
                    lineStyle: {
                        width: GraphStyles.graphWidth || 1,
                        type: GraphStyles.lineType || lineTypeDefault
                    },
                    itemStyle: {},
                    areaStyle: {
                        opacity: GraphStyles.fillOpacity || 0
                    },

                    // 是否显示阶级图
                    step: GraphStyles.interpolation === 'step',
                    smooth: GraphStyles.interpolation === 'smooth' ? true : false
                }

                // ChartValueMap：映射的配置
                const serieNameKey = encodeURIComponent(serieName)
                if (
                    configProp.ChartOptions?.chartValueMap &&
                    configProp.ChartOptions?.chartValueMap[serieNameKey]
                ) {
                    const chartValueMap = configProp.ChartOptions?.chartValueMap[serieNameKey]
                    // 改变图形线的类型
                    serie.type =
                        (chartValueMap?.chartType && CartTypeMap[chartValueMap.chartType]) ||
                        CartTypeMap[prop.type] ||
                        'line'
                    if (chartValueMap) {
                        if (chartValueMap.hide) continue
                        serie.displayName = chartValueMap.displayName || ''
                        // 线的颜色
                        if (chartValueMap.color && !visualMapOpen) {
                            serie.lineStyle!.color = chartValueMap.color
                            serie.itemStyle!.color = chartValueMap.color
                        }
                        // 设置警戒值
                        if (chartValueMap.markLineShow && chartValueMap.markLine) {
                            serie.markLine = formatMarkLine(chartValueMap?.markLine[0])
                        }
                        // 是否开启独立y轴
                        if (chartValueMap.yOpen) {
                            option.yAxis.push({
                                position: option.yAxis.length ? 'right' : 'left',
                                offset: option.yAxis.length ? 70 * (option.yAxis.length - 1) : 0,
                                alignTicks: true,
                                max: chartValueMap?.yMax ?? null,
                                min: chartValueMap?.yMin ?? null,
                                type: 'value',
                                ...comAxleReturn(
                                    'yAxle',
                                    'xAxleGridLine',
                                    'yAxleCoordinates',
                                    chartValueMap.yUnit
                                )
                            })
                            serie.yAxisIndex = option.yAxis.length - 1
                        }
                    }
                }
                // 是否堆叠
                if (GraphStyles.isTotal && CartTypeMap[ChartType.Bar] === serie.type) {
                    serie.stack = 'total'
                    serie.label = {
                        show: GraphStyles.isShowTotalLabel
                    }
                }
                option.series.push(serie)
            }
        }
        // 添加一条虚拟数据实全局警戒线
        option.series.length &&
            configProp.DataOptions?.markLineShow &&
            option.series.push({
                type: 'line',
                markLine: formatMarkLine(configProp.DataOptions?.markLine[0])
            })
        // 是否配置默认展示内容
        const isDisplayVolume =
            configProp.GraphStyles.dataVolume && !configProp.GraphStyles.isSelfAdaption
        const dataMaxLength = Math.max.apply(
            null,
            prop.groupDataView.map(ele => ele.values.length)
        )
        // 是否允许滚动缩放/x轴缩放图
        if (configProp.TooltipOptions.dataZoomOpen || configProp.TooltipOptions.xAxisZoom) {
            option.dataZoom = configProp.TooltipOptions?.dataZoom
            configProp.TooltipOptions.xAxisZoom ? (option.grid.bottom = '20%') : ''
            if (isDisplayVolume) {
                option.dataZoom.forEach(ele => {
                    delete ele.end
                    delete ele.start
                    ele.startValue = dataMaxLength - configProp.GraphStyles.dataVolume + 1
                    ele.endValue = dataMaxLength
                })
            }
        } else if (isDisplayVolume) {
            // 默认显示多少数据
            option.dataZoom = {
                type: 'inside', // 横向滑动条
                show: true,
                zoomLock: true,
                startValue: dataMaxLength - configProp.GraphStyles.dataVolume + 1, // 开始的条数
                endValue: dataMaxLength // 结束的条数
            }
        }

        // 超过3个开始缩短宽度
        if (option.yAxis.length >= 3) {
            option.grid.right = `${10 + (option.yAxis.length - 3)}%`
        }
        if (option.yAxis.length >= 6) {
            option.grid.right = `${20 + (option.yAxis.length - 3)}%`
        }
        saveOption = option
        return option
    }
    const { createExcel } = useXlsx()
    const downloadExcel = () => {
        const getConfig = key => {
            return chartValueMap[encodeURIComponent(key)]
        }
        const excelData = [
            [
                'Time',
                ...saveOption.series.map(
                    ele =>
                        `${ele.displayName || ele.name}${getConfig(ele.name)?.unit ? `（${getConfig(ele.name)?.unit}）` : ''}`
                )
            ]
        ]
        saveOption.xAxis.data.forEach((ele, index) => {
            excelData.push([ele, ...saveOption.series.map(mapE => mapE.data[index] || 0)])
        })
        createExcel({
            excelData,
            fileName: prop.type
        })
    }
    const legendClick = (legendList, option) => {
        option.series.forEach(ele => {
            const item = legendList.find(item => item.name === ele.name)
            if (item && item.isClick) {
                ele.data = []
            }
        })

        return option
    }
    return { setOptions, legendClick, downloadExcel }
}

export default useLinebar
