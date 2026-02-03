import { ref } from 'vue'
import * as echarts from 'echarts'
import * as themeColorObj from '@plugin/themeColor.ts'
import html2canvas from 'html2canvas'
import { ListTable } from '@visactor/vtable'
import { downloadExcel, exportVTableToExcel } from '@visactor/vtable-export'
import Worker from './echartWorker.ts?worker'
import { cloneDeep } from 'lodash'

export type SeriesType = {
    name: string
    data: number[]
    itemStyle: { color: string }
    unit?: string
}[]
const useEchart = echartElement => {
    let myEchart: echarts.EChartsType
    let myWorker: Worker | undefined = undefined
    const legendList = ref()
    let xAxisData: string[] = []
    let seriesData: SeriesType = []
    let currentType = ''

    const changeEchart = type => {
        currentType = type
        if (!echartElement.value) {
            return
        }
        const hideObj = {}
        legendList.value
            .filter(findEle => !findEle.isHide)
            .forEach(element => {
                hideObj[element.name] = element.isHide
            })
        const series = []
        seriesData.forEach(ele => {
            if (!hideObj[ele.name]?.isHide) {
                series.push({ type, showSymbol: false, connectNulls: true, ...ele })
            }
        })

        // 确保图例完全显示
        setTimeout(() => {
            echarts.registerTheme('westeros', themeColorObj.westeros)
            myEchart = echarts.init(echartElement.value, 'westeros')
            myEchart.clear()
            const option = {
                tooltip: {
                    trigger: 'axis',
                    confine: true,
                    formatter: (params: any) => {
                        return `
                            <div class="tooltip">
                                <div class="date">${params[0].axisValue}</div>
                                ${limtShow(params)
                                    .map(item => {
                                        return `
                                        <div style="margin: 5px 2px;display: flex;justify-content: space-between;">
                                            <div style="margin-right:10px">
                                                <i>${item.marker}</i>
                                                <span style="color: #8e8e8e;">${item.seriesName}</span>
                                            </div>
                                            <div style=" margin-left: 10px;">
                                                <span>${item.value ?? '--'}</span>
                                                <span style="color: #d0d0d0;margin-left: 1px;">${seriesData[item.seriesIndex]?.unit || ''}</span>
                                            </div>
                                        </div>
                                    `
                                    })
                                    .join('')}
                            </div>`
                    }
                },
                toolbox: {
                    feature: {
                        dataZoom: {
                            show: true,
                            yAxisIndex: 'none',
                            rangeMode: 'value'
                        }
                    }
                },
                grid: {
                    left: '8%',
                    right: '8%',
                    bottom: '3%',
                    top: '10%',
                    containLabel: true
                },
                xAxis: {
                    type: 'category',
                    data: xAxisData,
                    boundaryGap: type === 'bar'
                },
                yAxis: {
                    type: 'value'
                },
                series
            }
            myEchart.setOption(option)
        }, 0)
    }
    const formatEchart = (list, unitObj: { [key: string]: string }, dataSourceConfig?) => {
        return new Promise<void>(suc => {
            myWorker = new Worker()
            // 创建worker
            myWorker.postMessage({
                list: JSON.stringify(list),
                dataSourceConfig: JSON.stringify(dataSourceConfig ?? {})
            }) // 发送数据到worker

            myWorker.onmessage = e => {
                const { GroupNames, GroupDataView } = e.data
                // 处理worker返回的数据
                myWorker!.terminate()
                const data: SeriesType = []
                const colorList = themeColorObj.westeros.color
                legendList.value = GroupNames.map((ele, index) => ({
                    name: ele,
                    iconColor: colorList[index],
                    isHide: false
                }))
                xAxisData = GroupDataView.length ? GroupDataView[0].columns : []
                GroupDataView.map(ele => ({
                    ...ele,
                    unit: unitObj?.[ele.group]
                })).forEach((ele, index) => {
                    data.push({
                        name: ele.group,
                        data: ele.values,
                        unit: ele.unit,
                        itemStyle: {
                            color: colorList[index]
                        }
                    })
                })
                seriesData = data
                suc()
            }
        })
    }
    const legendClick = item => {
        item.isHide = !item.isHide
        changeEchart(currentType)
    }
    const exportEchart = async (domBox, name) => {
        const link = document.createElement('a') // 创建一个a标签
        const canvas = await html2canvas(domBox.value)
        link.href = canvas.toDataURL('image/png')
        link.download = name || currentType // 把a标签的download属性设置为filename
        link.target = '_blank' // 在新的浏览器窗口或标签页中打开链接
        link.click() // 模拟点击a标签，触发浏览器的下载功能
        link.remove() // 从DOM中删除a标签
    }
    const downloadData = async () => {
        // 创建一个div节点
        let div: HTMLDivElement | undefined = document.createElement('div')
        const tableInstance = new ListTable(div, {
            records: xAxisData.map((ele, index) => {
                const obj = {
                    time: ele
                }
                seriesData.forEach(forEle => (obj[forEle.name] = forEle.data[index] || ''))
                return obj
            }),
            columns: [{ name: 'time' }, ...seriesData].map(k => ({
                field: k.name,
                title: k.name,
                width: 'auto'
            }))
        })
        downloadExcel(await exportVTableToExcel(tableInstance), 'echartData')
        div = undefined
    }
    const limtShow = list => {
        return cloneDeep(list)?.splice(0, 30) ?? list
    }
    return {
        formatEchart,
        changeEchart,
        legendList,
        legendClick,
        exportEchart,
        downloadData,
        limtShow
    }
}

export default useEchart
