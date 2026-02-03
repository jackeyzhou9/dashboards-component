import { ListTable, PivotTable, PivotTableConstructorOptions, TYPES } from '@visactor/vtable'
import { downloadExcel, exportVTableToExcel } from '@visactor/vtable-export'
import { ref } from 'vue'

const useTable = tableContainer => {
    const tableInstance = ref()
    const formatPivotTable = (fullData, tableConfig) => {
        const { rows, columns, valueList } = tableConfig
        const option = {
            records: fullData,
            autoFillWidth: true,
            maxFrozenWidth: 0,
            corner: {
                titleOnDimension: 'all'
            },
            dataConfig: {
                aggregationRules: Object.keys(fullData?.[0] || {}).map(ele => ({
                    indicatorKey: ele, // 指标名称
                    field: ele, // 指标依据字段
                    aggregationType: TYPES.AggregationType.NONE // 不做聚合 匹配到其中对应数据获取其对应field的值
                }))
            },
            rows:
                rows?.map(({ key }) => ({
                    dimensionKey: key,
                    title: key,
                    width: 'auto',
                    headerStyle: {
                        textStick: 'center',
                        textStickBaseOnAlign: true
                    }
                })) || [],
            columns:
                columns?.map(({ key }) => ({
                    dimensionKey: key,
                    title: key,
                    width: 'auto'
                })) || [],
            indicators:
                valueList?.map(({ key }) => ({
                    indicatorKey: key,
                    title: key,
                    width: 'auto'
                })) || []
        }
        return option
    }

    const formatListTable = fullData => {
        const option = {
            records: fullData,
            autoFillWidth: true,
            clearDOM: true,
            columns: Object.keys(fullData?.[0] || {}).map(k => ({
                width: 'auto',
                field: k,
                title: k
            }))
        }
        return option
    }
    const formatTable = (fullData, tableConfig, optionFormat?) => {
        if (!tableContainer?.value) {
            return
        }
        tableConfig = JSON.parse(JSON.stringify(tableConfig))
        if (Object.keys(tableConfig).some(ele => tableConfig[ele].length)) {
            let option = formatPivotTable(fullData, tableConfig)
            if (optionFormat?.pivotTableOptions) {
                option = optionFormat.pivotTableOptions(option)
            }
            tableInstance.value = new PivotTable(
                tableContainer.value,
                option as PivotTableConstructorOptions
            )
        } else {
            let option = formatListTable(fullData)
            if (optionFormat?.normalTableOptions) {
                option = optionFormat.normalTableOptions(option)
            }
            // 创建 VTable 实例
            tableInstance.value = new ListTable(tableContainer.value, option)
        }
        return tableInstance.value
    }
    const downloadTable = async name => {
        downloadExcel(await exportVTableToExcel(tableInstance.value), name || 'list')
    }
    return {
        formatTable,
        downloadTable,
        tableInstance
    }
}

export default useTable
