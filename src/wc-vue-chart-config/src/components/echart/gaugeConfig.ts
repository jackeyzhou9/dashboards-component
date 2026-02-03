import { dayjs } from 'element-plus'
import { gaugeTypeDefault } from "@/defaultDefine"
import { getAmountFormat } from '../common'

const useGaugeConfig = (chartValueMap, data, minSize: number) => {
    const min = chartValueMap?.valueRange?.min || 0
    const max = chartValueMap?.valueRange?.max || 60
    const pointerColor = chartValueMap?.color
    let axisLineColor: [number, string][] = []
    // 是阶段颜色
    const flag = chartValueMap.gaugeType === 'stage' || chartValueMap.gaugeType === 'grade'
    const currentVale = +data[0].value
    const proportionValue = +data[0].value - min
    const rangeMax = max - min
    // 处理警戒值
    if (chartValueMap.markLineShow) {
        let markLineList = JSON.parse(
            JSON.stringify(chartValueMap.markLine.sort((a, b) => +a.yAxis - +b.yAxis))
        )
            .filter(ele => (+ele.yAxis <= currentVale || flag) && max > +ele.yAxis)
            .map(ele => ({
                ...ele,
                // 算数值当前在设置范围的占比比例
                yAxis: (+ele.yAxis - min) / rangeMax
            }))

        // 警戒值比例处理值为负数的情况 只留一个负数。
        const burdenList = markLineList.filter(ele => ele.yAxis < 0)
        if (burdenList[burdenList.length - 1]) {
            markLineList = markLineList.filter(ele => ele.yAxis >= 0)
            markLineList.unshift(burdenList[burdenList.length - 1])
        }

        // 当所有的警戒值数值都大于0.01时补充前面的颜色
        if (markLineList.every(ele => ele.yAxis > 0.01)) {
            markLineList.unshift({
                yAxis: 0,
                color: pointerColor
            })
        }
        // 补齐未设置配色
        // 计算警戒值
        markLineList = markLineList.map((ele, index) => ({
            ...ele,
            yAxis:
                markLineList.length - 1 === index
                    ? // 当属于stage/grade 类型，在最后一个数值 直接1，不属于这两个时在下方代码会补灰色阴影
                      proportionValue / max > 1 || flag
                        ? 1
                        : proportionValue / rangeMax
                    : markLineList[index + 1]?.yAxis
        }))

        // 处理线的颜色
        if (!flag) {
            // 当没有满足百分百的时候就添加一个阴影颜色
            markLineList.push({
                yAxis: 1,
                color: '#E6EBF8'
            })
        }
        // 生成颜色
        markLineList.forEach(ele => {
            axisLineColor.push([+ele.yAxis, ele.color])
        })
    } else {
        axisLineColor = [
            [+(proportionValue / rangeMax), pointerColor],
            // 为了补全阴影。如果两个都是1或者大于1，echart自动取第一个的color
            [1, '#E6EBF8']
        ]
    }
    const time = data[0].time
        ? dayjs(data[0].time).format(chartValueMap.timeFormat || 'YYYY-MM-DD HH:mm')
        : 0
    const sizeGet = (
        radiusObj: Record<number, string | number>,
        baseData: string | number = '70%'
    ) => {
        let radius = baseData
        Object.keys(radiusObj)
            .sort((a, b) => +a - +b)
            .forEach(ele => {
                if (minSize > +ele) {
                    radius = radiusObj[ele]
                }
            })
        return radius
    }
    const baseSeries = {
        type: 'gauge',
        min,
        max,
        title: {
            show: chartValueMap.gaugeTitleShow || false,
            fontSize: sizeGet({
                300: 14,
                200: 10,
                100: 8
            }),
            offsetCenter: [
                0,
                sizeGet({
                    300: '98%',
                    200: '92%',
                    100: '90%'
                })
            ],
            color: '#b2b2b2'
        },
        radius: '90%',
        data
    }
    const detailsSizeNormal = sizeGet({
        300: 12,
        200: 10,
        100: 8
    })
    const detailsOffcenter = sizeGet({
        300: '60%',
        200: '54%',
        100: '50%'
    })
    const detailsSizeBig = sizeGet({
        300: 20,
        200: 14,
        100: 10
    })
    const value = chartValueMap?.internationalDataFormat
        ? getAmountFormat(data[0].value)
        : data[0].value
    const formatDetails = `${value} ${chartValueMap.unit || ''}${chartValueMap.timeShow ? `\n${time}` : ''}`

    const typeObj = {
        base: [
            {
                // 指针
                pointer: {
                    width: 3,
                    itemStyle: {
                        color: 'auto'
                    }
                },
                // 进度阴影
                axisLine: {
                    lineStyle: {
                        width: 6,
                        color: axisLineColor
                    }
                },
                // 刻度标签。
                axisLabel: {
                    color: '#999',
                    distance: 8,
                    fontSize: 10
                },
                // 分钟刻度
                axisTick: {
                    length: 3,
                    lineStyle: {
                        width: 1,
                        color: '#999'
                    }
                },
                // 整数分钟刻度
                splitLine: {
                    length: 6,
                    lineStyle: {
                        width: 1,
                        color: '#585C6E'
                    }
                },
                detail: {
                    width: 60,
                    height: 16,
                    fontSize: detailsSizeNormal,
                    color: 'inherit',
                    backgroundColor: 'transparent',
                    borderRadius: 0,
                    offsetCenter: [0, detailsOffcenter],
                    formatter: formatDetails
                }
            }
        ],
        speed: [
            {
                itemStyle: {
                    color: pointerColor
                },
                pointer: {
                    width: 3,
                    itemStyle: {
                        color: 'auto'
                    }
                },
                // 进度阴影
                axisLine: {
                    lineStyle: {
                        width: 10,
                        color: axisLineColor
                    }
                },
                // 刻度标签。
                axisLabel: {
                    color: '#999',
                    fontSize: 10
                },
                // 分钟刻度
                axisTick: {
                    show: false
                },
                // 圆点
                anchor: {
                    show: true,
                    showAbove: true,
                    size: 10,
                    itemStyle: {
                        borderColor:
                            axisLineColor.length >= 2
                                ? axisLineColor[axisLineColor.length - 2][1]
                                : pointerColor,
                        borderWidth: 5
                    }
                },
                // 整数分钟刻度
                splitLine: {
                    length: 6,
                    lineStyle: {
                        width: 1,
                        color: '#585C6E'
                    }
                },
                detail: {
                    valueAnimation: true,
                    color: 'inherit',
                    fontSize: detailsSizeNormal,
                    formatter: formatDetails,
                    offsetCenter: [0, detailsOffcenter]
                }
            }
        ],
        stage: [
            {
                axisLine: {
                    lineStyle: {
                        width: 15,
                        color: axisLineColor
                    }
                },
                pointer: {
                    width: 3,
                    itemStyle: {
                        color: 'auto'
                    }
                },
                axisTick: {
                    distance: -15,
                    length: 8,
                    lineStyle: {
                        color: '#fff',
                        width: 2
                    }
                },
                splitLine: {
                    distance: -15,
                    length: 15,
                    lineStyle: {
                        color: '#fff',
                        width: 4
                    }
                },
                axisLabel: {
                    color: 'inherit',
                    distance: 25,
                    fontSize: 12
                },
                detail: {
                    fontSize: detailsSizeNormal,
                    valueAnimation: true,
                    formatter: formatDetails,
                    offsetCenter: [0, detailsOffcenter],
                    color: 'inherit'
                }
            }
        ],
        progress: [
            {
                startAngle: 180,
                endAngle: 0,
                center: ['50%', '60%'],
                title: {
                    ...baseSeries.title,
                    offsetCenter: [0, '72%']
                },
                pointer: {
                    icon: 'path://M2090.36389,615.30999 L2090.36389,615.30999 C2091.48372,615.30999 2092.40383,616.194028 2092.44859,617.312956 L2096.90698,728.755929 C2097.05155,732.369577 2094.2393,735.416212 2090.62566,735.56078 C2090.53845,735.564269 2090.45117,735.566014 2090.36389,735.566014 L2090.36389,735.566014 C2086.74736,735.566014 2083.81557,732.63423 2083.81557,729.017692 C2083.81557,728.930412 2083.81732,728.84314 2083.82081,728.755929 L2088.2792,617.312956 C2088.32396,616.194028 2089.24407,615.30999 2090.36389,615.30999 Z',
                    length: '65%',
                    width: 6,
                    offsetCenter: [0, '5%'],
                    itemStyle: {
                        color: 'atuo'
                    }
                },
                axisLine: {
                    roundCap: true,
                    lineStyle: {
                        width: 6,
                        color: axisLineColor
                    }
                },
                axisTick: {
                    splitNumber: 2,
                    lineStyle: {
                        width: 1,
                        color: '#999'
                    }
                },
                splitLine: {
                    length: 6,
                    lineStyle: {
                        width: 2,
                        color: '#999'
                    }
                },
                axisLabel: {
                    distance: 10,
                    color: '#999',
                    fontSize: 10
                },
                detail: {
                    fontSize: detailsSizeNormal,
                    valueAnimation: true,
                    formatter: formatDetails,
                    offsetCenter: [
                        0,
                        sizeGet({
                            300: '30%',
                            200: '32%',
                            100: '33%%'
                        })
                    ],
                    color: 'inherit'
                }
            }
        ],
        grade: [
            {
                startAngle: 180,
                endAngle: 0,
                radius: '90%',
                center: ['50%', '65%'],
                splitNumber: 8,
                axisLine: {
                    lineStyle: {
                        width: 6,
                        color: axisLineColor
                    }
                },
                title: {
                    ...baseSeries.title,
                    offsetCenter: [
                        0,
                        sizeGet({
                            300: '50%',
                            200: '45%',
                            100: '40%'
                        })
                    ]
                },
                pointer: {
                    icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z',
                    length: '8%',
                    width: 10,
                    offsetCenter: [0, '-60%'],
                    itemStyle: {
                        color: 'auto'
                    }
                },
                axisTick: {
                    length: 6,
                    lineStyle: {
                        color: 'auto',
                        width: 1
                    }
                },
                splitLine: {
                    length: 12,
                    lineStyle: {
                        color: 'auto',
                        width: 2
                    }
                },
                axisLabel: {
                    show: false
                },
                detail: {
                    fontSize: detailsSizeBig,
                    offsetCenter: [
                        0,
                        sizeGet({
                            300: '-10%',
                            200: '0%',
                            100: '0%'
                        })
                    ],
                    valueAnimation: true,
                    formatter: formatDetails,
                    color: 'inherit'
                }
            }
        ],
        temperature: [
            {
                radius: sizeGet({
                    370: '80%',
                    500: '85%',
                    700: '90%'
                }),
                startAngle: 200,
                endAngle: -20,
                center: ['50%', '55%'],
                title: {
                    ...baseSeries.title,
                    offsetCenter: [
                        0,
                        sizeGet({
                            300: '87%',
                            200: '70%',
                            100: '60%'
                        })
                    ]
                },
                pointer: {
                    show: false
                },
                axisLine: {
                    lineStyle: {
                        width: 10,
                        color: axisLineColor
                    }
                },
                axisTick: {
                    distance: -20,
                    splitNumber: 5,
                    lineStyle: {
                        width: 1,
                        color: '#999'
                    }
                },
                splitLine: {
                    distance: -24,
                    length: 8,
                    lineStyle: {
                        width: 2,
                        color: '#999'
                    }
                },
                axisLabel: {
                    distance: -14,
                    color: '#999',
                    fontSize: 12
                },
                anchor: {
                    show: false
                },
                detail: {
                    valueAnimation: true,
                    width: '60%',
                    borderRadius: 8,
                    offsetCenter: [
                        '4%',
                        sizeGet({
                            300: '-15%',
                            200: '-10%',
                            100: '-5%'
                        })
                    ],
                    fontSize: detailsSizeBig,
                    fontWeight: 'bolder',
                    formatter: formatDetails,
                    color: 'inherit'
                }
            }
        ]
    }
    const gaugeSeries = typeObj[chartValueMap.gaugeType || gaugeTypeDefault].map(ele => ({
        ...baseSeries,
        ...ele
    }))
    return {
        gaugeSeries
    }
}

export default useGaugeConfig
