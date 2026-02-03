<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import {
    ChartValueMapType,
    CurrentOptionsType,
    DataSourceOptionsType,
    TableOptionsType
} from '@/types'
import useTable from '@/stubs'
import { PanelBaseInfoType } from '@/wc-vue-grid-style-sider/src/helpers/types'
import { dayjs, ElPagination } from 'element-plus'
import { cloneDeep, debounce } from 'lodash-es'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()
import useTableConfig from './useTableConfig'
import { CarouselAnimationPlugin } from '@visactor/vtable-plugins'
import { getAmountFormat } from './common'
const { formatConfig } = useTableConfig()
interface ColumnType {
    prop: string
    label: string
}
interface Props {
    class: string
    TableOptions?: TableOptionsType
    DataSourceOptions?: DataSourceOptionsType
    dataViewList: any[]
    total: number
    options: CurrentOptionsType
    edit?: boolean // 可否编辑
    isRquest: boolean
    isEditAttribute?: boolean
    baseInfo: PanelBaseInfoType | undefined | null
}
const prop = defineProps<Props>()
interface Emits {
    (e: 'configChange', value: TableOptionsType): void
    (e: 'changePage', value: string): void
    (e: 'setSerieName', value: string[]): void
    (e: 'setChartValueMap', value: ChartValueMapType): void
}
const emit = defineEmits<Emits>()
const tableColumns = ref<ColumnType[]>([])
const tableDataList = ref<any>([])
const tableContainer = ref()
const { formatTable, downloadTable } = useTable(tableContainer)

let isMyChange = false
watch(
    [() => prop.options.ChartOptions, () => prop.TableOptions],
    debounce(() => {
        // 自己修改的。无需重新操作
        if (isMyChange) {
            isMyChange = false
            return
        }
        transformData()
    }, 100)
)
watch(
    () => prop.dataViewList,
    () => {
        // 自己修改的。无需重新操作
        if (isMyChange) {
            isMyChange = false
            return
        }
        pageSize.value = prop.TableOptions?.pageSize
        rquestList()
    }
)
let copyData: any[] = []
const rquestList = async () => {
    if (isInside.value) {
        await getAlarmList()
    } else {
        await formatInfluxdb()
    }
    transformData()
}
const getOriginalData = (): { columns: ColumnType[]; list: any[] } => {
    if (!prop.dataViewList?.length) return { columns: [], list: [] }
    const firstData = Object.keys(prop.dataViewList[0])
    let keyList = firstData
    if (
        (Array.isArray(prop.options?.DataSourceConfig?.valKey) &&
            prop.options?.DataSourceConfig?.valKey.length) ||
        (!Array.isArray(prop.options?.DataSourceConfig?.valKey) &&
            prop.options?.DataSourceConfig?.valKey)
    ) {
        keyList = Array.isArray(prop.options?.DataSourceConfig?.valKey)
            ? prop.options?.DataSourceConfig?.valKey
            : [prop.options?.DataSourceConfig?.valKey]
    }
    const columns = keyList.map(k => ({ prop: k, label: k }))
    const list = [...cloneDeep(prop.dataViewList)]
    return { columns, list }
}
const getAlarmList = () => {
    const { chartValueMap } = prop.options.ChartOptions
    const getTrConfig = key => {
        return chartValueMap[encodeURIComponent(key)]
    }
    const tableKeyArr = prop.DataSourceOptions?.insideObj?.listSelected || []
    tableColumns.value = tableKeyArr
        .map(ele => ({ prop: ele.value, label: ele.label }))
        .filter(ele => !getTrConfig(ele.label)?.hide)
        .map(ele => ({
            ...ele,
            label: `${getTrConfig(ele.prop)?.displayName || ele.prop}${getTrConfig(ele.prop)?.unit ? `（${getTrConfig(ele.prop)?.unit}）` : ''}`
        }))
    emit(
        'setSerieName',
        tableKeyArr.map(ele => ele.value)
    )
    tableDataList.value = cloneDeep(prop.dataViewList)
    copyData = cloneDeep(prop.dataViewList)
}
const formatInfluxdb = () => {
    const { columns, list } = getOriginalData()
    emit(
        'setSerieName',
        columns.map(ele => ele.label)
    )
    tableColumns.value = columns
    tableDataList.value = list
    copyData = list
}
let ca
const clearTableAnimation = () => {
    if (ca) {
        ca.customDistRowFunction = () => ({ distRow: 1, animation: false })
        ca.pause()
    }
}
let oldTableInstance
const transformData = debounce(() => {
    if (!prop.dataViewList?.length) {
        tableColumns.value = []
        return
    }
    const { chartValueMap } = prop.options.ChartOptions
    if (
        tableDataList.value.length &&
        (tableDataList.value[0]._time || tableDataList.value[0].time)
    ) {
        const key = tableDataList.value[0].time ? 'time' : '_time'
        const timeFormat = prop.TableOptions?.timeFormat || 'YYYY-MM-DD HH:mm:ss'
        tableDataList.value = copyData.map(element => {
            const momenyKeys = Object.keys(element).filter(
                ele => chartValueMap?.[ele]?.internationalDataFormat
            )
            const obj = {
                ...element,
                [key]: dayjs(element[key]).format(timeFormat)
            }
            momenyKeys.forEach(keyItem => {
                obj[keyItem] = getAmountFormat(obj[keyItem])
            })
            return obj
        })
    }

    const { extensionConfig, normalTableOptions, pivotTableOptions } = formatConfig(
        prop,
        tableColumns.value
            .filter(ele => !chartValueMap[encodeURIComponent(ele.prop)]?.hide)
            .map(ele => ({
                ...ele,
                label: `${chartValueMap[encodeURIComponent(ele.prop)]?.displayName || ele.prop}${chartValueMap[encodeURIComponent(ele.prop)]?.unit ? `（${chartValueMap[encodeURIComponent(ele.prop)]?.unit}）` : ''}`
            })),
        cloneDeep(tableDataList.value)
    )
    if (oldTableInstance) {
        oldTableInstance.release && oldTableInstance.release()
        oldTableInstance = null
    }
    const tableInstance = formatTable(tableDataList.value, extensionConfig || [], {
        normalTableOptions,
        pivotTableOptions
    })
    oldTableInstance = tableInstance
    prop.edit && tableWidthSynchronous(extensionConfig, tableInstance)
    if (prop.TableOptions?.enableAutomaticScrolling) {
        clearTableAnimation()
        ca = new CarouselAnimationPlugin(tableInstance, {
            rowCount: prop.TableOptions?.rollingRows || 2,
            animationDelay: (prop.TableOptions?.rollingInterval ?? 1) * 1000,
            customDistRowFunction: args => {
                return {
                    distRow: args + (prop.TableOptions?.rollingRows || 2),
                    animation: true
                }
            },
            replaceScrollAction: false
        })
        ca.play()
    } else {
        clearTableAnimation()
    }
}, 500)
// 同步列宽
const tableWidthSynchronous = (extensionConfig, tableInstance) => {
    const isPivot = Object.keys(extensionConfig || {}).some(ele => extensionConfig[ele].length)
    // 获取每个键的列宽
    const setColsWidth = (len = 0) => {
        const widthObj = {}
        let cols = []
        if (isPivot) {
            cols = [...extensionConfig['rows'], ...extensionConfig['valueList']]

            // 透视表时，作为值的键会重复有多个宽度的设置
            const differ = (len - cols.length) / extensionConfig['valueList'].length
            if (differ > 0) {
                Array.from({ length: differ }).forEach(
                    () => (cols = [...cols, ...extensionConfig['valueList']])
                )
            }
        } else {
            cols = Object.keys(tableDataList.value?.[0] || {}).map(ele => ({
                key: ele
            }))
        }
        cols.forEach((ele, index) => {
            widthObj[ele.key] = tableInstance?.getColWidth(index)
        })
        if (isPivot) {
            extensionConfig['columns'].forEach(ele => {
                widthObj[ele.key] = extensionConfig['rows'].reduce(
                    (prev, cur) => prev + widthObj[cur.key],
                    0
                )
            })
        }
        return { widthObj, cols }
    }
    const { widthObj } = setColsWidth()
    emitTableWidth(widthObj)
    // 监听拖动调整列宽的事件
    tableInstance?.on('RESIZE_COLUMN_END'.toLocaleLowerCase(), params => {
        const { cols, widthObj } = setColsWidth(params.colWidths.length)
        if (isPivot) {
            const key = cols[params.col].key
            const widthVal = params.colWidths[params.col]
            //  当为透视表时，值的键会重复。将相同的键赋值相同的值
            cols.forEach((ele, index) => {
                if (ele.key === key && index !== params.col) {
                    tableInstance.setColWidth(index, widthVal)
                }
            })
            widthObj[key] = widthVal
        }
        emitTableWidth(widthObj)
    })
}
const emitTableWidth = widthObj => {
    const { chartValueMap } = prop.options.ChartOptions
    Object.keys(chartValueMap).forEach(ele => {
        if (chartValueMap[ele]) {
            chartValueMap[ele].tableWidth = widthObj[ele]
        }
    })
    isMyChange = true
    emit('setChartValueMap', chartValueMap)
}
// 是否属于内部数据
const isInside = computed(() => {
    return prop.DataSourceOptions?.dataSoureUid === 'inside'
})
const currentPage = ref<number>(1)
const pageSize = ref(prop.TableOptions!.pageSize)
const paginationChange = () => {
    emit('changePage', `${currentPage.value}`)
}
onMounted(async () => {
    await rquestList()
    transformData()
})
onUnmounted(() => {
    clearTableAnimation()
})
defineExpose({
    downloadExcel: () => {
        downloadTable(prop?.baseInfo?.name || 'list')
    }
})
</script>

<template>
    <div class="wc-chart-table" :class="prop.class">
        <template v-if="dataViewList.length">
            <div
                ref="tableContainer"
                :style="{
                    width: '100%',
                    height: isInside ? 'calc(100% - 32px)' : '100%'
                }"
            ></div>
            <el-pagination
                v-if="isInside"
                style="
                    background-color: #fff;
                    display: flex;
                    justify-content: flex-end;
                    border-top: none;
                    margin: 0 1px;
                "
                layout="prev, pager, next"
                :pageSize="pageSize"
                hide-on-single-page
                v-model:current-page="currentPage"
                :total="prop.total"
                @change="paginationChange"
            />
        </template>
        <div
            class="absolute top-0 left-0 w-[100%] h-[100%] flex flex-col justify-center items-center bg-[#fff]"
            v-else-if="(!dataViewList || !dataViewList.length) && !isRquest"
        >
            <img
                class="w50% h50% max-w-200px max-h-200px"
                src="../../../assets/nodata.svg"
                alt=""
            />
            <span class="text-[#1B1D1F] font-size-14px">{{ $t('noData') }}</span>
        </div>
    </div>
</template>
<style scoped>
.wc-chart-table {
    --el-color-primary: #4166ff;
}
</style>
