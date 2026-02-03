<script setup lang="ts">
import 'element-plus/dist/index.css'
import {
    computed,
    nextTick,
    onErrorCaptured,
    onMounted,
    // onUnmounted,
    provide,
    Ref,
    ref,
    watch
} from 'vue'
import { ElTabs, ElTabPane, ElSelect, ElOption, ElMessage } from 'element-plus'
import {
    ChartType,
    ClockOptionsType,
    ConfigAttributeType,
    ConfigType,
    DashboardsTypeList,
    DataSourceOptionsType,
    ModelType,
    ObjectSourceNameType,
    QueryConfigType
} from '@/types'
import ctrDeviceDataSet from './components/device/ctr-device-data-set.vue'
import ActiveObjectStyle from './components/ctrCompSetStyle/active-object-style.vue'
import ActiveObjectAlarm from './components/ctrCompSetStyle/active-object-alarm.vue'
import { getClassify } from '@/lib/common'
import iconCutBack from './icon/icon-cutback.vue'
import iconControlDev from './icon/icon-control-dev.vue'
import iconControlLayout from './icon/icon-control-layout.vue'
import useTranslate from '@/hook/useTranslate'
import { queryInspector } from '@/lib/common'
import QueryForm from '@/stubs/QueryForm.vue'
import externalSoureConfig from './components/externalSoureConfig.vue'
import insideQuery from './components/insideQuery.vue'
import dataConfigModal from './components/dataConfigModal.vue'
import { v4 } from 'uuid'
export interface QueryListItem {
    name: string
    encoder?: string
    query: string
    uuid?: string
    mode?: string
    form?: any
    __IS_ERROR__?: boolean
    extension?: any
    rawSql?: string
}
import { cloneDeep, debounce, isEqual } from 'lodash'
import tableAlarm from './components/table/tableAlarm.vue'
import dataContent from './components/table/dataContent/index.vue'
import code from './icon/code.svg'
import Encoder from '@/stubs/Encoder.vue'
import { PanelClickEventList } from '@/dashboards-components/PanelEvent/index'
import clockConfig from './components/clock-comp/clockConfig.vue'
const { $t } = useTranslate()
interface Props {
    config: Record<string, any> | undefined
    header?: string
    configData: unknown[] | Record<string, string>
    showData: unknown[]
    snedCurTableKey?: string
    globalTime: number | string[] // 全局时间编辑页面使用,
}

onErrorCaptured(err => {
    console.error('wc-vue-chart-data-source', err)
})

const prop = defineProps<Props>()

interface Emits {
    (e: 'configChange', value: ConfigType): void
}
const emit = defineEmits<Emits>()
const configObj = ref<ConfigType>({})
const headerObj = ref(JSON.parse(prop.header || '{}'))
provide('headerObj', headerObj)
const tabboxSelectedName = ref<string>('query')
const onAttributeConfigChangeByAttr = (attr: ConfigAttributeType, ev: any) => {
    configObj.value[attr] = ev
    emitConfigChange()
}
let myChange = false
const emitConfigChange = () => {
    myChange = true
    emit('configChange', { ...configObj.value })
}
const sqlForm = ref<QueryListItem[]>([])
let isMyChange = false
const setSqlForm = () => {
    isMyChange = true
    const DataSourceOptions = configObj.value.DataSourceOptions
    sqlForm.value =
        DataSourceOptions?.queryConfigList?.map((ele: any) => ({
            name: ele.name,
            encoder: ele.encoder || '',
            query: ele.rawSql,
            uuid: ele.uuid || v4(),
            mode: ele.mode || 'query',
            form: ele.form || {},
            __IS_ERROR__: false,
            extension: {}
        })) || []
}
const upLoadSqlForm = async () => {
    // 已经选择的设备数据
    const deviceList = await queryFormRef.value.getDeviceFormData()
    const queryConfigList: QueryConfigType[] =
        sqlForm.value?.map(ele => ({
            name: ele.name,
            uuid: ele.uuid,
            encoder: ele.encoder || '',
            deviceList: deviceList,
            form: ele.form,
            mode: ele.mode as any,
            rawSql: ele.query
        })) || []
    configObj.value.DataSourceOptions!.queryConfigList = cloneDeep(queryConfigList)
    emitConfigChange()
}
const upDataDataSourceOptions = (item: any) => {
    if (configObj.value.DataSourceOptions) {
        configObj.value.DataSourceOptions[dataKey.value] = cloneDeep(item)
        emitConfigChange()
    }
}
let currentType = ''
watch(
    () => prop.config,
    () => {
        if (myChange) {
            myChange = false
            return
        }
        configObj.value = cloneDeep(prop.config || {})
        // 清空内部数据源选项
        if (currentType && currentType !== configObj.value.type && IsChartType()) {
            insideSource.value = ''
            configObj.value.DataSourceOptions!.insideObj = {}
            configObj.value.DataSourceOptions!.dataSoureUid = 'influxdb'
            // 当前组件是图文组件。处理一下图文组件没请求数据的问题（图文组件是mqtt）
            if (currentType === ChartType.imgTextComponent) {
                onRunQuery()
            }
        }
        currentType = configObj.value.type || ''
        if (IsChartType()) {
            setSqlForm()
            setConfigObj()
        }
        // 处理旧数据（2025 年 1 月 10 日 11 时 17 分）
        if (IsDeviceType()) {
            const oldName = {
                Status1: 'StatusCompLevel',
                Status2: 'StatusCompVertical',
                Status3: 'StatusCompVertical',
                Status4: 'StatusCompLevel',
                Status5: 'StatusCompLevel',
                Status6: 'StatusCompLevel',
                Status7: 'StatusCompLevel',
                Status8: 'UpdateTime'
            }
            configObj.value.ControllerOptions?.ObjectList.filter(
                ele => ele.category === 'status'
            ).forEach(ele => {
                // ele.name
                if (oldName[ele.name as keyof typeof oldName]) {
                    ele.name = oldName[ele.name as keyof typeof oldName] as ObjectSourceNameType
                }
            })
        }

        if (isClockType.value) {
            tabboxSelectedName.value = 'ClockConfiguration'
        }
    },
    {
        deep: true
    }
)
watch(
    () => prop.header,
    () => {
        headerObj.value = JSON.parse(prop.header || '{}')
    }
)
let oldType: ModelType | undefined = undefined
const refreshQuery = ref(true)
watch(
    () => configObj.value.type,
    async () => {
        // 切换图表类型，刷新数据配置
        refreshQuery.value = true
        if (oldType && oldType !== configObj.value.type) {
            refreshQuery.value = false
        }
        await nextTick()
        if (!refreshQuery.value) {
            refreshQuery.value = true
        }
        if (isCustomizeTable()) tabboxSelectedName.value = 'dataContent'
        else if (isImgText.value) tabboxSelectedName.value = 'DataConfiguration'
        else if (isClockType.value) tabboxSelectedName.value = 'ClockConfiguration'
        else if (IsChartType()) tabboxSelectedName.value = 'query'
        else if (IsDeviceType()) tabboxSelectedName.value = 'controlDevice'
        else tabboxSelectedName.value = ''
        oldType = configObj.value.type ?? undefined
    }
)
const IsChartType = () => {
    if (!configObj.value.type) return false
    return (
        getClassify(configObj.value.type) === DashboardsTypeList.ChartType ||
        getClassify(configObj.value.type) === DashboardsTypeList.Other
    )
}
const IsDeviceType = () => {
    if (!configObj.value.type) return false
    return getClassify(configObj.value.type || 'controller') === 'DeviceType'
}
const isImgText = computed(() => configObj.value.type === ChartType.imgTextComponent)

const isClockType = computed(() => {
    const isDialClock = configObj.value.ClockOptions?.type === 'dial'
    return configObj.value.type === ChartType.clockComponent && !isDialClock
})
/**
 * 当前选中的Object名称
 */
function currentObjName() {
    const currnetObj = configObj.value.ControllerOptions?.ObjectList.find(
        obj => obj.id === configObj.value?.ControllerOptions?.ObjectActiveId
    )
    return currnetObj?.name || ''
}

/**
 * 是否是显示告警面板
 */
function isShowAlarm() {
    const name = currentObjName()
    const isShow = [
        'TemperatureControl',
        'NumSlider1',
        'StatusCompLevel',
        'StatusCompVertical'
    ].includes(name)

    return isShow
}
// 是否为自定义图表
const isCustomizeTable = () => {
    return configObj.value.type === ChartType.tableCustomize
}
/** 删除当前的Object */
const removeCurrentControllerOptionsObject = () => {
    if (
        configObj.value.ControllerOptions?.ObjectActiveId &&
        configObj.value?.ControllerOptions?.ObjectList
    ) {
        const index = configObj.value.ControllerOptions.ObjectList.findIndex(
            img => img.id === configObj.value?.ControllerOptions?.ObjectActiveId
        )
        configObj.value.ControllerOptions.ObjectList.splice(index, 1)
        configObj.value.ControllerOptions.GroupInstructions =
            configObj.value.ControllerOptions.GroupInstructions.filter(
                item => item.objectId !== configObj.value?.ControllerOptions?.ObjectActiveId
            )
        configObj.value.ControllerOptions.ObjectActiveId = ''
        emitConfigChange()
    }
}
const removeCurrentCanvasOptionsActiveObject = () => {
    if (
        configObj.value.CanvasOptions?.ObjectActiveId &&
        configObj.value?.CanvasOptions?.ObjectList
    ) {
        const index = configObj.value.CanvasOptions.ObjectList.findIndex(
            img => img.id === configObj.value?.CanvasOptions?.ObjectActiveId
        )
        configObj.value.CanvasOptions.ObjectList.splice(index, 1)
        configObj.value.CanvasOptions.ObjectActiveId = ''
        emitConfigChange()
    }
}
const dataSoureUid = ref<string>('')
const insideSource = ref()
let oldClickEvent: never[] = []
onMounted(() => {
    configObj.value = cloneDeep(prop.config || {})
    currentType = configObj.value.type || ''
    configObj.value.clickEventList = configObj.value?.clickEventList ?? []
    oldClickEvent = cloneDeep(configObj.value.clickEventList)
    dataSoureUid.value = configObj.value.DataSourceOptions?.dataSoureUid || 'influxdb'
    insideSource.value = configObj.value.DataSourceOptions?.insideSource || ''
    if (!configObj.value.DataSourceOptions) {
        configObj.value.DataSourceOptions = {
            dataSoureUid: 'influxdb',
            queryConfigList: []
        } as unknown as DataSourceOptionsType
    }
    if (isImgText.value) {
        tabboxSelectedName.value = 'DataConfiguration'
    } else if (isClockType.value) {
        tabboxSelectedName.value = 'ClockConfiguration'
    } else if (IsChartType()) tabboxSelectedName.value = 'query'
    else if (IsDeviceType()) tabboxSelectedName.value = 'controlDevice'
    else tabboxSelectedName.value = ''
    headerObj.value = JSON.parse(prop.header || '{}')
    if (IsChartType()) {
        setSqlForm()
        setConfigObj()
    }
})
// 外部数据源/结构话数据源/非结构化数据/碳排放
const dataKey = computed(
    () =>
        ({
            externalData: 'ExternalDataQueryList',
            carbonEmission: 'carbonEmissionQueryList',
            structuredDataSource: 'structuredDataQueryList',
            unstructuredDataSource: 'unstructuredDataQueryList'
        })[dataSoureUid.value] as DataKeyType
)
const onRunQuery = async () => {
    let allowRequest = true
    isInfluxdb.value && upLoadSqlForm()
    isInside.value && insideConfig()

    if (dataKey.value) {
        const keys = {
            boxRef:
                isExternalData.value || isStructuredDataSource.value
                    ? externalSoureRef
                    : carbonEmissionRef,
            dataKey: dataKey.value
        }
        allowRequest = await getExternalDataConfig(keys)
    }
    allowRequest && queryInspector(configObj.value.id, true)
}
const dataSoureUidArr = ref<{ label: string; value: string; moreSoureArr?: string[] }[]>([])
const insideSourceArr = ref<{ label: string; value: string; moreInsideSource?: string[] }[]>([])

const setConfigObj = () => {
    dataSoureUidArr.value = [
        {
            value: 'influxdb',
            label: 'influxdb'
        },
        {
            value: 'inside',
            label: $t('internalDataSource'),
            moreSoureArr: [
                ChartType.Gauge,
                ChartType.TablePanel,
                ChartType.statusCustom,
                ChartType.Pie
            ]
        },
        {
            value: 'externalData',
            label: $t('externalDataSource')
        },
        {
            value: 'carbonEmission',
            label: $t('carbonEmission')
        },
        {
            value: 'structuredDataSource',
            label: $t('structuredDataSource')
        },
        {
            value: 'unstructuredDataSource',
            label: $t('unstructuredDataSource')
        }
    ].filter(
        ele => !ele.moreSoureArr || ele.moreSoureArr.some(someEl => someEl === configObj.value.type)
    )
    insideSourceArr.value = [
        {
            value: 'alarmList',
            label: $t('alarmData'),
            moreInsideSource: [ChartType.TablePanel]
        },
        {
            value: 'alarm',
            label: $t('alarmData'),
            moreInsideSource: [ChartType.Gauge, ChartType.statusCustom, ChartType.Pie]
        },
        {
            value: 'equipment',
            label: $t('deviceData'),
            moreInsideSource: [ChartType.Gauge, ChartType.statusCustom, ChartType.Pie]
        }
    ].filter(
        ele =>
            !ele.moreInsideSource ||
            ele.moreInsideSource.some(someEl => someEl === configObj.value.type)
    )
    if (!dataSoureUidArr.value.some(ele => ele.value === dataSoureUid.value)) {
        dataSoureUid.value = dataSoureUidArr.value[0].value
    }
    configObj.value.DataSourceOptions?.queryConfigList?.forEach((item: any) => {
        item.contentHidden = false
    })
}
// 内部数据源
const isInside = computed(() => {
    return dataSoureUid.value === 'inside'
})
// influxdb
const isInfluxdb = computed(() => {
    return dataSoureUid.value === 'influxdb'
})
// 外部数据源
const isExternalData = computed(() => {
    return dataSoureUid.value === 'externalData'
})
// 碳排放
const isCarbonEmission = computed(() => {
    return dataSoureUid.value === 'carbonEmission'
})
// 非结构化数据源
const isUnstructuredDataSource = computed(() => {
    return dataSoureUid.value === 'unstructuredDataSource'
})
// 结构化数据源
const isStructuredDataSource = computed(() => {
    return dataSoureUid.value === 'structuredDataSource'
})
const insideRef = ref()
const insideConfig = () => {
    configObj.value.DataSourceOptions = {
        dataSoureUid: dataSoureUid.value || '',
        insideSource: insideSource.value || '',
        queryConfigList: configObj.value?.DataSourceOptions?.queryConfigList,
        insideObj: insideRef.value.getInsideConfig()
    }
    emitConfigChange()
}
// 碳排放
const carbonEmissionRef = ref()
// 外部数据源/碳排放获取数据
const externalSoureRef = ref()
export type DataKeyType =
    | 'ExternalDataQueryList'
    | 'carbonEmissionQueryList'
    | 'structuredDataQueryList'
    | 'unstructuredDataQueryList'
const getExternalDataConfig = async ({
    boxRef,
    dataKey
}: {
    boxRef: Ref<any>
    dataKey: DataKeyType
}) => {
    if (!boxRef.value) {
        return
    }
    const { queryList, isAllow } = await boxRef.value.GetExternalSoureQuery(!isImgText.value)
    if (configObj.value!.DataSourceOptions) {
        configObj.value.DataSourceOptions[dataKey] = queryList
        configObj.value.DataSourceOptions.dataSoureUid = dataSoureUid.value
    }
    isAllow && emitConfigChange()
    return isAllow
}
const changeSoureUid = () => {
    configObj.value.DataSourceOptions!.dataSoureUid = dataSoureUid.value
    // 清除所有source配置已选择的字段
    configObj.value.DataSourceOptions!.insideSource = ''
    configObj.value.DataSourceOptions!.insideObj = {}
    configObj.value.DataSourceOptions!.ExternalDataQueryList = []
    configObj.value.DataSourceOptions!.carbonEmissionQueryList = []
    configObj.value.DataSourceOptions!.unstructuredDataQueryList = []
    configObj.value.DataSourceOptions!.structuredDataQueryList = []
    configObj.value.DataSourceConfig = {}
    configObj.value.DataSourceOptions!.queryConfigList = []
    configObj.value.DataSourceOptions!.mqttEncoder = ''
}
const queryFormRef = ref()
watch(
    () => sqlForm.value,
    async () => {
        if (!isMyChange && queryFormRef.value) {
            await queryFormRef.value.getQueryForm()
            upLoadSqlForm()
        }
        isMyChange = false
    },
    {
        deep: true
    }
)

// 打开数据配置
const dataConfigOpen = ref(false)
const openDataConfig = () => {
    if (!prop.showData?.length) {
        ElMessage({
            message: $t('noData'),
            type: 'warning'
        })
        return
    }
    dataConfigOpen.value = true
}
const getKeysOptions = computed(() =>
    Array.isArray(prop.showData) && prop.showData.length
        ? Object.keys(prop.showData[0] ?? {}).map(ele => ({
              label: ele,
              value: ele
          }))
        : []
)
// 确认数据配置
const confirmDataConfig = (val: any) => {
    configObj.value.DataSourceConfig = cloneDeep(val)
    emitConfigChange()
}

/**
 *
 */
const changeClockConfig = (val: ClockOptionsType) => {
    configObj.value.ClockOptions = cloneDeep(val)
    emitConfigChange()
}
const showEncoder = ref(false)
// 打开编码器
const openEncoder = () => {
    showEncoder.value = true
}
// 保存编码器
const onSaveEncoder = (code: string) => {
    showEncoder.value = false
    configObj.value.DataSourceOptions!.mqttEncoder = code
    emitConfigChange()
}
// 保存点击事件
watch(
    () => configObj.value.clickEventList,
    debounce(val => {
        // 当两个值不相等才改变
        !isEqual(oldClickEvent, val) && emitConfigChange()
        oldClickEvent = cloneDeep(configObj.value.clickEventList)
    }, 500),
    {
        deep: true
    }
)

const curTableKey = ref('')
watch(
    () => prop.snedCurTableKey,
    key => {
        curTableKey.value = key ?? ''
    },
    {
        immediate: true
    }
)
// 清空所有缓存
// onUnmounted(() => {
//     sessionStorage.clear()
// })
const clickEventRef = ref()
defineExpose({
    // 公共的校验
    validate: async () => {
        let valid = true
        if (clickEventRef.value) {
            valid = await clickEventRef.value.validate()
            if (!valid) tabboxSelectedName.value = 'ClickEvent'
        }
        return valid
    }
})
</script>

<template>
    <div class="wc-vue-chart-data-source ds-edit" v-bind="$attrs">
        <div class="tool">
            <i
                class="cutback"
                v-if="configObj.ControllerOptions?.ObjectActiveId"
                @click="removeCurrentControllerOptionsObject"
            >
                <iconCutBack />
            </i>
            <i
                class="cutback"
                v-if="configObj.CanvasOptions?.ObjectActiveId"
                @click="removeCurrentCanvasOptionsActiveObject"
            >
                <iconCutBack />
            </i>
        </div>
        <!-- <div v-if="IsChartType()" class="query-btn">
            <button
                type="button"
                primary
                class="btn wc-button"
                @click="() => queryInspector(configObj.id)"
            >
                <span> {{ $t('runQuery') }}</span>
            </button>
        </div> -->
        <el-tabs v-model="tabboxSelectedName" class="data-tabs">
            <template v-if="isImgText">
                <el-tab-pane name="DataConfiguration" style="height: 0">
                    <template #label>
                        <div class="box-middle">
                            <div class="m-r-6px">
                                <i class="iconfont icon-shujupeizhi"></i>
                            </div>
                            <span> {{ $t('dataConfiguration') }}</span>
                        </div>
                    </template>
                </el-tab-pane>
                <el-tab-pane name="ClickEvent">
                    <template #label>
                        <div class="box-middle">
                            <div class="m-r-6px">
                                <i class="iconfont icon-dianjishijian"></i>
                            </div>
                            <span> {{ $t('clickEvent') }}</span>
                        </div>
                    </template>
                    <div>
                        <!-- 点击事件配置 -->
                        <PanelClickEventList
                            v-model:list="configObj.clickEventList"
                            :panelId="configObj.id"
                            ref="clickEventRef"
                        />
                    </div>
                </el-tab-pane>
            </template>
            <div
                v-if="
                    IsChartType() &&
                    !isCustomizeTable() &&
                    configObj.type !== ChartType.clockComponent &&
                    tabboxSelectedName !== 'ClickEvent'
                "
                :class="{
                    mqtt_query: isImgText
                }"
            >
                <div
                    v-if="dataSoureUidArr.length > 1"
                    style="display: flex; margin-bottom: 10px; position: relative"
                >
                    <el-select
                        v-model="dataSoureUid"
                        placeholder="Select"
                        style="width: 300px; margin-right: 62px"
                        @change="changeSoureUid()"
                    >
                        <el-option
                            v-for="item in dataSoureUidArr"
                            :key="item.value"
                            :label="item.label"
                            :value="item.value"
                        />
                    </el-select>
                    <el-form-item
                        v-if="isInside"
                        style="margin-bottom: 0px"
                        :label="`${$t('type')}：`"
                    >
                        <el-select
                            v-model="insideSource"
                            :placeholder="$t('pleaceSelect')"
                            style="width: 300px"
                        >
                            <el-option
                                v-for="item in insideSourceArr"
                                :key="item.value"
                                :label="item.label"
                                :value="item.value"
                            />
                        </el-select>
                    </el-form-item>
                    <div
                        v-if="!isInfluxdb || isImgText"
                        style="position: absolute; right: 0"
                        class="flex"
                    >
                        <a-button
                            v-if="isImgText"
                            type="primary"
                            class="m-r-16px code-btns"
                            @click="openEncoder"
                        >
                            <img :src="code" alt="" />
                            {{ $t('encoder') }}
                        </a-button>
                        <a-button type="primary" @click="onRunQuery">{{
                            $t('runAQuery')
                        }}</a-button>
                    </div>
                </div>
                <query-form
                    v-if="isInfluxdb && refreshQuery"
                    v-model="sqlForm"
                    ref="queryFormRef"
                    class="source-query"
                    isCache
                    :isMQTTQuery="isImgText"
                    :encoderList="prop.configData"
                    @run="onRunQuery"
                >
                    <template #btn-group>
                        <a-button type="primary" @click="openDataConfig">
                            <img src="./icon/data-config.svg" alt="" />
                            {{ $t('dataConfiguration') }}
                        </a-button>
                    </template>
                </query-form>
                <inside-query
                    v-else-if="isInside && insideSource"
                    ref="insideRef"
                    :header="headerObj"
                    :defaultObj="configObj.DataSourceOptions?.insideObj || {}"
                    :type="insideSource || ''"
                ></inside-query>
                <!-- 外部数据源 -->
                <external-soureConfig
                    v-else-if="isExternalData || isStructuredDataSource"
                    ref="externalSoureRef"
                    :showData="showData"
                    :encoderList="configData"
                    :selectedObj="configObj.DataSourceConfig"
                    :dashboardType="configObj.type"
                    :soureType="dataSoureUid"
                    :defaultDataKey="dataKey"
                    :isMQTTQuery="isImgText"
                    :defaultQueryList="(configObj.DataSourceOptions as any)"
                    :globalTime="globalTime"
                    :isMore="isImgText"
                    @changeSource="upDataDataSourceOptions"
                    @confirmDataConfig="confirmDataConfig"
                >
                </external-soureConfig>
                <!-- 碳排放 -->
                <external-soureConfig
                    v-else-if="isCarbonEmission || isUnstructuredDataSource"
                    ref="carbonEmissionRef"
                    :showData="showData"
                    :encoderList="configData"
                    :selectedObj="configObj.DataSourceConfig"
                    :dashboardType="configObj.type"
                    :defaultQueryList="(configObj.DataSourceOptions as any)"
                    :defaultDataKey="dataKey"
                    :soureType="dataSoureUid"
                    :globalTime="globalTime"
                    :isMQTTQuery="isImgText"
                    :isMore="isImgText"
                    @changeSource="upDataDataSourceOptions"
                    @confirmDataConfig="confirmDataConfig"
                >
                </external-soureConfig>
            </div>

            <el-tab-pane label="Type" name="controlDevice" v-if="IsDeviceType()">
                <template #label>
                    <div class="box-middle">
                        <div class="css-Icon box-middle" style="margin-right: 10px">
                            <iconControlDev />
                        </div>
                        <span>{{ $t('controlEquipment') }}</span>
                    </div>
                </template>
                <ctrDeviceDataSet
                    v-if="configObj.ControllerOptions?.ObjectActiveId"
                    :config="configObj.ControllerOptions"
                    :header="headerObj"
                    @configChange="ev => onAttributeConfigChangeByAttr('ControllerOptions', ev)"
                />
            </el-tab-pane>
            <!-- 控件布局 -->
            <el-tab-pane
                v-if="configObj.ControllerOptions?.ObjectActiveId && IsDeviceType()"
                label="Type"
                name="controlLayout"
            >
                <template #label>
                    <div class="box-middle">
                        <div class="css-Icon box-middle" style="margin-right: 10px">
                            <iconControlLayout />
                        </div>
                        <span> {{ $t('controlStyle') }}</span>
                    </div>
                </template>
                <ActiveObjectStyle
                    :config="configObj.ControllerOptions"
                    @configChange="ev => onAttributeConfigChangeByAttr('ControllerOptions', ev)"
                />
            </el-tab-pane>
            <el-tab-pane v-if="isCustomizeTable()" name="dataContent">
                <template #label>
                    <div class="box-middle">
                        <div class="css-Icon box-middle" style="margin-right: 10px">
                            <img src="./icon/alarm-icon.svg" alt="" />
                        </div>
                        <span> {{ $t('dataContent') }}</span>
                    </div>
                </template>
                <dataContent
                    :panelId="configObj.id"
                    :header="headerObj"
                    :curTableKey="curTableKey"
                    :customTableConfig="configObj.customTableConfig"
                    @configChange="ev => onAttributeConfigChangeByAttr('customTableConfig', ev)"
                />
            </el-tab-pane>
            <el-tab-pane v-if="isShowAlarm() && IsDeviceType()">
                <template #label>
                    <div class="box-middle">
                        <div class="css-Icon box-middle" style="margin-right: 10px">
                            <img src="./icon/alarm-icon.svg" alt="" />
                        </div>
                        <span> {{ $t('alertSettings') }}</span>
                    </div>
                </template>
                <tableAlarm v-if="isCustomizeTable()" />
                <ActiveObjectAlarm
                    v-else
                    :config="configObj.ControllerOptions"
                    @configChange="ev => onAttributeConfigChangeByAttr('ControllerOptions', ev)"
                />
            </el-tab-pane>
            <el-tab-pane v-if="isClockType" name="ClockConfiguration">
                <template #label>
                    <div class="box-middle">
                        <div class="m-r-6px">
                            <i class="iconfont icon-shizhongpeizhi"></i>
                        </div>
                        <span> {{ $t('clockConfiguration') }}</span>
                    </div>
                </template>
                <div>
                    <clockConfig
                        :config="configObj.ClockOptions"
                        @configChange="changeClockConfig"
                    />
                </div>
            </el-tab-pane>
        </el-tabs>
    </div>
    <!-- mqtt专用编码器 -->
    <Encoder
        v-model:open="showEncoder"
        :sendCode="configObj.DataSourceOptions?.mqttEncoder ?? ''"
        :dataSource="configData"
        @saveCode="onSaveEncoder"
    />
    <dataConfigModal
        v-model="dataConfigOpen"
        :dashboardType="configObj.type"
        :keysOptions="getKeysOptions"
        :selectedObj="configObj.DataSourceConfig"
        @confirm="confirmDataConfig"
    ></dataConfigModal>
</template>
<style lang="scss">
.wc-vue-chart-data-source {
    height: 100%;
    overflow-y: hidden;
    position: relative;
}
.wc-vue-chart-data-source .el-tabs {
    height: 100%;
}
.wc-vue-chart-data-source .el-tabs__item .css-Icon {
    margin-right: 3px;
}
.query-btn {
    position: absolute;
    right: 3px;
    z-index: 1;
    height: 40px;
    background: #fff;
    padding: 0 10px;
    display: flex;
    align-items: center;
}
.query-btn .wc-button {
    height: 38px;
    padding: 0 12px;
}
.wc-vue-chart-data-source .el-tabs__content {
    overflow: auto;
    height: calc(100% - 55px);
    padding: 0 30px;
}
.wc-vue-chart-data-source .el-tabs__content .el-tab-pane {
    height: 100%;
}
.wc-vue-chart-data-source .mqtt_query .form-more--box {
    display: none;
}
.wc-vue-chart-data-source .mqtt_query .editor-form .form-item--box {
    max-width: none;
}
.wc-vue-chart-data-source .mqtt_query .external .external-box {
    flex: 1;
    width: auto;
}
.data-tabs .code-btns {
    min-width: 75px;
    background: #e7ecff;
    border-radius: 4px;
    padding: 6px 10px;
    font-weight: 400;
    font-size: 12px;
    color: #1b1d1f;
    border: 0;
    box-shadow: none;
    display: flex;
    align-items: center;
    gap: 4px;
    img {
        width: 12px;
        height: 12px;
    }
    &:hover {
        opacity: 0.8;
        color: #1b1d1f;
        background: #e7ecff;
    }
}
</style>
