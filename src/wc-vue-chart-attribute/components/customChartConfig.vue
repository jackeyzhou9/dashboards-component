<template>
    <div class="custom-chart-config">
        <base-item titleKey="displayQuantityPerLine">
            <div style="display: flex; align-items: center">
                <el-input-number
                    v-model="configObj.cloums"
                    controls-position="right"
                    style="width: 135px"
                    :min="1"
                    :max="10"
                    :disabled="configObj.cloumsAaption"
                    @change="emitConfigChange"
                />
                <el-checkbox
                    v-model="configObj.cloumsAaption"
                    :label="$t('selfDdaption')"
                    style="margin-left: 10px"
                    @change="emitConfigChange"
                />
            </div>
        </base-item>
        <base-item titleKey="graphicsRoundedCorners">
            <el-input-number
                v-model="configObj.bgRadius"
                controls-position="right"
                style="width: 135px"
                :min="0"
                :max="100"
                @change="emitConfigChange"
            />
        </base-item>
        <base-item titleKey="titleFontSize">
            <el-input-number
                v-model="configObj.titleFontSize"
                controls-position="right"
                style="width: 135px"
                :min="12"
                :max="100"
                @change="emitConfigChange"
            />
        </base-item>
        <base-item titleKey="contentFontSize">
            <el-input-number
                v-model="configObj.contentFontSize"
                controls-position="right"
                style="width: 135px"
                :min="12"
                :max="100"
                @change="emitConfigChange"
            />
        </base-item>
        <open-base
            v-model="configObj.displayIcon"
            titleKey="icon"
            @configChange="emitConfigChange"
        />
        <base-item v-show="configObj.displayIcon" titleKey="iconSize">
            <div style="display: flex; align-items: center">
                <el-input-number
                    v-model="configObj.statusImgSize"
                    controls-position="right"
                    style="width: 135px"
                    :min="1"
                    :max="100"
                    :disabled="configObj.imgAaption"
                    @change="emitConfigChange"
                />
                <el-checkbox
                    v-model="configObj.imgAaption"
                    :label="$t('selfDdaption')"
                    style="margin-left: 10px"
                    @change="emitConfigChange"
                />
            </div>
        </base-item>
        <open-base
            v-model="configObj.displayGraphic"
            titleKey="chart"
            @configChange="emitConfigChange"
        />
        <base-item titleKey="chartType">
            <el-select
                v-model:model-value="configObj.chartType"
                :placeholder="$t('selectChartType')"
                style="width: 168px"
                @change="emitConfigChange"
            >
                <el-option
                    v-for="chartItem in chartTypeOptions"
                    :key="chartItem.label"
                    :value="chartItem.value"
                    :label="chartItem.label"
                ></el-option>
            </el-select>
        </base-item>

        <fillColor
            :fillObj="{
                fillChart: configObj.fillChart,
                fillBg: configObj.fillBg
            }"
            @changeConfig="fillChange"
        />

        <div class="base—color flex items-center">
            <base-item
                v-for="item in baseColor"
                :key="item.key"
                style="margin-right: 40px"
                :titleKey="item.key"
            >
                <div class="flex items-center">
                    <open-base
                        v-if="item.displayKey"
                        v-model="configObj[item.displayKey]"
                        class="mr10px"
                        @configChange="emitConfigChange"
                    />
                    <colorPicker
                        v-if="!item.displayKey || (item.displayKey && configObj[item.displayKey])"
                        v-model="configObj[item.colorKey]"
                        @change="emitConfigChange"
                    />
                </div>
            </base-item>
        </div>
        <baseItem titleKey="contentJustification">
            <el-segmented
                v-model="configObj.justifyContent"
                :options="justificationList"
                @change="emitConfigChange"
            />
        </baseItem>
        <baseItem titleKey="titletJustification">
            <el-segmented
                v-model="configObj.justifyTitle"
                :options="justificationList"
                @change="emitConfigChange"
            />
        </baseItem>
    </div>
</template>

<script setup lang="ts">
import colorPicker from '@/wc-vue-grid-style-sider/components/colorPicker.vue'
import { ElSelect, ElOption, ElInputNumber, ElCheckbox, ElSegmented } from 'element-plus'
import { ChartType, CustomGraphType, OptionType } from '@/types'
import useTranslate from '@/hook/useTranslate'
import baseItem from './general/baseItem.vue'
import fillColor from './general/fillColor.vue'
import { ref } from 'vue'
import {
    CusetomizeBgRadius,
    CusetomizeContentFontSize,
    CusetomizeContentJustification,
    CusetomizeTitleFontSize,
    getJustificationList
} from '@plugin/defaultDefine'
import openBase from './general/openBase.vue'
const { $t } = useTranslate()
const chartTypeOptions: OptionType[] = [
    {
        value: ChartType.Timeseries,
        label: $t('lineChart')
    },
    {
        value: ChartType.Bar,
        label: $t('barGraph')
    }
]
const baseColor = [
    {
        key: 'title',
        colorKey: 'titleColor',
        displayKey: 'displayTitle'
    },
    {
        key: 'value',
        colorKey: 'valueColor'
    },
    {
        key: 'unit',
        colorKey: 'unitColor'
    }
]
interface Props {
    defaultObj?: CustomGraphType
}
const prop = defineProps<Props>()
const justificationList = getJustificationList($t)
const configObj = ref<CustomGraphType>(
    prop.defaultObj
        ? prop.defaultObj
        : {
              chartType: ChartType.Timeseries,
              valueColor: '#000',
              titleColor: '#000',
              unitColor: '#ccc',
              cloumsAaption: true,
              displayTitle: true,
              displayIcon: true,
              displayGraphic: true,
              cloums: 2,
              bgRadius: CusetomizeBgRadius,
              justifyContent: CusetomizeContentJustification,
              justifyTitle: CusetomizeContentJustification,
              statusImgSize: 40,
              imgAaption: true,
              contentFontSize: CusetomizeContentFontSize,
              titleFontSize: CusetomizeTitleFontSize
          }
)

const init = () => {
    configObj.value.bgRadius = configObj.value?.bgRadius ?? CusetomizeBgRadius
    configObj.value.displayTitle = configObj.value?.displayTitle ?? true
    configObj.value.displayIcon = configObj.value?.displayIcon ?? true
    configObj.value.displayGraphic = configObj.value?.displayGraphic ?? true
    configObj.value.justifyContent =
        configObj.value?.justifyContent ?? CusetomizeContentJustification
    configObj.value.justifyTitle = configObj.value?.justifyTitle ?? CusetomizeContentJustification
    configObj.value.statusImgSize = configObj.value?.statusImgSize ?? 40
    configObj.value.imgAaption = configObj.value?.imgAaption ?? true
    configObj.value.contentFontSize = configObj.value?.contentFontSize ?? CusetomizeContentFontSize
    configObj.value.titleFontSize = configObj.value?.titleFontSize ?? CusetomizeTitleFontSize
}
init()
const fillChange = fillObj => {
    configObj.value = {
        ...configObj.value,
        ...fillObj
    }
    emitConfigChange()
}
interface Emits {
    (e: 'configChange', value: any): void
}
const emit = defineEmits<Emits>()
const emitConfigChange = () => {
    const newConfigObj = { ...configObj.value }
    emit('configChange', newConfigObj)
}
if (!prop.defaultObj) {
    emitConfigChange()
}
</script>
<style scoped lang="scss">
.flex {
    display: flex;
}
</style>
