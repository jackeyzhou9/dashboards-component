<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import {
    AlertSetType,
    ChartOptionsType,
    FunctionOptions,
    GaugeBaseType,
    MarkLineType,
    StatusCustomType,
    ValueRangeType,
    ChartType
} from '@/types'
import {
    ElCollapse,
    ElCollapseItem,
    ElInput,
    ElSelect,
    ElOption,
    ElIcon,
    ElInputNumber
} from 'element-plus'
import { ArrowDownBold, ArrowRightBold } from '@element-plus/icons-vue'
import markLine from './general/markLine.vue'
import yUnit from './general/yUnit.vue'
import gaugeBase from './general/gaugeBase.vue'
import statusType from './general/statusType.vue'
import alertSet from './general/alertSet.vue'
import openBase from './general/openBase.vue'
import baseItem from './general/baseItem.vue'
import timeFormat from './general/timeFormat.vue'
import numberSet from './general/numberSet.vue'
import fillColor from './general/fillColor.vue'
import uploadImgComp from './general/uploadImg.vue'
import colorPicker from '@/wc-vue-grid-style-sider/components/colorPicker.vue'
import FakeInput from './general/FakeInput.vue'
import yMaxMin from './general/yMaxMin.vue'
interface Props {
    config?: string
    type?: string
}
const prop = defineProps<Props>()

import useTranslate from '@/hook/useTranslate'
import { cloneDeep, debounce } from 'lodash'
const { $t } = useTranslate()
interface Emits {
    (e: 'configChange', value: ChartOptionsType): void
}
const emit = defineEmits<Emits>()
const configObj = ref<ChartOptionsType>(
    JSON.parse(prop.config || 'null') || {
        serieNames: [],
        Overrides: []
    }
)
const rootElement = ref()
const isInside = name => {
    return configObj.value.chartValueMap[encodeURIComponent(name)].isInside
}
const activeName = ref(['panel'])
const emitConfigChange = () => {
    if (!configObj.value) return
    myChange = true
    emit('configChange', { ...configObj.value })
}
let myChange = false
watch(
    () => prop.config,
    () => {
        !myChange && setConfigObj()
        myChange = false
    }
)
const markLineChange = (config: MarkLineType, key) => {
    configObj.value.chartValueMap[key].markLineShow = config.markLineShow
    configObj.value.chartValueMap[key].markLine = config.markLine
    emitConfigChange()
}
const changeCommonType = (commonObj: StatusCustomType | AlertSetType | GaugeBaseType, key) => {
    configObj.value.chartValueMap[key] = {
        ...configObj.value.chartValueMap[key],
        ...commonObj
    }
    emitConfigChange()
}
// 由于旧版表格使用名称作为标识，现已改成字段名作为标识，才需暂时兼容老数据。24-10-28.后期可删
const alarmList = [
    {
        label: `${$t('task')}ID`,
        value: 'taskId'
    },
    {
        label: $t('name'),
        value: 'taskName'
    },
    {
        label: $t('position'),
        value: 'path'
    },
    {
        label: $t('triggerType'),
        value: 'triggerType'
    },
    {
        label: $t('tag'),
        value: 'tags'
    },
    {
        label: $t('expression'),
        value: 'expression'
    },
    {
        label: $t('executionState'),
        value: 'executionState'
    },
    {
        label: $t('processingState'),
        value: 'processStatus'
    }
]
const openObj = ref({})
const hideObj = ref({})
const isObject = computed(() => {
    return configObj.value.serieNames.every(
        ele => Object.prototype.toString.call(ele) === '[object Object]'
    )
})
const serieNamesList = computed(() => {
    return configObj.value.serieNames.map(ele => {
        if (Object.prototype.toString.call(ele) === '[object Object]') {
            return encodeURIComponent(ele.id)
        } else {
            return ele
        }
    })
})
const getTitle = key => {
    return isObject.value ? configObj.value.serieNames.find(ele => ele.id === key)?.value : key
}
const setConfigObj = debounce(() => {
    const oldSerieNames = cloneDeep(configObj.value.serieNames)
    configObj.value =
        JSON.parse(prop.config || 'null') ||
        ({
            serieNames: [],
            Overrides: [],
            chartValueMap: {}
        } as ChartOptionsType)
    let updataFlag = false
    configObj.value.serieNames.forEach((sendName, index) => {
        let key = encodeURIComponent(sendName)
        let name = sendName
        const serieNamesIsObj = Object.prototype.toString.call(sendName) === '[object Object]'
        // serieNames支持保存对象方便拓展
        if (serieNamesIsObj) {
            key = encodeURIComponent(sendName.id)
            name = sendName.value
        }
        let obj: Record<string, any> = configObj.value.chartValueMap[key] || {}
        // 为了serieNames为对象时，当他别名还是跟之前serieNames值一样时，他更新value值。别名也跟着更新
        if (
            serieNamesIsObj &&
            obj?.displayName === oldSerieNames?.find(ele => ele?.id === sendName.id)?.value &&
            obj?.displayName !== name
        ) {
            obj.displayName = name
            updataFlag = true
        }
        // 兼容老数据。24-10-28.后期可删
        if (
            prop.type === ChartType.TablePanel &&
            !Object.keys(obj).length &&
            alarmList.find(ele => ele.value === name)
        ) {
            obj =
                configObj.value.chartValueMap[
                    encodeURIComponent(alarmList.find(ele => ele.value === name)?.label || '')
                ] || {}
        }

        // 当table没有设置别名时设置一次
        if (prop.type === ChartType.TablePanel && alarmList.find(ele => ele.value === name)) {
            obj.displayName ? '' : (updataFlag = true)
            if (!Object.prototype.hasOwnProperty.call(obj, 'displayName')) {
                updataFlag = true
                obj.displayName = alarmList.find(ele => ele.value === name)?.label
            }
        }
        obj.yOpen = obj.yOpen || false
        configObj.value.chartValueMap[key] = {
            displayName: name,
            bindFunction: '',
            hide: false,
            color: '',
            unit: '',
            timeShow: false,
            timeFormat: 'YYYY-MM-DD HH:mm:ss',
            decimal: 0,
            tableAaption: true,
            tableWidth: 100,
            ...obj
        }

        if ([ChartType.Gauge].includes(prop.type as ChartType)) {
            configObj.value.chartValueMap[key].valueRange =
                configObj.value.chartValueMap[key].valueRange ||
                ({
                    min: 0,
                    max: 60
                } as ValueRangeType)
        } else {
            delete configObj.value.chartValueMap[key].valueRange
        }
        if (ChartType.Timeseries === prop.type || ChartType.Bar === prop.type) {
            configObj.value.chartValueMap[key].chartType =
                configObj.value.chartValueMap[key].chartType || prop.type
        }
        openObj.value[key] = Object.hasOwnProperty.call(openObj.value, key)
            ? openObj.value[key]
            : index < 50
        hideObj.value[key] = Object.hasOwnProperty.call(hideObj.value, key)
            ? hideObj.value[key]
            : configObj.value.chartValueMap[key].hide
    })
    // 当chartValueMap没数据的时候，但是这边已经生成了chartValueMap数据，就上报一次数据同步所有内容
    if (
        ((!Object.keys(JSON.parse(prop.config || 'null').chartValueMap ?? {}).length &&
            Object.keys(configObj.value.chartValueMap).length) ||
            Object.keys(JSON.parse(prop.config || 'null').chartValueMap ?? {}).length !==
                Object.keys(configObj.value.chartValueMap).length) &&
        !updataFlag
    ) {
        emitConfigChange()
    }
    updataFlag && emitConfigChange()
    const arr = [
        { value: ChartType.Timeseries, label: $t('lineChart') },
        { value: ChartType.Bar, label: $t('barChart') }
    ]
    chartTypeList.value = [
        ...arr.splice(
            arr.findIndex(ele => ele.value === prop.type),
            1
        ),
        ...arr
    ]
}, 200)
const changeHide = name => {
    const keyName = encodeURIComponent(name)
    hideObj.value[keyName] = !hideObj.value[keyName]
    configObj.value.chartValueMap[keyName].hide = hideObj.value[keyName]
    emitConfigChange()
}
const changeYLimit = (item, key) => {
    commonUpdata(item.yMax, key, 'yMax')
    commonUpdata(item.yMin, key, 'yMin')
}
const commonUpdata = (val, key, objKey) => {
    configObj.value.chartValueMap[key][objKey] = val
    emitConfigChange()
}
const retruneSendColorList = () => {
    const colorAlertObj = {
        [ChartType.TablePanel]: [
            {
                titleKey: 'background',
                colorKey: 'bgColor'
            },
            {
                titleKey: 'value',
                colorKey: 'color'
            }
        ],
        [ChartType.statusCustom]: [
            {
                titleKey: 'title',
                colorKey: 'titleColor'
            },
            {
                titleKey: 'value',
                colorKey: 'color'
            },
            {
                titleKey: 'background',
                colorKey: 'bgColor'
            },
            {
                titleKey: 'unit',
                colorKey: 'unitColor'
            }
        ]
    }
    return colorAlertObj[prop.type] || undefined
}
const chartTypeList = ref()
onMounted(() => {
    setConfigObj()
})
</script>
<style scoped>
.chart-options .list-columns > .item {
    background: #f6f8ff;
    padding: 10px 12px;
    margin: 16px 0px;
    border-radius: 5px;
}
.chart-options .list-columns .line {
    margin: 5px 0px;
}
.chart-options .list-columns .word {
    flex: 1;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    margin-left: 6px;
}
.chart-options .list-columns .item .ctr {
    flex: 1;
}
.chart-options .range-ctr {
    display: flex;
    justify-content: space-between;
}
.chart-options .range-ctr .space {
    margin: 0px 10px;
    display: flex;
    align-items: center;
}
.chart-options .el-collapse-item__content {
    padding-left: 0px;
}
.yAxis {
    display: flex;
    align-items: center;
}
.chart-options .range-ctr .el-input-group {
    width: 48%;
}
.chart-options .range-ctr .el-input-group:deep() .el-input__wrapper {
    flex: 1;
}
</style>
<template>
    <div class="chart-options" ref="rootElement">
        <el-collapse v-model="activeName">
            <el-collapse-item :title="$t('chartOption')" name="panel">
                <div class="list-columns" v-if="configObj.chartValueMap">
                    <div class="item" v-for="name in serieNamesList" :key="name">
                        <template v-if="configObj.chartValueMap[encodeURIComponent(name)]">
                            <div class="key-name box-middle">
                                <el-icon
                                    @click="
                                        openObj[encodeURIComponent(name)] =
                                            !openObj[encodeURIComponent(name)]
                                    "
                                    size="10"
                                >
                                    <ArrowDownBold v-if="openObj[encodeURIComponent(name)]" />
                                    <ArrowRightBold v-else />
                                </el-icon>
                                <div class="word" :title="name">{{ getTitle(name) }}</div>
                                <el-icon @click="changeHide(name)" size="10">
                                    <i
                                        class="iconfont icon-yincang"
                                        v-if="hideObj[encodeURIComponent(name)]"
                                    ></i>
                                    <i class="iconfont icon-xianshi" v-else></i>
                                </el-icon>
                            </div>
                            <template v-if="openObj[encodeURIComponent(name)]">
                                <div>
                                    <div class="common-head">
                                        <div class="name">{{ $t('alias') }}</div>
                                    </div>
                                    <FakeInput
                                        v-model="
                                            configObj.chartValueMap[encodeURIComponent(name)]
                                                .displayName
                                        "
                                        @blur="emitConfigChange"
                                        :placeholder="$t('inputAlias')"
                                    />
                                </div>
                                <div>
                                    <div class="common-head">
                                        <div class="name">{{ $t('unit') }}</div>
                                    </div>
                                    <FakeInput
                                        v-model:model-value="
                                            configObj.chartValueMap[encodeURIComponent(name)].unit
                                        "
                                        :placeholder="$t('inputUnit')"
                                        @blur="emitConfigChange"
                                    />
                                </div>
                                <base-item
                                    v-if="
                                        [
                                            ChartType.Gauge,
                                            ChartType.Pie,
                                            ChartType.statusCustom,
                                            ChartType.customChart
                                        ].includes(prop.type as ChartType) && !isInside(name)
                                    "
                                    titleKey="aggregationMethod"
                                >
                                    <el-select
                                        v-model:model-value="
                                            configObj.chartValueMap[encodeURIComponent(name)]
                                                .bindFunction
                                        "
                                        :placeholder="$t('selectMethod')"
                                        @change="emitConfigChange"
                                    >
                                        <el-option
                                            v-for="fun in FunctionOptions"
                                            :value="fun.value"
                                            :label="fun.label"
                                            :key="fun.value"
                                        ></el-option>
                                    </el-select>
                                </base-item>
                                <div
                                    v-if="
                                        configObj.chartValueMap[encodeURIComponent(name)].valueRange
                                    "
                                >
                                    <div class="common-head">
                                        <div class="name">{{ $t('range') }}</div>
                                    </div>
                                    <div class="range-ctr">
                                        <el-input
                                            type="number"
                                            v-model="
                                                configObj.chartValueMap[encodeURIComponent(name)]
                                                    .valueRange!.min
                                            "
                                            @change="emitConfigChange"
                                        >
                                            <template #prepend>Min</template>
                                        </el-input>
                                        <el-input
                                            type="number"
                                            v-model="
                                                configObj.chartValueMap[encodeURIComponent(name)]
                                                    .valueRange!.max
                                            "
                                            @change="emitConfigChange"
                                        >
                                            <template #prepend>max</template>
                                        </el-input>
                                    </div>
                                </div>
                                <gauge-base
                                    v-if="[ChartType.Gauge].includes(prop.type as ChartType)"
                                    :gaugeTitleShow="
                                        configObj.chartValueMap[encodeURIComponent(name)]
                                            .gaugeTitleShow
                                    "
                                    :gaugeType="
                                        configObj.chartValueMap[encodeURIComponent(name)].gaugeType
                                    "
                                    :decimal="
                                        configObj.chartValueMap[encodeURIComponent(name)].decimal
                                    "
                                    @gaugeConfig="
                                        changeCommonType($event, encodeURIComponent(name))
                                    "
                                ></gauge-base>
                                <status-type
                                    v-if="prop.type === ChartType.statusCustom"
                                    :statusType="
                                        configObj.chartValueMap[encodeURIComponent(name)].statusType
                                    "
                                    :statusIcon="
                                        configObj.chartValueMap[encodeURIComponent(name)].statusIcon
                                    "
                                    :bgRadius="
                                        configObj.chartValueMap[encodeURIComponent(name)].bgRadius
                                    "
                                    :justifyContent="
                                        configObj.chartValueMap[encodeURIComponent(name)]
                                            .justifyContent
                                    "
                                    :bgColor="
                                        configObj.chartValueMap[encodeURIComponent(name)].bgColor
                                    "
                                    :statusTextSize="
                                        configObj.chartValueMap[encodeURIComponent(name)]
                                            .statusTextSize
                                    "
                                    :textAaption="
                                        configObj.chartValueMap[encodeURIComponent(name)]
                                            .textAaption
                                    "
                                    @changeStatusType="
                                        changeCommonType($event, encodeURIComponent(name))
                                    "
                                ></status-type>

                                <template
                                    v-if="
                                        [ChartType.Gauge, ChartType].includes(
                                            prop.type as ChartType
                                        ) && !isInside(name)
                                    "
                                >
                                    <!-- 是否显示时间 -->
                                    <open-base
                                        v-model="
                                            configObj.chartValueMap[encodeURIComponent(name)]
                                                .timeShow
                                        "
                                        titleKey="time"
                                        @configChange="emitConfigChange"
                                    />
                                    <timeFormat
                                        v-if="
                                            configObj.chartValueMap[encodeURIComponent(name)]
                                                .timeShow
                                        "
                                        :timeFormat="
                                            configObj.chartValueMap[encodeURIComponent(name)]
                                                .timeFormat
                                        "
                                        @change="
                                            commonUpdata(
                                                $event,
                                                encodeURIComponent(name),
                                                'timeFormat'
                                            )
                                        "
                                    />
                                </template>
                                <template
                                    v-if="
                                        [
                                            ChartType.statusCustom,
                                            ChartType.Gauge,
                                            ChartType.customChart
                                        ].includes(prop.type as ChartType) && !isInside(name)
                                    "
                                >
                                    <numberSet
                                        titleKey="reserveDecimal"
                                        :defaultNumber="
                                            configObj.chartValueMap[encodeURIComponent(name)]
                                                .decimal
                                        "
                                        :defaultCheckedValue="
                                            configObj.chartValueMap[encodeURIComponent(name)]
                                                .isRoundOff
                                        "
                                        @getNumber="
                                            commonUpdata(
                                                $event,
                                                encodeURIComponent(name),
                                                'decimal'
                                            )
                                        "
                                        @getCheckedValue="
                                            commonUpdata(
                                                $event,
                                                encodeURIComponent(name),
                                                'isRoundOff'
                                            )
                                        "
                                    />
                                </template>
                                <div class="flex">
                                    <base-item
                                        v-if="
                                            [ChartType.Bar, ChartType.Timeseries].includes(
                                                prop.type as ChartType
                                            )
                                        "
                                        titleKey="graphicStyles"
                                        style="margin-right: 26px"
                                    >
                                        <el-segmented
                                            v-model="
                                                configObj.chartValueMap[encodeURIComponent(name)]
                                                    .chartType
                                            "
                                            :options="chartTypeList"
                                            @change="emitConfigChange"
                                        />
                                    </base-item>
                                    <base-item
                                        v-if="
                                            [
                                                ChartType.Bar,
                                                ChartType.Timeseries,
                                                ChartType.Pie,
                                                ChartType.Gauge
                                            ].includes(prop.type as ChartType)
                                        "
                                        titleKey="graphicColor"
                                    >
                                        <colorPicker
                                            v-model:model-value="
                                                configObj.chartValueMap[encodeURIComponent(name)]
                                                    .color
                                            "
                                            style="height: 34px; width: 34px"
                                            @change="emitConfigChange()"
                                        />
                                    </base-item>
                                </div>

                                <template
                                    v-if="
                                        [
                                            ChartType.Bar,
                                            ChartType.Timeseries,
                                            ChartType.Gauge
                                        ].includes(prop.type as ChartType)
                                    "
                                >
                                    <mark-line
                                        :titleKey="ChartType.Gauge ? 'warningValue' : 'warningLine'"
                                        :markLineShow="
                                            configObj.chartValueMap[encodeURIComponent(name)]
                                                ?.markLineShow
                                        "
                                        :markLine="
                                            configObj.chartValueMap[encodeURIComponent(name)]
                                                ?.markLine
                                        "
                                        :more="[ChartType.Gauge].includes(prop.type as ChartType)"
                                        :color="
                                            configObj.chartValueMap[encodeURIComponent(name)].color
                                        "
                                        @markLineChange="
                                            markLineChange($event, encodeURIComponent(name))
                                        "
                                    ></mark-line>
                                    <div v-if="ChartType.Gauge !== prop.type">
                                        <div class="yAxis">
                                            <open-base
                                                v-model="
                                                    configObj.chartValueMap[
                                                        encodeURIComponent(name)
                                                    ].yOpen
                                                "
                                                style="margin-right: 10px"
                                                titleKey="whetherThereAreMoreYAxes"
                                                @configChange="emitConfigChange"
                                            />
                                            <y-unit
                                                v-if="
                                                    configObj.chartValueMap[
                                                        encodeURIComponent(name)
                                                    ].yOpen
                                                "
                                                :sendUnit="
                                                    configObj!.chartValueMap[
                                                        encodeURIComponent(name)
                                                    ].yUnit || ''
                                                "
                                                @changeUnit="
                                                    commonUpdata(
                                                        $event,
                                                        encodeURIComponent(name),
                                                        'yUnit'
                                                    )
                                                "
                                            />
                                        </div>

                                        <yMaxMin
                                            v-if="
                                                configObj.chartValueMap[encodeURIComponent(name)]
                                                    .yOpen
                                            "
                                            :yMax="
                                                configObj.chartValueMap[encodeURIComponent(name)]
                                                    ?.yMax
                                            "
                                            :yMin="
                                                configObj.chartValueMap[encodeURIComponent(name)]
                                                    ?.yMin
                                            "
                                            @changeYLimit="
                                                changeYLimit($event, encodeURIComponent(name))
                                            "
                                        />
                                    </div>
                                </template>

                                <uploadImgComp
                                    v-if="[ChartType.customChart].includes(prop.type as ChartType)"
                                    :img="
                                        configObj!.chartValueMap[encodeURIComponent(name)]
                                            .picture || ''
                                    "
                                    @uploadImg="
                                        commonUpdata($event, encodeURIComponent(name), 'picture')
                                    "
                                />
                                <base-item
                                    v-if="
                                        [ChartType.TablePanel, ChartType.tableCustomize].includes(
                                            prop.type as ChartType
                                        )
                                    "
                                    titleKey="tableWidth"
                                >
                                    <div style="display: flex; align-items: center">
                                        <el-input-number
                                            v-model="
                                                configObj.chartValueMap[encodeURIComponent(name)]
                                                    .tableWidth
                                            "
                                            controls-position="right"
                                            style="width: 135px"
                                            :min="10"
                                            :disabled="
                                                configObj.chartValueMap[encodeURIComponent(name)]
                                                    .tableAaption
                                            "
                                            @change="emitConfigChange"
                                        />
                                        <el-checkbox
                                            v-model="
                                                configObj.chartValueMap[encodeURIComponent(name)]
                                                    .tableAaption
                                            "
                                            :label="$t('selfDdaption')"
                                            style="margin-left: 10px"
                                            @change="emitConfigChange"
                                        />
                                    </div>
                                </base-item>
                                <!-- 是否做金额处理 -->
                                <open-base
                                    v-model="
                                        configObj.chartValueMap[encodeURIComponent(name)]
                                            .internationalDataFormat
                                    "
                                    openType="open"
                                    titleKey="internationalDataFormat"
                                    @configChange="emitConfigChange"
                                />
                                <alert-set
                                    v-if="
                                        [
                                            ChartType.statusCustom,
                                            ChartType.TablePanel,
                                            ChartType.customChart
                                        ].includes(prop.type as ChartType)
                                    "
                                    :alertSetting="
                                        configObj.chartValueMap[encodeURIComponent(name)]
                                            ?.alertSetting || false
                                    "
                                    :alertList="
                                        configObj.chartValueMap[encodeURIComponent(name)]
                                            ?.alertList || []
                                    "
                                    :noUpload="
                                        [ChartType.TablePanel].includes(prop.type as ChartType)
                                    "
                                    :sendColorList="retruneSendColorList()"
                                    :hideUnit="prop.type === ChartType.TablePanel"
                                    style="margin-top: 10px"
                                    @changeAlertSet="
                                        changeCommonType($event, encodeURIComponent(name))
                                    "
                                >
                                    <template
                                        v-if="prop.type === ChartType.customChart"
                                        #default="{ item, changeConfigVal, index }"
                                    >
                                        <fillColor
                                            :fillObj="{
                                                fillChart: item.fillChart,
                                                fillBg: item.fillBg
                                            }"
                                            @changeConfig="changeConfigVal($event, index)"
                                        />
                                    </template>
                                </alert-set>
                            </template>
                        </template>
                    </div>
                </div>
            </el-collapse-item>
        </el-collapse>
    </div>
</template>
