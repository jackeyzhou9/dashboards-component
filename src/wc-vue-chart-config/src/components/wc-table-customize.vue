<template>
    <div
        ref="customizeTableId"
        class="wc-table-customize"
        :class="{
            'p-x-10px': edit
        }"
    >
        <div v-if="edit" class="m-y-10px">
            <a-button type="primary" @click="openEditTableConfig">{{ $t('editColumn') }}</a-button>
        </div>
        <div
            ref="tableCustomize"
            class="flex-1"
            :style="{
                width: '100%'
            }"
        ></div>
    </div>
    <a-modal v-model:open="modalOpen" width="345px">
        <template #title>
            <Separate :title="$t('addHeader')" :notButtomLine="true" />
        </template>
        <div class="content p-x-30px max-h-300px overflow-auto">
            <div
                v-for="(item, index) in modalTableConfig"
                :key="item.id"
                class="flex items-center mb-12px relative"
            >
                <span class="absolute z-2 left-10px">{{ index + 1 }}.</span>
                <a-input v-model:value="item.value" class="p-l-24px"></a-input>
                <i
                    class="iconfont icon-shanchu color-#C8CAD8 ml-10px"
                    @click="modalTableConfig.splice(index, 1)"
                ></i>
            </div>
        </div>
        <div class="p-x-30px">
            <div
                class="flex justify-center items-center rounded-[6px] h30px border-1px border-dashed border-[#E2E4F0] cursor-pointer [&:hover]-border-[#4166FF] [&:hover]-color-[#4166FF]"
                @click="addTableCol"
            >
                <i class="iconfont icon-tianjia text-12px mr-6px"></i>
                <span> {{ $t('addHeader') }} </span>
            </div>
        </div>
        <template #footer>
            <a-button @click="modalOpen = false">{{ $t('cancel') }}</a-button>
            <a-button type="primary" @click="tableChange">{{ $t('confirm') }}</a-button>
        </template>
    </a-modal>
</template>

<script setup lang="ts">
import { ListTable, themes } from '@visactor/vtable'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import usetableContent from './usetableContent'
import { createGroup } from '@visactor/vtable/es/vrender'
import { TypeName } from '@/wc-vue-chart-data-source/components/table/dataContent/components/useBase'
import { unsubscribeMqtt, subscribeMqtt, unsubscribeAll } from './useMqtt'
import { cloneDeep, debounce, isEqual } from 'lodash-es'
import useTranslate from '@/hook/useTranslate'
import Separate from '@/stubs'
import { v4 as uuidV4 } from 'uuid'
import { ChartValueMapType, TableOptionsType } from '@/types'
import { TableTextAlignDefault } from '@/wc-vue-chart-attribute/components/table-defines'
const { $t } = useTranslate()
interface Props {
    customTableConfig?: any
    header?: any
    serieNamesConfig?: string[]
    chartValueMap?: ChartValueMapType
    TableOptions?: TableOptionsType
    edit: boolean
}
const prop = defineProps<Props>()
interface Emits {
    (e: 'selectCurTableKey', value: string): void
    (e: 'setSerieName', value: string[]): void
    (e: 'setChartValueMap', value: ChartValueMapType): void
    (e: 'configChange', value: any): void
}
const emit = defineEmits<Emits>()
const tableInstance = ref()
const modalOpen = ref(false)
const {
    generateCheckBox,
    generateRadio,
    generateImg,
    generateProgressbar,
    generateButton,
    generateSwitch,
    generateText,
    restorePanel
} = usetableContent(tableInstance, {
    Subscribe: subscribeMqtt,
    Unsubscribe: unsubscribeMqtt,
    requestHeader: { ...prop.header, locale: localStorage.getItem('fusquare:locale') || 'en' },
    edit: prop.edit
})
const customizeConfig = ref<Record<string, any>>(prop.customTableConfig ?? {})
const selectCurTableKey = ref<{ row: number; id: number }>()
let isMyChange = false
let saveChartValueMap
watch(
    () => prop.chartValueMap,
    debounce(() => {
        if (isMyChange) {
            isMyChange = false
            return
        }
        if (isEqual(prop.chartValueMap, saveChartValueMap)) {
            return
        }
        saveChartValueMap = cloneDeep(prop.chartValueMap)
        createTable()
    }, 100)
)
let saveTableOptions
watch(
    () => prop.TableOptions,
    debounce(() => {
        if (isMyChange) {
            isMyChange = false
            return
        }
        if (isEqual(prop.TableOptions, saveTableOptions)) {
            return
        }
        saveTableOptions = cloneDeep(prop.TableOptions)
        createTable()
    }, 100)
)
watch(
    () => prop.customTableConfig,
    debounce(() => {
        // // 有改动的时候就可以。正常mqtt变化，没改动时就没办法改到mqtt，所以要判断是否数据一致
        if (isEqual(prop.customTableConfig, customizeConfig.value)) {
            return
        }
        customizeConfig.value = cloneDeep(prop.customTableConfig ?? {})
        if (tableInstance.value) {
            const selCol = selectCurTableKey.value?.id
                ? colTableConfig.value.findIndex(ele => ele.id === selectCurTableKey.value.id)
                : 0
            tableInstance.value.changeCellValue(selCol, selectCurTableKey.value?.row)
            setTimeout(() => {
                tableInstance.value.selectCell(selCol, selectCurTableKey.value?.row)
            }, 200)
        } else {
            selectCellTable(selectCurTableKey.value)
        }
    }, 100)
)
const tableCustomize = ref()
const customizeTableId = ref()
const fullData = ref([])
function createKey({ row, id }) {
    return `${row}:${id}`
}
function decodeKey(key) {
    const keyArr = key.split(':')
    return { row: keyArr?.[0], id: keyArr?.[1] }
}
const colTableConfig = ref([])
const getBorderConfig = ({ borderLineColor, borderLineWidth }) => ({
    borderColor: borderLineColor || '#fff',
    borderLineWidth: borderLineWidth ?? 1
})
const getChartValueMap = id => prop.chartValueMap?.[encodeURIComponent(id)]

const getCurTableConfig = ({ id, value }) => {
    let width: number | string = 'auto'
    const config = getChartValueMap(id)
    let title = config?.displayName || value
    if (config?.unit) {
        title = `${title}${config.unit}`
    }
    if (config && !config?.tableAaption) {
        width = config?.tableWidth || 'auto'
    }
    // 当前显示的数组
    const isShowList = colTableConfig.value.filter(k => !getChartValueMap(k.id)?.hide)
    // 有非自适应数组的时候，平均分剩下的宽度
    if (
        isShowList.some(k => !getChartValueMap(k.id)?.tableAaption) &&
        width === 'auto' &&
        tableCustomize.value
    ) {
        const tableAaptionList = isShowList.filter(k => !getChartValueMap(k.id)?.tableAaption)
        // 非自适应的宽度总和
        let tableAaptionNot = 0
        tableAaptionList.forEach(ele => {
            tableAaptionNot += getChartValueMap(ele.id)?.tableWidth ?? 0
        })

        width = Math.floor(
            (tableCustomize.value.clientWidth - tableAaptionNot) /
                (isShowList.length - tableAaptionList.length)
        )
        if (width < 80) {
            width = 100
        }
    }
    return { width, title, show: !config?.hide }
}
const baseOption = ({
    showScrollbar,
    textAlign,
    columnHeadTextColor,
    columnHeadBgColor,
    borderLineColor,
    borderLineWidth
}) => {
    return {
        clearDOM: true,
        defaultRowHeight: 'auto',
        columnResizeMode: prop.edit ? 'header' : 'none',
        autoFillWidth: colTableConfig.value
            .filter(k => getCurTableConfig(k).show)
            .every(k => getCurTableConfig(k)?.width === 'auto'),
        widthAdaptiveMode: 'all',
        menu: {
            contextMenuItems: prop.edit
                ? [
                      {
                          text: $t('addRowsUpwards'),
                          menuKey: 'addRowsUpwards'
                      },
                      {
                          text: $t('addRowsDown'),
                          menuKey: 'addRowsDown'
                      },
                      {
                          text: $t('deleteRow'),
                          menuKey: 'deleteRow'
                      },
                      {
                          text: $t('deleteColumn'),
                          menuKey: 'deleteColumn'
                      }
                  ]
                : []
        },
        // widthMode: adaptiveContentWidth ? 'adaptive' : 'standard',
        widthMode: 'standard',
        select: {
            disableHeaderSelect: true,
            disableSelect: !prop.edit
        },
        theme: {
            ...themes.default.DEFAULT,
            underlayBackgroundColor: 'transparent',
            defaultStyle: {
                ...themes.default.DEFAULT.defaultStyle,
                borderColor: '#fff',
                bgColor: 'rgba(0, 0, 0, 0)',
                color: '#000'
            },
            scrollStyle: {
                ...themes.default.DEFAULT.scrollStyle,
                visible: showScrollbar ? 'always' : 'none',
                hoverOn: true
            },
            headerStyle: {
                ...themes.default.DEFAULT.headerStyle,
                textAlign: textAlign || TableTextAlignDefault,
                color: columnHeadTextColor || '',
                bgColor: columnHeadBgColor || '',
                ...getBorderConfig({ borderLineColor, borderLineWidth })
            },
            selectionStyle: {
                cellBgColor: 'transparent',
                cellBorderStyle: 'dotted'
            }
        }
    }
}
const createTable = () => {
    if (!fullData.value.length) {
        return
    }
    if (tableInstance.value) {
        tableInstance.value.release()
    }

    const option = {
        ...baseOption(prop.TableOptions),
        records: fullData.value,
        columns: colTableConfig.value
            .filter(k => getCurTableConfig(k).show)
            .map(k => ({
                width: getCurTableConfig(k).width,
                // 其余值在这里返回可以了
                title: getCurTableConfig(k).title,
                cellType: 'text',
                customLayout: args => {
                    const { table, row, col, rect } = args
                    // eslint-disable-next-line prefer-const
                    let { height, width } = rect ?? table.getCellRect(col, row)
                    let container = createGroup({
                        height: height ?? 40, // 用于没设置内容时的高度
                        width,
                        display: 'flex',
                        alignItems: 'center'
                    })

                    const key = createKey({ row: args.row, id: k.id })
                    const curObj = customizeConfig.value?.[key] ?? {}
                    let curType = curObj?.type
                    const curConfig = curObj[curType]

                    // 设备状态可以选择文本和进度条
                    if (curType === TypeName.DeviceStatus && curConfig.statusType) {
                        curType =
                            curConfig.statusType === 'text' ? TypeName.Text : TypeName.Progressbar
                    }
                    switch (curType) {
                        case TypeName.ButtonType:
                            container = generateButton({ height, width, col }, curConfig, {
                                key
                            })
                            break
                        case TypeName.Progressbar:
                            container = generateProgressbar({ height, width, col }, curConfig, {
                                key
                            })
                            break
                        case TypeName.RadioType:
                            container = generateRadio({ height, width, table, col }, curConfig, {
                                key
                            })
                            break
                        case TypeName.ImageType:
                            container = generateImg({ height, width }, curConfig)
                            break
                        case TypeName.SwitchType:
                            container = generateSwitch({ height, width, col }, curConfig, {
                                key
                            })
                            break
                        case TypeName.Text:
                            container = generateText({ height, width, col }, curConfig, {
                                key
                            })
                            break
                        // 暂时未没用
                        case 'checkbox':
                            container = generateCheckBox({ height, width })
                            break
                    }
                    if (!container.attribute.fill) {
                        container.attribute.fill = 'rgba(249, 248, 250, 1)'
                    }
                    const textAlign =
                        {
                            left: 'flex-start',
                            right: 'flex-end',
                            center: 'center'
                        }?.[prop.TableOptions.textAlign] ?? 'flex-start'
                    container.setAttribute('justifyContent', textAlign)
                    container.setAttribute('height', container.attribute.height - 1)
                    container.setAttribute('width', container.attribute.width - 1)
                    container.setAttribute(
                        'lineWidth',
                        getBorderConfig(prop.TableOptions).borderLineWidth
                    )
                    container.setAttribute('stroke', getBorderConfig(prop.TableOptions).borderColor)
                    return {
                        rootContainer: container,
                        renderDefault: true
                    }
                }
            }))
    }
    // 创建 VTable 实例
    tableInstance.value = new ListTable(tableCustomize.value, option)

    // 单元格选中状态改变事件
    tableInstance.value.on(ListTable.EVENT_TYPE.SELECTED_CELL, e => {
        selectCurTableKey.value = {
            row: e.row,
            id: colTableConfig.value[e.col].id
        }
        emit('selectCurTableKey', createKey(selectCurTableKey.value))
    })
    tableInstance.value.on(ListTable.EVENT_TYPE.DROPDOWN_MENU_CLICK, items => {
        menuTableClick(items)
    })
    // 当鼠标点击到表格空白区域，所有选择单元格将被取消，会触发这个事件
    tableInstance.value.on(ListTable.EVENT_TYPE.SELECTED_CLEAR, () => {
        emit('selectCurTableKey', '')
    })
    prop.edit &&
        tableInstance.value?.on(ListTable.EVENT_TYPE.RESIZE_COLUMN_END, () => {
            setColsWidth()
        })
    prop.edit && setColsWidth()
}
// 删除已经不存的列的配置
const delColConfig = () => {
    const newCustomizeConfig = {}
    Object.keys(customizeConfig.value).forEach(ele => {
        if (colTableConfig.value.some(someEle => someEle.id === decodeKey(ele).id)) {
            newCustomizeConfig[ele] = cloneDeep(customizeConfig.value[ele])
        }
    })

    return newCustomizeConfig
}
const menuTableClick = async ({ menuKey, col, row }) => {
    let newCustomizeConfig = {}
    const reselectKey = cloneDeep(selectCurTableKey.value)
    switch (menuKey) {
        case 'addRowsUpwards':
        case 'addRowsDown': {
            const symbol = {
                addRowsUpwards: '>=',
                addRowsDown: '>'
            }[menuKey]
            // 本来就没有固定位置，所以只需要调整配置项的位置就可以了
            Object.keys(customizeConfig.value).forEach(ele => {
                let newRows = decodeKey(ele).row
                if (eval(`${+newRows}${symbol}${row}`)) {
                    newRows = +newRows + 1
                }
                newCustomizeConfig[
                    createKey({
                        ...decodeKey(ele),
                        row: newRows
                    })
                ] = customizeConfig.value[ele]
            })
            fullData.value.push({})
            reselectKey.row
            if (eval(`${+reselectKey.row}${symbol}${row}`)) {
                reselectKey.row = reselectKey.row + 1
            }
            break
        }
        case 'deleteRow': {
            // 本来就没有固定位置，所以只需要删除配置项的位置就可以了
            Object.keys(customizeConfig.value).forEach(ele => {
                const newRows = decodeKey(ele).row
                if (+newRows !== row) {
                    newCustomizeConfig[
                        createKey({
                            ...decodeKey(ele),
                            row: +newRows > row ? +newRows - 1 : +newRows
                        })
                    ] = customizeConfig.value[ele]
                }
            })
            fullData.value.pop()
            break
        }
        case 'deleteColumn':
            colTableConfig.value.splice(col, 1)
            newCustomizeConfig = delColConfig()
            emit('setSerieName', cloneDeep(colTableConfig.value))
            break
    }
    newCustomizeConfig['rowLength'] = fullData.value.length
    customizeConfig.value = newCustomizeConfig
    emit('configChange', customizeConfig.value)
    selectCellTable({ row: reselectKey.row, id: reselectKey.id })
}

// 侧面实现table配置变化之后表格更新，使用官方的方法（renderWithRecreateCells，updateColumns）滚动会卡顿，使用选中方法也能不能实现更新，但是可以重新加载表格并且无感到当前正在配置的单元格
const selectCellTable = ({ row = 1, id = null }) => {
    const col = id ? colTableConfig.value.findIndex(ele => ele.id === id) : 0
    setTimeout(() => {
        createTable()
        if (tableInstance.value) {
            tableInstance.value.selectCell(col, row)
        }
    }, 0)
}
const openEditTableConfig = () => {
    modalTableConfig.value = cloneDeep(colTableConfig.value)
    modalOpen.value = true
}
const modalTableConfig = ref([])
const addTableCol = () => {
    modalTableConfig.value.push({
        value: '',
        id: uuidV4()
    })
}
// 获取表格宽度
const setColsWidth = () => {
    if (!tableInstance.value) {
        return
    }
    // 保证新增的表头也能同步得到宽度
    setTimeout(() => {
        const chartValueMap = cloneDeep(prop.chartValueMap)
        Object.keys(chartValueMap).forEach(ele => {
            if (chartValueMap[ele]) {
                chartValueMap[ele].tableWidth = tableInstance.value?.getColWidth(
                    colTableConfig.value.findIndex(
                        findEle => encodeURIComponent(findEle.id) === ele
                    )
                )
            }
        })
        isMyChange = true
        emit('setChartValueMap', chartValueMap)
    }, 0)
}
// 确认更改配置
const tableChange = () => {
    colTableConfig.value = cloneDeep(modalTableConfig.value)
    customizeConfig.value = delColConfig()
    emit('configChange', customizeConfig.value)
    modalOpen.value = false
    if (!fullData.value?.length) {
        fullData.value.push({})
    }
    selectCellTable(selectCurTableKey.value ?? {})
    emit('setSerieName', cloneDeep(colTableConfig.value))
}
onMounted(() => {
    customizeTableId.value.addEventListener('click', restorePanel)
    let row = 0
    if (customizeConfig.value) {
        row =
            customizeConfig.value['rowLength'] ??
            (Math.max.apply(
                null,
                Object.keys(customizeConfig.value).map(ele => decodeKey(ele).row)
            ) ||
                0)

        fullData.value = Array.from({ length: row }, () => ({}))
    }
    colTableConfig.value =
        prop?.serieNamesConfig?.map(ele => ({
            id: ele.id,
            value: ele.value
        })) || []
    setTimeout(() => {
        createTable()
    }, 500)
})
onBeforeUnmount(() => {
    try {
        unsubscribeAll()
    } catch (_) {}
})
</script>
<style scoped lang="scss">
.wc-table-customize {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
}
</style>
