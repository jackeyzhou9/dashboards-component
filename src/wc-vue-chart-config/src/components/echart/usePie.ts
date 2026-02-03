import { TreeDataViewStatistics } from '@/lib/common'
import useXlsx from '@/hook/useXlsx'
const usePie = prop => {
    const getValue = (list: any[]) => {
        return list[list.length - 1]._value
    }
    let saveOption: any = {}
    const pieConfigObj = {
        base: {},
        circle: {
            radius: ['40%', '70%'],
            itemStyle: {
                borderRadius: 10,
                borderColor: '#fff',
                borderWidth: 2
            }
        },
        doughnut: {
            radius: ['40%', '70%']
        },
        semi: {
            radius: ['40%', '70%'],
            center: ['50%', '70%'],
            startAngle: 180,
            endAngle: 360
        },
        gap: {
            radius: ['40%', '70%'],
            padAngle: 5,
            itemStyle: {
                borderRadius: 10
            }
        },
        rose: {
            radius: ['20%', '85%'],
            center: ['50%', '50%'],
            roseType: 'area',
            itemStyle: {
                borderRadius: 8
            }
        }
    }
    const setOptions = baseOptions => {
        const GraphStyles = prop.options.GraphStyles || {}
        const option = {
            ...baseOptions,

            tooltip: {
                ...baseOptions.tooltip,
                trigger: 'item'
            },
            series: [
                {
                    name: '',
                    type: 'pie',
                    label: {
                        show: GraphStyles.pieLabelShow,
                        position: GraphStyles.labelPosition,
                        formatter: data => {
                            return (
                                prop.options.ChartOptions.chartValueMap[
                                    encodeURIComponent(data.name)
                                ]?.displayName || data.name
                            )
                        }
                    },
                    emphasis: {
                        label: {
                            show: true,
                            fontSize: 12,
                            fontWeight: 'bold',
                            formatter: data => {
                                return (
                                    prop.options.ChartOptions.chartValueMap[
                                        encodeURIComponent(data.name)
                                    ]?.displayName || data.name
                                )
                            }
                        }
                    },
                    labelLine: {
                        show: GraphStyles.pieLabelLineShow
                    },
                    data: [],
                    ...(pieConfigObj[GraphStyles.pieType] || {})
                }
            ]
        }
        Object.keys(prop.treeDataView).forEach((serieName: string) => {
            const list = prop.treeDataView[serieName]?.list || []
            const value = getValue(list)
            const data: any = {
                value,
                name: serieName,
                displayName:
                    prop.options.ChartOptions.chartValueMap[encodeURIComponent(serieName)]
                        ?.displayName || '',
                itemStyle: {}
            }

            // ChartValueMap：映射的配置
            const serieNameKey = encodeURIComponent(serieName)
            if (
                prop.options.ChartOptions?.chartValueMap &&
                prop.options.ChartOptions?.chartValueMap[serieNameKey]
            ) {
                const chartValueMap = prop.options.ChartOptions?.chartValueMap[serieNameKey]

                if (chartValueMap) {
                    data.value = TreeDataViewStatistics[chartValueMap?.bindFunction || 'NONE'].call(
                        null,
                        prop.treeDataView[serieName]?.list || [],
                        prop.options?.DataSourceConfig?.valKey || undefined
                    ).value

                    if (chartValueMap.color) {
                        data.itemStyle!.color = chartValueMap.color
                    }
                    if (chartValueMap.hide) return
                }
            }

            option.series[0].data.push(data as never)
        })
        saveOption = option
        return option
    }
    const legendClick = (legendList, option) => {
        option.series[0].data.forEach(data => {
            const item = legendList.find(item => item.name === data.name)
            if (item && item.isClick) {
                data.value = null
            }
        })
        return option
    }
    const { createExcel } = useXlsx()
    const downloadExcel = () => {
        const excelData = [
            saveOption.series[0].data.map(ele => ele.displayName || ele.name),
            saveOption.series[0].data.map(ele => ele.value)
        ]
        createExcel({
            excelData,
            fileName: prop.type
        })
    }
    const legendMouse = ({ index }, key, echart) => {
        echart.dispatchAction({
            type: key === 'enter' ? 'highlight' : 'downplay',
            seriesIndex: 0,
            dataIndex: index
        })
    }
    return {
        setOptions,
        legendMouse,
        downloadExcel,
        legendClick
    }
}

export default usePie
