<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { GraphStylesType, OptionType, ChartType } from '@/types'
import { ElCollapse, ElCollapseItem, ElSlider, ElSegmented, ElImage } from 'element-plus'
import openBase from './general/openBase.vue'
import pointSet from './general/pointSet.vue'
import numberSet from './general/numberSet.vue'
import customChartConfig from './customChartConfig.vue'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()
import { lineTypeDefault, pieTypeDefault, labelPositionDefault } from "@/defaultDefine"
interface Props {
    config?: string
    type: string
}
const prop = defineProps<Props>()

interface Emits {
    (e: 'configChange', value: GraphStylesType): void
}
const emit = defineEmits<Emits>()
const configObj = ref<GraphStylesType>(
    JSON.parse(prop.config || 'null') || {
        nterpolation: 'smooth',
        graphWidth: 1,
        fillOpacity: 1,
        isTotal: false,
        lineType: lineTypeDefault
    }
)
const lineTypeOptions: OptionType[] = [
    { value: 'solid', label: $t('solid') },
    { value: 'dashed', label: $t('dashed') },
    { value: 'dotted', label: $t('dotted') }
]
const interpolationOptions: OptionType[] = [
    {
        value: 'linear',
        label: `
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 28.5 20"
                    width="30"
                    height="16"
                    class="css-line-type"
                >
                    <circle cx="14.17" cy="2.67" r="2.67"></circle>
                    <circle cx="25.83" cy="17.33" r="2.67"></circle>
                    <rect
                        x="19.25"
                        y="-1.21"
                        width="1.5"
                        height="22.42"
                        transform="translate(-1.79 15.03) rotate(-39.57)"
                    ></rect>
                    <circle cx="2.67" cy="17.33" r="2.67"></circle>
                    <rect
                        x="-2.71"
                        y="9.25"
                        width="22.42"
                        height="1.5"
                        transform="translate(-4.62 10.18) rotate(-50.44)"
                    ></rect>
                </svg>
            `
    },
    {
        value: 'smooth',
        label: `
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 28.34 20"
                    width="30"
                    height="16"
                    class="css-line-type"
                >
                    <circle cx="14.17" cy="2.67" r="2.67"></circle>
                    <circle cx="2.67" cy="17.33" r="2.67"></circle>
                    <path d="M3.42,17.33H1.92c0-6.46,4.39-15.41,12.64-15.41v1.5C7.29,3.42,3.42,11.5,3.42,17.33Z"></path>
                    <circle cx="25.67" cy="17.33" r="2.67"></circle>
                    <path d="M26.42,17.33h-1.5c0-5.83-3.87-13.91-11.14-13.91V1.92C22,1.92,26.42,10.87,26.42,17.33Z"></path>
                </svg>
            `
    },
    {
        value: 'step',
        label: `
                    <svg
            width="21px"
            height="18px"
            viewBox="0 0 21 15"
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            class="css-line-type"
        >
            <circle id="椭圆形备份" cx="9.0980547" cy="2" r="2"></circle>
            <circle id="椭圆形" cx="9.0980547" cy="9" r="2"></circle>
            <circle id="椭圆形备份-2" cx="18.0980547" cy="9" r="2"></circle>
            <rect x="0.0980547" y="1.5" width="9" height="1" />
            <rect x="8.5980547" y="2" width="1" height="7" />
            <rect x="9.0980547" y="8.5" width="9" height="1" />
            <rect x="17.5980547" y="9" width="1" height="11" />
        </svg>`
    }
]
const emitConfigChange = () => {
    const newConfigObj: GraphStylesType = { ...configObj.value }
    emit('configChange', newConfigObj)
}
const activeName = ref(['graph_panel', ChartType.Pie, 'custom_chart'])
const updateAttribute = (value: any, attr: string) => {
    configObj.value![attr] = value
    emitConfigChange()
}
const emitPoint = config => {
    configObj.value = {
        ...configObj.value,
        ...config
    }
    emitConfigChange()
}
const widthConfig = {
    timeseries_panel: {
        max: 5,
        min: 1,
        step: 1,
        name: `${$t('lineWidth')} (px)`
    }
}
// const changePieType = () => {
//     const pieConfigObj = {
//         base: {},
//         circle: {
//             radius: ['40%', '70%'],
//             itemStyle: {
//                 borderRadius: 10,
//                 borderColor: '#fff',
//                 borderWidth: 2
//             }
//         },
//         doughnut: {
//             radius: ['40%', '70%']
//         },
//         semi: {
//             radius: ['40%', '70%'],
//             center: ['50%', '70%'],
//             startAngle: 180,
//             endAngle: 360
//         },
//         gap: {
//             radius: ['40%', '70%'],
//             padAngle: 5,
//             itemStyle: {
//                 borderRadius: 10
//             }
//         },
//         rose: {
//             radius: ['20%', '90%'],
//             center: ['50%', '50%'],
//             roseType: 'area',
//             itemStyle: {
//                 borderRadius: 8
//             }
//         }
//     }
//     configObj.value.pieConfig = pieConfigObj[configObj.value.pieType as string]
//     emitConfigChange()
// }
const pieTypeOptions = [
    {
        label: $t('base'),
        value: 'base'
    },
    {
        label: $t('circle'),
        value: 'circle'
    },
    {
        label: $t('doughnut'),
        value: 'doughnut'
    },
    {
        label: $t('semi'),
        value: 'semi'
    },
    {
        label: $t('gap'),
        value: 'gap'
    },
    {
        label: $t('rose'),
        value: 'rose'
    }
]
const GetTypeImg = key => {
    return new URL(`./pieImg/${key}.jpg`, import.meta.url).href
}
const labelPositionOtptions: OptionType[] = [
    { value: 'outside', label: $t('outside') },
    { value: 'inside', label: $t('inside') },
    { value: 'center', label: $t('center') }
]
watch(
    () => prop.config,
    () => {
        setConfigObj()
    }
)
const setConfigObj = () => {
    configObj.value =
        JSON.parse(prop.config || 'null') ||
        ({
            nterpolation: 'smooth',
            graphWidth: 1,
            lineColor: '',
            fillOpacity: 1,
            fillColor: ''
        } as GraphStylesType)
    configObj.value.lineType = configObj.value.lineType || lineTypeDefault
    configObj.value.pieType = configObj.value.pieType || pieTypeDefault
    configObj.value.labelPosition = configObj.value.labelPosition || labelPositionDefault
    configObj.value.pieLabelShow = configObj.value.pieLabelShow || false
    configObj.value.pieLabelLineShow = configObj.value.pieLabelLineShow || false
    configObj.value.isTotal = configObj.value.isTotal || false
    configObj.value.isSelfAdaption = Object.hasOwnProperty.call(configObj.value, 'isSelfAdaption')
        ? configObj.value.isSelfAdaption
        : true
    configObj.value.dataVolume = configObj.value.dataVolume || 0
    configObj.value.displayToolbox = configObj.value.displayToolbox ?? true
}
const getNumber = dataVolume => {
    configObj.value.dataVolume = dataVolume
    emitConfigChange()
}
const getRoundOff = isSelfAdaption => {
    configObj.value.isSelfAdaption = isSelfAdaption
    emitConfigChange()
}

const getCustomConfig = config => {
    configObj.value = {
        ...configObj.value,
        customGraph: config
    }
    emitConfigChange()
}
onMounted(() => {
    setConfigObj()
})
</script>
<template>
    <div class="graph-styles-options">
        <el-collapse v-model="activeName">
            <el-collapse-item
                v-if="[ChartType.Timeseries, ChartType.Bar].includes(type as ChartType)"
                :title="$t('graphicStyles')"
                name="graph_panel"
            >
                <numberSet
                    titleKey="displayDataVolume"
                    checkLabel="selfAdaption"
                    islockNumber
                    :config="{
                        min: 1,
                        max: 100
                    }"
                    :defaultNumber="configObj.dataVolume"
                    :defaultCheckedValue="configObj.isSelfAdaption"
                    @getNumber="getNumber"
                    @getCheckedValue="getRoundOff"
                />
                <template v-if="[ChartType.Timeseries].includes(type as ChartType)">
                    <div class="common-item">
                        <div class="common-head">
                            <div class="name">{{ $t('anchorType') }}</div>
                        </div>
                        <el-segmented
                            v-model="configObj.interpolation"
                            :options="interpolationOptions"
                            @change="(val: any): void => updateAttribute(val, 'interpolation')"
                        >
                            <template #default="{ item }">
                                <i class="icon" v-html="item.label"></i>
                            </template>
                        </el-segmented>
                    </div>
                    <div class="common-item">
                        <div class="common-head">
                            <div class="name">{{ $t('lineType') }}</div>
                        </div>
                        <el-segmented
                            v-model="configObj!.lineType"
                            :options="lineTypeOptions"
                            @change="emitConfigChange"
                        />
                    </div>
                </template>
                <div v-if="widthConfig[type]" class="common-item line-style">
                    <div class="common-head">
                        <div class="name">{{ widthConfig[type].name }}</div>
                    </div>
                    <el-slider
                        v-model="configObj!.graphWidth"
                        show-input
                        size="small"
                        v-bind="widthConfig[type]"
                        @change="val => updateAttribute(val, 'graphWidth')"
                    />
                </div>

                <div
                    v-if="[ChartType.Timeseries].includes(type as ChartType)"
                    class="common-item line-style"
                >
                    <div class="common-head">
                        <div class="name">{{ $t('fillOpacity') }}</div>
                    </div>
                    <el-slider
                        type="range"
                        v-model="configObj!.fillOpacity"
                        show-input
                        size="small"
                        :max="1"
                        :min="0"
                        :step="0.1"
                        @change="val => updateAttribute(val, 'fillOpacity')"
                    />
                </div>
                <!-- 是否显示zoom按钮 -->
                <open-base
                    v-model="configObj.displayToolbox"
                    titleKey="tool"
                    @configChange="emitConfigChange"
                />
                <template v-if="['bar_chart'].includes(type)">
                    <!-- 堆叠 -->
                    <open-base
                        v-model="configObj!.isTotal"
                        titleKey="stacking"
                        openType="open"
                        @configChange="emitConfigChange"
                    />
                    <!-- 堆叠之后是否显示堆叠树枝 -->
                    <open-base
                        v-if="configObj!.isTotal"
                        v-model="configObj!.isShowTotalLabel"
                        titleKey="stackingNumericalValues"
                        openType="open"
                        @configChange="emitConfigChange"
                    />
                </template>
                <div v-if="[ChartType.Timeseries].includes(type as ChartType)" class="common-item">
                    <pointSet
                        :sendSymbolSize="configObj!.symbolSize"
                        :sendShowSymbol="configObj!.showSymbol"
                        :sendSymbol="configObj!.symbol"
                        @emitPoint="emitPoint"
                    />
                </div>
            </el-collapse-item>
            <el-collapse-item
                v-if="[ChartType.Pie].includes(type as ChartType)"
                :title="$t('graphicStyles')"
                name="pie_chart"
            >
                <div class="common-item">
                    <div class="common-head">
                        <div class="name">{{ $t('pieType') }}</div>
                    </div>
                    <div class="pie-type" style="overflow: auto">
                        <el-segmented
                            v-model="configObj.pieType"
                            :options="pieTypeOptions"
                            @change="emitConfigChange"
                        >
                            <template #default="{ item }">
                                <div class="flex flex-col items-center">
                                    <el-image
                                        style="width: 100px"
                                        :src="GetTypeImg(item.value)"
                                        fit="fill"
                                    />
                                    <div>{{ item.label }}</div>
                                </div>
                            </template>
                        </el-segmented>
                    </div>
                </div>
                <!-- 文本标签 -->
                <open-base
                    v-model="configObj!.pieLabelShow"
                    titleKey="textLabel"
                    openType="open"
                    @configChange="emitConfigChange"
                />
                <!-- 文本标签线 -->
                <open-base
                    v-if="configObj!.pieLabelShow"
                    v-model="configObj!.pieLabelLineShow"
                    titleKey="textLabelLine"
                    @configChange="emitConfigChange"
                />
                <div class="common-item">
                    <div class="common-head">
                        <div class="name">{{ $t('textPosition') }}</div>
                    </div>
                    <el-segmented
                        v-model="configObj!.labelPosition"
                        :options="labelPositionOtptions"
                        @change="emitConfigChange"
                    />
                </div>
            </el-collapse-item>
            <el-collapse-item
                v-if="[ChartType.customChart].includes(type as ChartType)"
                :title="$t('graphicStyles')"
                name="custom_chart"
            >
                <custom-chart-config
                    :defaultObj="configObj.customGraph"
                    @configChange="getCustomConfig"
                />
            </el-collapse-item>
        </el-collapse>
    </div>
</template>
<style scoped>
.graph-styles-options .tool-bar button {
    min-width: 36px;
}
.line-width {
    width: 220px;
}
.el-input .el-input__inner {
    border: none;
    height: 30px;
    border-radius: 3px;
    min-width: 0px;
    padding: 0px 0px;
}
.el-input .el-input__inner:focus {
    box-shadow: none;
}
.enter {
    padding: 5px 10px;
}
.pie-type:deep() .el-segmented__item {
    padding: 4px;
}
</style>
