<template>
    <div class="echart-box legend-bot relative">
        <template v-if="rawData.length">
            <!-- 表格 -->
            <template v-if="props.type === InfluxChartCategory.Table">
                <div
                    class="px-11px py-12px flex"
                    :class="{
                        'justify-between': props.sqlForm && !props.TableMerging,
                        'justify-end': !(props.sqlForm && !props.TableMerging)
                    }"
                >
                    <div v-if="props.sqlForm && !props.TableMerging">
                        <a-button
                            v-for="item in props.sqlForm"
                            :key="item.uuid"
                            :type="item.uuid === queryId ? 'primary' : 'default'"
                            class="mr-10px"
                            @click="(queryId = item.uuid), changeOptions()"
                            >{{ item.name }}</a-button
                        >
                    </div>
                    <div>
                        <!-- 导出loading -->
                        <a-button
                            v-if="isExport"
                            class="bg-#E7ECFF border-transparent w34px mr-10px"
                            type="primary"
                            loading
                        />
                        <!-- 导出 -->
                        <a-button
                            v-else
                            class="bg-#E7ECFF border-transparent prevert w34px mr-10px"
                            @click="exportChart"
                        >
                            <img :src="exportSvg" />
                        </a-button>
                        <a-button
                            class="bg-#E7ECFF border-transparent prevert w34px"
                            @click="handleOpenModal"
                        >
                            <img :src="sortSvg" />
                        </a-button>
                    </div>
                    <RowColumnConversionModal
                        :openModal="openModal"
                        :rows="extensionConfig.rows"
                        :columns="extensionConfig.columns"
                        :valueList="extensionConfig.valueList"
                        :propertyList="propertyList"
                        @closeModal="openModal = false"
                        @handleOk="handleOk"
                    />
                </div>
                <div class="flex-1 pl-11px pr-11px w100% relative">
                    <div
                        ref="tableContainer"
                        :style="{
                            userSelect: 'none',
                            height: `calc(100%)`,
                            width: '100%'
                        }"
                    ></div>
                    <!-- 为空图 -->
                    <div
                        v-if="!tableCurrentList.length"
                        class="absolute top-0 left-0 w-[100%] h-[100%] flex justify-center items-center text-[#bcbcbc] text-80px font-bold bg-[#fff]"
                    >
                        No Data
                    </div>
                </div>
            </template>

            <!-- 图表 -->
            <template v-else>
                <div
                    ref="chartElement"
                    class="flex flex-col h-[calc(100%)] relative"
                    :class="{
                        'h-auto': isExport
                    }"
                >
                    <div v-if="changeChartH" class="flex-1" ref="echartElement"></div>
                    <div
                        class="echart-box-legend max-h-[20%]"
                        :class="{
                            'max-h-none': isExport
                        }"
                    >
                        <template v-for="item in limtShow(legendList)" :key="item.name">
                            <p
                                :class="{
                                    click: item.isHide
                                }"
                                @click="legendClick(item)"
                            >
                                <legend-figure icon="circle" :iconColor="item.iconColor" />
                                <span>{{ item.name }}</span>
                            </p>
                        </template>
                    </div>
                    <!-- 导出 -->
                    <img
                        v-if="!isNoExport"
                        class="absolute right-60px top-8px z-1 h16px cursor-pointer"
                        :src="exportIGray"
                        @click="exportChart"
                    />
                </div>
            </template>

            <!-- 加载中 -->
            <a-spin v-if="isLoading" class="absolute left-[50%] top-[50%] translate-[-50%,-50%]" />
        </template>

        <!-- 整体为空图 -->
        <div
            v-else
            class="absolute top-0 left-0 w-[100%] h-[100%] flex flex-col justify-center items-center bg-[transparent]"
        >
            <img src="./icon/nodata.svg" alt="" />
            <span class="text-[#1B1D1F] font-size-14px">{{ t('noData') }}</span>
        </div>
    </div>
</template>

<script setup lang="ts">
import legendFigure from './legendFigure.vue'
import { InfluxChartCategory, PorpertyObj, RanksType } from '../../helper/types'
import { ref, nextTick } from 'vue'
import { useI18n } from '@/toolkit/translate'
const { t } = useI18n()
import RowColumnConversionModal from './RowColumnConversionModal.vue'
import sortSvg from './icon/sort.svg'
import exportSvg from './icon/exportIcon.svg'
import exportIGray from './icon/exportIGray.svg'
const emit = defineEmits<{
    (e: 'changeRowColumn', value: RanksType | null, id: string): void
}>()
const props = defineProps<{
    type: InfluxChartCategory.Line | InfluxChartCategory.Bar | InfluxChartCategory.Table
    // 整合之后的原始数据
    rawData: unknown[]
    // 每个查询的数据
    queryListData: unknown[]
    //  查询语句表单
    sqlForm?: QueryListItem[]
    // 当前名称
    chartName?: string
    // 仅显示
    isOnlyShow?: boolean
    // 是否不需要导出
    isNoExport?: boolean
    // 表格合并数据显示
    TableMerging?: boolean
    // 图例名称的数组.单位
    i18nList?: { instructionName: string; i18n: string; unit?: string }[]
    // 是否有数据配置
    dataSourceConfig?: DataSourceType
}>()
const queryId = ref(props.sqlForm?.length ? props.sqlForm[0].uuid : '')
const extensionConfig = ref<RanksType>({})
watch(
    () => [props.sqlForm, queryId.value],
    () => {
        if (!queryId.value) {
            queryId.value = props.sqlForm?.length ? props.sqlForm[0].uuid : ''
        }
        extensionConfig.value =
            props.sqlForm?.find(ele => ele.uuid === queryId.value)?.extension || {}
    },
    {
        immediate: true
    }
)
// 表格内容
const tableContainer = ref()
import useTable from './hook/useTable'
const { formatTable, downloadTable } = useTable(tableContainer)
const chartElement = ref()
// echart 图表内容
const echartElement = ref()
import useEchart from './hook/useEchart'
import { QueryListItem } from '../QueryForm/helpers/types'
import { DataSourceType } from '@/types'
import { getPropertyListKeys } from '../../helper/utils'
const openModal = ref(false)

const { formatEchart, changeEchart, legendList, legendClick, exportEchart, limtShow } =
    useEchart(echartElement)
const isExport = ref(false)
const exportChart = async () => {
    isExport.value = true
    await nextTick()
    switch (props.type) {
        case InfluxChartCategory.Line:
        case InfluxChartCategory.Bar:
            exportEchart(chartElement, props.chartName)
            isExport.value = false
            break
        case InfluxChartCategory.Table:
            setTimeout(() => {
                downloadTable(props.chartName)
                isExport.value = false
            }, 0)
            break
    }
}
const isLoading = ref(false)
const tableCurrentList = computed(() => {
    return (
        (props.TableMerging
            ? props.rawData
            : (props.queryListData[
                  props.sqlForm?.findIndex(ele => ele.uuid === queryId.value) || 0
              ] as unknown[])) || []
    )
})
const changeChartH = ref(true)
const changeOptions = async () => {
    const rawData = props.rawData
    if (!rawData.length) return
    await nextTick()
    switch (props.type) {
        case InfluxChartCategory.Line:
        case InfluxChartCategory.Bar:
            {
                isLoading.value = true
                let _data = props.rawData
                const unitObj = {}
                if (props?.i18nList?.length) {
                    const i18nObj = {}
                    props.i18nList.forEach(element => {
                        i18nObj[element.instructionName] = element.i18n
                        unitObj[element.i18n] = element.unit || ''
                    })
                    _data = props.rawData.map((ele: any) => {
                        return {
                            ...ele,
                            i18n: i18nObj[ele._measurement] || ''
                        }
                    })
                }
                // 为了高度能正常显示
                changeChartH.value = false
                await nextTick()
                changeChartH.value = true
                await nextTick()
                formatEchart(_data, unitObj, props.dataSourceConfig).then(() => {
                    isLoading.value = false
                    changeEchart(props.type)
                })
            }
            break
        case InfluxChartCategory.Table:
            formatTable(
                props.isOnlyShow
                    ? props.rawData.filter(ele => ele?._value !== null)
                    : tableCurrentList.value,
                extensionConfig.value,
                {
                    normalTableOptions: option => {
                        if (
                            (Array.isArray(props.dataSourceConfig?.valKey) &&
                                props.dataSourceConfig?.valKey.length) ||
                            (!Array.isArray(props.dataSourceConfig?.valKey) &&
                                props.dataSourceConfig?.valKey)
                        ) {
                            const keyList = Array.isArray(props.dataSourceConfig?.valKey)
                                ? props.dataSourceConfig?.valKey
                                : [props.dataSourceConfig?.valKey]
                            option.columns = keyList.map(k => ({
                                width: 'auto',
                                field: k,
                                title: k
                            }))
                        }
                        return option
                    }
                }
            )
            break
    }
}
watch(() => props.rawData, changeOptions)
watch(() => props.type, changeOptions)
const propertyList = ref<PorpertyObj[]>([])
function handleOpenModal() {
    const list =
        props.queryListData?.[props.sqlForm?.findIndex(ele => ele.uuid === queryId.value) ?? 0] ??
        []
    let propertyListKeys = getPropertyListKeys(list)
    // 表格合并数据显示，key值需要拿到所有请求的key
    if (props.TableMerging) {
        Object.keys(props.queryListData).forEach(keys => {
            propertyListKeys.push(...getPropertyListKeys(props.queryListData[keys]))
        })
        propertyListKeys = [...new Set(propertyListKeys)]
    }

    Object.keys(extensionConfig.value).forEach(ele => {
        // 去掉之前选择。但是此次查询数据没有的字段
        // extensionConfig.value[ele] = extensionConfig.value[ele].filter(ele =>
        //     propertyListKeys.some(someEle => someEle === ele.key)
        // )
        // 筛选已用的字段
        propertyListKeys = propertyListKeys.filter(filterEle =>
            extensionConfig.value[ele].every(eve => eve.key !== filterEle)
        )
    })
    propertyList.value = propertyListKeys.map(ele => ({
        key: ele,
        type: 'string'
    }))
    openModal.value = true
}

function handleOk(_data) {
    extensionConfig.value = {
        rows: _data.rows,
        columns: _data.columns,
        valueList: _data.valueList
    }
    emit('changeRowColumn', extensionConfig.value, queryId.value)
    openModal.value = false
    changeOptions()
}
</script>
<style scoped lang="scss">
.echart-box {
    width: 100%;
    height: 100%;
    display: flex;
}
.echart-box.legend-bot {
    flex-direction: column;
}
.echart-box.legend-bot .echart-box-legend {
    display: flex;
    flex-wrap: wrap;
}
.echart-box-legend {
    overflow: auto;
    padding: 10px 10px 0;
    box-sizing: border-box;
    user-select: none;
}
.echart-box.legend-right .echart-box-legend {
    max-width: 20%;
}
.echart-box.legend-absolute .echart-box-legend {
    position: absolute;
    right: 0px;
    top: 0px;
}
.echart-box-legend > p {
    font-size: 12px;
    line-height: 12px;
    cursor: pointer;
    position: relative;
    margin: 0px;
    margin-bottom: 10px;
    padding-right: 30px;
    padding-left: 10px;
}
.echart-box-legend > p.click {
    color: #c4c4c4;
}
.echart-box-legend > p:hover > * {
    transform: scale(1.1);
    font-weight: bold;
}
</style>
