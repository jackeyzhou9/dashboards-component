<template>
    <div ref="rootElement" class="wc-chart-status">
        <div
            v-for="item in statusList"
            class="status-common"
            :class="getStatusclass(item.type, item.justifyContent)"
            :style="getStyleGague()"
            :key="item.statusIcon || item.value"
        >
            <div
                :style="{
                    'border-radius': `${item.bgRadius}px`,
                    paddingLeft: `${item.bgRadius * 0.2}px`,
                    paddingRight: `${item.bgRadius * 0.2}px`,
                    backgroundColor: item.bgColor
                }"
            >
                <el-image
                    v-show="!['noImg', 'onlyValue'].includes(item.type)"
                    :src="item?.statusIcon || statusDefault"
                    :style="
                        fontConfig.statusImgSize && !fontConfig.imgAaption
                            ? {
                                  width: `${fontConfig.statusImgSize}px`,
                                  height: `${fontConfig.statusImgSize}px`
                              }
                            : {}
                    "
                    fit="contain"
                />
                <p
                    :style="{
                        width: item.maxWidth,
                        maxWidth: item.maxWidth
                    }"
                >
                    <span
                        v-if="!['noName', 'onlyValue'].includes(item.type)"
                        class="status-name"
                        :style="{
                            color: item.titleColor || fontConfig.titleColor,
                            fontSize: `${fontConfig.titleFontSize}px`
                        }"
                        :title="`${item.name}`"
                        >{{ item.name }}</span
                    >
                    <span class="status-value" :title="`${item.value}${item.unit || ''}`">
                        <span
                            :style="{
                                color: item.color || fontConfig.valueColor,
                                fontSize: `${fontConfig.valueFontSize}px`
                            }"
                        >
                            {{ item.value }}
                        </span>
                        <span
                            v-if="item.unit && item.isUnit"
                            :style="{
                                color: item.unitColor || fontConfig.unitColor,
                                fontSize: `${fontConfig.unitFontSize}px`
                            }"
                            >{{ item.unit || '' }}</span
                        ></span
                    >
                </p>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ElImage } from 'element-plus'
import { watch, ref, onMounted } from 'vue'
import {
    ChartOptionsType,
    CurrentOptionsType,
    DataViewType,
    BaseOptionsType,
    TreeDataViewType,
    DataSourceType
} from '@/types'
import '@/statusCss.css'
import { TreeDataViewStatistics, groupData, insideFormatData } from '@/lib/common'
import { dayjs } from 'element-plus'
import {
    commonWarningFormat,
    fontSizeDefault,
    formatNumberRoundOff,
    justifyContentDefault,
    statusBgRadiusDefault,
    statusTypeDefault,
    titleColoreDefault,
    ValueColorDefault
} from "@/defaultDefine"
import statusDefault from '@/components/icons/statusDefault.svg'
import { acountCloums, getAmountFormat } from './common'
interface Props {
    options: CurrentOptionsType
    dataViewList: any[] | { [key: string]: any }
    DataSourceConfig?: DataSourceType
    edit: boolean
}
const prop = defineProps<Props>()
const rootElement = ref()

// status-bgRadius配置圆角属性
const getStatusclass = (key, justifyContent) => {
    let className = ''
    switch (key) {
        case 'base':
            className = 'status-common--base status-horizontal-justifyContent'
            break
        case 'vertical':
            className =
                'status-common--column  status-vertical-justifyContent  status-setSize-justifyContent'
            break
        case 'whiteVertical':
            className =
                'status-common--column status-common--white status-bgRadius status-vertical-justifyContent status-setSize-justifyContent'
            break
        case 'baseDeep':
            className =
                'status-common--base status-common--baseDeep status-horizontal-justifyContent status-bgRadius'
            break
        case 'noImg':
            className = 'status-common--base status-common--w90 status-vertical-justifyContent'
            break
        case 'onlyValue':
            className = 'status-common--w90 status-common--onlyValue status-vertical-justifyContent'
            break
        default:
            className = 'status-horizontal-justifyContent'
            break
    }
    className = `${className} ${justifyContent}`
    return className
}
const statusList = ref<
    {
        name: string
        type: string
        statusIcon: string
        justifyContent: string
        unit?: string
        color?: string
        titleColor?: string
        unitColor?: string
        bgColor?: string
        isUnit?: boolean
        value: number | string
        bgRadius: number
        maxWidth: string
    }[]
>([])
const getFont = (): BaseOptionsType => {
    return {
        titleFontSize: prop.options?.BaseOptions?.titleFontSize || fontSizeDefault,
        valueFontSize: prop.options?.BaseOptions?.valueFontSize || fontSizeDefault,
        unitFontSize: prop.options?.BaseOptions?.unitFontSize || fontSizeDefault,
        titleColor: prop.options?.BaseOptions?.titleColor || titleColoreDefault,
        valueColor: prop.options?.BaseOptions?.valueColor || ValueColorDefault,
        unitColor: prop.options?.BaseOptions?.unitColor || ValueColorDefault,
        imgAaption:
            prop.options?.BaseOptions?.imgAaption === undefined
                ? true
                : prop.options?.BaseOptions?.imgAaption,
        cloumsAaption:
            prop.options?.BaseOptions?.cloumsAaption === undefined
                ? true
                : prop.options?.BaseOptions?.cloumsAaption,
        statusImgSize: prop.options?.BaseOptions?.statusImgSize || 0,
        textAaption: prop.options?.BaseOptions?.textAaption ?? true,
        statusTextSize: prop.options?.BaseOptions?.statusTextSize ?? 0
    }
}
const fontConfig = ref<BaseOptionsType>(getFont())
const setData = bol => {
    fontConfig.value = getFont()
    statusList.value = []
    let data: {
        TreeDataView: TreeDataViewType
        GroupDataView: DataViewType[]
        GroupNames: string[]
    }
    if (prop.options.DataSourceOptions.dataSoureUid === 'inside') {
        data = insideFormatData(
            prop.dataViewList,
            prop.options.DataSourceOptions.insideObj?.listSelected
        )
    } else {
        data = groupData(prop.dataViewList, prop.DataSourceConfig)
    }
    const { TreeDataView, GroupNames } = data
    if (prop.edit && bol && GroupNames?.length) setSerieNames(GroupNames)
    Object.keys(TreeDataView)?.forEach((serieName: string) => {
        const serieNameKey = encodeURIComponent(serieName)
        const chartValueMap = prop.options.ChartOptions?.chartValueMap[serieNameKey]
        if (chartValueMap?.hide) {
            return
        }
        const list = TreeDataView[serieName]?.list || []

        // 取值方法
        const valueObj = TreeDataViewStatistics[chartValueMap?.bindFunction || 'NONE'].call(
            null,
            list,
            prop.DataSourceConfig.valKey
        )
        // 格式化小数点
        valueObj.value = formatNumberRoundOff(
            valueObj.value,
            chartValueMap?.decimal || 0,
            chartValueMap?.isRoundOff
        )

        const alertObj = alertFormat(
            chartValueMap?.alertList,
            valueObj.value,
            chartValueMap?.alertSetting
        )
        let maxWidth = fontConfig.value.textAaption ? '' : `${fontConfig.value.statusTextSize}%`
        // 文本区域优先使用独自配置的文本区域
        if (!(chartValueMap?.textAaption ?? true)) {
            maxWidth = `${chartValueMap?.statusTextSize}%`
        }
        if (chartValueMap?.internationalDataFormat) {
            valueObj.value = getAmountFormat(valueObj.value)
        }
        statusList.value.push({
            name: chartValueMap?.displayName || serieName,
            value: chartValueMap?.timeShow
                ? dayjs(valueObj.time).format('YYYY-MM-DD HH:mm')
                : `${alertObj.value || (valueObj.value ?? '--')} `,
            type: chartValueMap?.statusType || statusTypeDefault,
            justifyContent: chartValueMap?.justifyContent || justifyContentDefault,
            bgRadius: chartValueMap?.bgRadius ?? statusBgRadiusDefault,
            statusIcon: alertObj.statusIcon || chartValueMap?.statusIcon || '',
            unit: chartValueMap?.unit || '',
            color: alertObj?.color,
            titleColor: alertObj?.titleColor,
            unitColor: alertObj?.unitColor,
            isUnit: alertObj?.isUnit ?? true,
            bgColor: (alertObj?.bgColor || chartValueMap?.bgColor) ?? '',
            maxWidth: maxWidth
        })
    })
    setGaugeCloums()
}
const alertFormat = (list, currentValue, alertSetting) => {
    let obj:
        | {
              value?: string
              statusIcon?: string
              color?: string
              titleColor?: string
              unitColor?: string
              bgColor?: string
              isUnit?: boolean
          }
        | undefined = undefined
    if (alertSetting) {
        const alertObj = commonWarningFormat(list, currentValue) as {
            title?: string
            img?: string
            color?: string
            titleColor?: string
            unitColor?: string
            bgColor?: string
            isUnit?: boolean
        }
        obj = {
            value: alertObj?.title,
            statusIcon: alertObj?.img,
            color: alertObj?.color,
            titleColor: alertObj?.titleColor,
            unitColor: alertObj?.unitColor,
            bgColor: alertObj?.bgColor,
            isUnit: alertObj?.isUnit
        }
    }
    return (
        obj || {
            value: '',
            statusIcon: '',
            color: '',
            titleColor: '',
            unitColor: '',
            isUnit: true
        }
    )
}
const cloumsNum = ref<number>(5)
const row = ref<number>(0)
const statusHeight = ref('')
const setGaugeCloums = () => {
    const { sendRow, height, cloums } = acountCloums(rootElement, {
        cloums: prop.options?.BaseOptions?.statusCloums,
        cloumsAaption: fontConfig.value.cloumsAaption,
        total: statusList.value.length
    })
    row.value = sendRow
    cloumsNum.value = cloums
    statusHeight.value = `${height}%`
}
const getStyleGague = () => {
    // const num = index + 1
    // const widthProportion =
    //     Math.ceil(num / cloumsNum.value) === row.value
    //         ? Object.keys(treeDataView.value).length % cloumsNum.value || cloumsNum.value
    //         : cloumsNum.value
    // 最后一行的比例需要重新算
    return {
        height: statusHeight.value,
        width: `${Math.floor(100 / cloumsNum.value)}%`
    }
}
onMounted(() => {
    setGaugeCloums()
    // 选择目标元素
    const target = rootElement.value
    // 创建一个ResizeObserver实例并定义回调函数
    const resizeObserver = new ResizeObserver(() => {
        setGaugeCloums()
    })
    // 开始监听目标元素的尺寸变化
    resizeObserver.observe(target as HTMLElement)
})
interface Emits {
    (e: 'chartoptionschange', value: ChartOptionsType): void
}
const emit = defineEmits<Emits>()
// 设置 serviceName的别名
const setSerieNames = (keys: string[]) => {
    let ChartOptions = prop.options?.ChartOptions
    if (!ChartOptions) return
    ChartOptions = { ...ChartOptions }
    ChartOptions.serieNames = keys
    if (!keys.length) {
        ChartOptions.chartValueMap = {}
    }
    emit('chartoptionschange', {
        ...prop.options.ChartOptions,
        ...{ ChartOptions }
    })
}
watch(
    () => prop.dataViewList,
    () => {
        setData(true)
    },
    {
        immediate: true
    }
)

watch(
    () => prop.options.ChartOptions,
    () => {
        fontConfig.value = getFont()
        setData(false)
    },
    {
        deep: true
    }
)
</script>
<style scoped lang="scss">
.status-common .el-image__placeholder {
    background-color: transparent;
}
</style>
