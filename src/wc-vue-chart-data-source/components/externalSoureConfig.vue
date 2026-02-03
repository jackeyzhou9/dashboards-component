<!-- 该组件目前用于图表页面和数据查询页面 -->
<template>
    <div class="external">
        <!-- 多查询 -->
        <div v-if="!isMQTTQuery && !isEventClick" class="flex-cb mb-18px">
            <div class="flex-1 flex-cs gap-[6px] overflow-hidden">
                <el-scrollbar class="external-tab--scrollbar">
                    <div class="flex-cs gap-[6px]">
                        <template v-for="v in queryList" :key="v.uuid">
                            <TitleTag
                                v-model="v.name"
                                :isActive="v.uuid === currentId"
                                @delete="deleteQuery(v.uuid)"
                                @click="onSelectTab(v)"
                            />
                        </template>
                    </div>
                </el-scrollbar>
                <a-button
                    type="primary"
                    @click="addQuery"
                    class="external-tab--btn"
                    v-if="queryList.length < MAX_COUNT"
                >
                    <PlusOutlined />
                </a-button>
            </div>
            <div v-if="!isEventClick" class="ml-[20px] flex-ce gap-[6px] external-tab-operate">
                <a-button type="primary" @click="openDataConfig">
                    <img src="../icon/data-config.svg" alt="" />
                    {{ $t('dataConfiguration') }}
                </a-button>
                <a-button type="primary" @click="showEncoderFun">
                    <img :src="code" alt="" />
                    {{ $t('encoder') }}
                </a-button>
                <a-button
                    v-if="isStructuredData"
                    type="primary"
                    class="open-btn"
                    @click="toggleQueryMode(true)"
                >
                    <ToggleIcon class="open-btn-icon" />
                    {{ $t('switchQueryMethod') }}
                </a-button>
            </div>
        </div>
        <CodeEditor
            v-if="curQuery?.isCodeEditor"
            v-model="curQuery.query"
            class="h230px p-y-10px bg-[#ffffff] border-1px border-solid border-[#e2e4f0]"
            :options="{
                language: 'sql',
                contextmenu: false,
                automaticLayout: true,
                theme: 'vs-light',
                minimap: { enabled: false }
            }"
        />
        <div v-else class="flex h230px">
            <div
                class="external-box h100%"
                :class="{
                    w628px: !isStructuredData || isEventClick,
                    'flex-1': isStructuredData && !isEventClick
                }"
            >
                <div class="external-box-select h60px flex items-center p-10px">
                    <a-form-item :label="$t('dataSource')" class="flex-1 mb-0px">
                        <template v-if="soureTypeRefresh">
                            <customizeSelect
                                v-if="soureType === 'externalData' || isStructuredData"
                                :soureType="soureType"
                                :defaultAlreadySel="curQuery.dataSetList"
                                :isMore="isMore"
                                @changeSel="changeSel"
                                @modifySelectableKeys="modifySelectableKeys"
                            />
                            <!-- mqtt监听目前就是图文组件 -->
                            <carbonEmissionSel
                                v-if="
                                    soureType === 'carbonEmission' ||
                                    soureType === 'unstructuredDataSource'
                                "
                                :soureType="
                                    isMQTTQuery && soureType === 'carbonEmission'
                                        ? 'carbonEmissionOfTask'
                                        : soureType
                                "
                                :defaultAlreadySel="curQuery.dataSetList"
                                :isMore="isMore"
                                @changeSel="changeSel"
                                @modifySelectableKeys="modifySelectableKeys"
                            />
                        </template>
                    </a-form-item>
                </div>
                <div class="external-box-option flex-cs flex-1 overflow-hidden">
                    <div
                        class="flex-1 h-full py-[7px] flex-col overflow-hidden flex gap-[4px]"
                        v-for="(faItem, faIndex) in curQuery.selList"
                        :key="faIndex"
                    >
                        <el-scrollbar class="flex-1 px-[10px]">
                            <template v-if="faItem.hasOwnProperty('checkKey')">
                                <p
                                    v-for="(item, index) in faItem.list"
                                    :key="item.value"
                                    class="flex items-center h32px px-[8px] mb-4px cursor-pointer"
                                    :class="{
                                        active: item.value === faItem.checkKey
                                    }"
                                    @click="switchShow(index)"
                                >
                                    <span class="flex-1">{{ item.label }}</span>
                                    <RightOutlined />
                                </p>
                            </template>
                            <a-checkbox-group
                                v-else
                                v-model:value="curQuery.keysList"
                                :options="faItem.list"
                                @change="changeKeys"
                            />
                        </el-scrollbar>
                    </div>
                </div>
            </div>
            <aggregationForm
                v-if="isStructuredData && !isMQTTQuery && !isEventClick"
                ref="aggregationFormRef"
                :globalTime="globalTime"
                :defaultFormState="curQuery?.formState"
                @changeFormState="setFormState"
            ></aggregationForm>
            <div
                v-else-if="!isMQTTQuery && !isEventClick"
                class="external-textarea flex-1 ml-14px h100% relative"
            >
                <a-select
                    v-if="needConditionType"
                    v-model:value="curQuery.conditionType"
                    :options="conditionTypeList"
                    class="right-12px top-8px z-1"
                    style="width: 90px; position: absolute"
                    @change="emitChangeContent"
                >
                </a-select>
                <el-input
                    v-model="curQuery.condition"
                    style="height: 100%"
                    :class="{
                        textarea_needConditionType: needConditionType
                    }"
                    type="textarea"
                    resize="none"
                    :placeholder="$t('pleaseEnter')"
                    @change="emitChangeContent"
                />
            </div>
        </div>
    </div>
    <Encoder
        v-if="!isEventClick"
        v-model:open="showEncoder"
        :sendCode="encode"
        @saveCode="onSaveEncoder"
        :dataSource="encoderList"
    />
    <dataConfigModal
        v-if="!isEventClick"
        v-model="dataConfigOpen"
        ref="dataConfigModalRef"
        :dashboardType="dashboardType"
        :keysOptions="keysOptions"
        :selectedObj="selectedObj"
        HideRestoreDefault
        @confirm="confirmDataConfig"
    ></dataConfigModal>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()
import customizeSelect from './customizeSelect.vue'
import carbonEmissionSel from './carbonEmissionSel.vue'
import TitleTag from '../../stubs/TitleTag.vue'
import Encoder from '../../stubs/Encoder.vue'
import code from '@/wc-vue-chart-data-source/icon/code.svg'
import { RightOutlined, PlusOutlined } from '@ant-design/icons-vue'
import { ElInput, ElMessage } from 'element-plus'
import { cloneDeep } from 'lodash'
import { message, Modal } from 'ant-design-vue'
import { v4 as uuidv4 } from 'uuid'
import { DataSourceType, ExternalDataQueryListType, ExternalFormStateType } from '@/types'
import dataConfigModal from '../components/dataConfigModal.vue'
import aggregationForm from './aggregationForm.vue'
import { CodeEditor } from '@common-components/index'
import ToggleIcon from '../../stubs/ToggleIcon.vue'
import { DataKeyType } from '../wc-vue-chart-data-source.vue'

const props = defineProps<{
    defaultDataKey: DataKeyType // 当前适于哪个类型
    defaultQueryList?: {
        [x: string]: ExternalDataQueryListType[]
    } // 已经选择列表
    showData: any[] // 展示的数据（有编码器就是处理过的，没得话就是展示的数据）
    encoderList: Record<string, string> | any[] // 请求的原始数据
    selectedObj?: DataSourceType // 数据配置已选择的数据
    dashboardType: string | undefined
    soureType: string
    globalTime: number | string[] // 全局时间编辑页面使用,
    isMQTTQuery?: boolean
    isMore?: boolean
    needConditionType?: boolean // 是否需要条件输入框的数据格式切换
    isEventClick?: boolean // 是否在点击事件使用
}>()
const emit = defineEmits<{
    (e: 'confirmDataConfig', value: DataSourceType): void
    (e: 'changeSource', value: ExternalDataQueryListType[]): void
    (e: 'changeContent', value: boolean): void
}>()
const queryList = ref<ExternalDataQueryListType[]>(
    cloneDeep(props.defaultQueryList?.[props.defaultDataKey]) ?? []
)
const DefaultEncode =
    'const formatData = []\n     Object.keys(data).forEach(element => {\n        data[element].forEach(ele => {\n            formatData.push(ele)\n        })\n    })\n    return formatData'
const MAX_COUNT = 5
const currentId = ref('')
const showEncoder = ref(false)
const encode = ref('')
const conditionTypeList = ref([
    {
        value: 'KQL', // 普通
        label: `KQL${$t('format')}`
    },
    {
        value: 'DSL', // JSON
        label: `DSL${$t('format')}`
    }
])
// 当前显示查询tab
const curQuery = computed(
    () => queryList.value.find(ele => ele.uuid === currentId.value) ?? queryList.value[0]
)
const soureTypeRefresh = ref(true)
// 结构化数据
const isStructuredData = computed(() => props.soureType === 'structuredDataSource')
watch(
    () => props.soureType,
    async () => {
        soureTypeRefresh.value = false
        curQuery.value.dataSetList = []
        curQuery.value.selList = []
        // 清空已经选择的数据
        curQuery.value.keysList = []
        await nextTick()
        soureTypeRefresh.value = true
    }
)
// 更新已选选择的keys避免新增keys没增加上来
const modifySelectableKeys = (keys: { key: string; name: string }[]) => {
    const lengthFlag = curQuery.value?.selList?.length
    if (lengthFlag) {
        try {
            curQuery.value.selList[lengthFlag - 1].list = keys.map(ele => ({
                label: ele.name,
                value: ele.key
            }))
        } catch (err) {
            console.log(err)
        }
    }
}
const changeSel = (chooseList: any) => {
    curQuery.value.dataSetList = cloneDeep(chooseList)
    formatList(0, true)
    // 切换选择之后，将原本的请求的数据清楚。避免数据配置弹窗出现之前请求的数据选项
    queryData = []
    emitChangeContent()
}
const formatKeyList = (keys: { name: any; key: any }[]) =>
    keys?.map((ele: { name: any; key: any }) => ({
        label: ele.name,
        value: ele.key
    })) ?? []
let curIndex = 0
const formatList = (ind: number, bol?: boolean) => {
    curIndex = ind
    const list: ExternalDataQueryListType['selList'] = []
    // 第一行就是已经选择的数据集内容
    const firstList = curQuery.value.dataSetList.map(ele => ({
        ...ele
    }))
    const curObj = firstList?.[curIndex] ?? {}
    list.push({
        checkKey: curObj?.value,
        list: firstList.map(ele => ({
            label: ele.name,
            value: ele.value
        }))
    })
    list.push({
        list: formatKeyList(curObj?.keys ?? [])
    })
    curQuery.value.selList = list
    // 清空已经选择的数据
    curQuery.value.keysList = curObj?.choosedKeys ?? []
    bol ? ((dataConfig.value = {}), emit('confirmDataConfig', {})) : ''
}
const changeKeys = async () => {
    curQuery.value.dataSetList[curIndex].choosedKeys = curQuery.value.keysList
    await toggleQueryMode()
    emit('changeSource', queryList.value)
    emitChangeContent()
}
// 切换已选择内容
const switchShow = (ind: number) => {
    if (ind === curIndex) {
        return
    }

    formatList(ind)
}
// 删除查询
function deleteQuery(uuid: string) {
    if (queryList.value.length === 1) {
        message.warning($t('atLeastOneQuery'))
        return
    }
    const index = queryList.value.findIndex(v => v.uuid === uuid)
    if (index === -1) return
    Modal.confirm({
        title: $t('warning'),
        content: `${$t('doYouWantToDeleteThisQuery')}？`,
        okType: 'danger',
        centered: true,
        closable: true,
        wrapClassName: 'confirm-modal',
        onOk() {
            queryList.value.splice(index, 1)
            if (currentId.value === uuid) {
                currentId.value = queryList.value[0]?.uuid || ''
            }
        }
    })
}
// 选择查询tab
async function onSelectTab(v: { uuid: string }) {
    await toggleQueryMode()
    currentId.value = v.uuid
}
// 添加查询
function addQuery() {
    if (queryList.value.length >= MAX_COUNT) return
    const baseObj: ExternalDataQueryListType = {
        uuid: uuidv4(),
        encode: encode.value || DefaultEncode,
        name: `${queryList.value.length + 1}`,
        condition: '',
        conditionType: 'KQL',
        query: '',
        isCodeEditor: false,
        dataSetList: [],
        keysList: [],
        selList: []
    }
    queryList.value.push(baseObj)
    if (!currentId.value) {
        currentId.value = queryList.value[queryList.value.length - 1].uuid
    }
}
// 显示编码器
function showEncoderFun() {
    showEncoder.value = true
}
function onSaveEncoder(res: string) {
    encode.value = res
    showEncoder.value = false
    emitChangeContent()
}
// 数据配置字段
const keysOptions = ref<
    {
        label: string
        value: string
    }[]
>([])
// 打开数据配置
const dataConfigOpen = ref(false)
let queryData: any[] = []
watch(
    () => props.showData,
    () => {
        queryData = cloneDeep(props.showData ?? [])
    },
    {
        immediate: true
    }
)
const getPropertyListKeys = () => {
    const keys = Object.keys(queryData?.[0] || {})
    // 循环找十次看看能不能找不到不同的key
    for (let index = 0; index < Math.min(queryData.length, 10); index++) {
        const element = Object.keys(queryData?.[index] || {})
        element.forEach(element => {
            if (keys.every(ele => ele !== element)) {
                keys.push(element)
            }
        })
    }
    return keys
}
// 非结构数据源/结构化数据/碳排放/外部数据源 ---获取数据配置可选择的key
const getDataConfgiKeys = () => {
    // 选择的字段
    !isStructuredData.value &&
        queryList.value
            .map(ele =>
                ele.keysList.map(mapEle => ({
                    label: mapEle,
                    value: mapEle
                }))
            )
            .flat()
            .forEach(ele => {
                if (
                    keysOptions.value.every(
                        someEle => someEle.label !== ele.label && someEle.value !== ele.value
                    )
                ) {
                    keysOptions.value.push(ele)
                }
            })
    try {
        // 返回数据的字段
        getPropertyListKeys().forEach(keys => {
            if (keysOptions.value.every(someEle => someEle.value !== keys)) {
                keysOptions.value.push({
                    label: keys,
                    value: keys
                })
            }
        })
    } catch (_) {}
}
const openDataConfig = () => {
    keysOptions.value = []
    getDataConfgiKeys()
    if (!keysOptions.value.length) {
        ElMessage({
            message: $t('noData'),
            type: 'warning'
        })
        return
    }
    const newSelectObj: DataSourceType = {}
    let noKeysFlag = false
    type KeyType = 'groupKey' | 'xKey' | 'valKey'
    Object.keys(props?.selectedObj ?? {}).forEach(ele => {
        if (Object.prototype.toString.call(props?.selectedObj?.[ele as KeyType]) === '[object Array]') {
            newSelectObj[ele as KeyType] = (props.selectedObj?.[ele as KeyType] as string[]).filter(
                (filEle: string) => keysOptions.value.some(ev => ev.value === filEle)
            )
            if (
                newSelectObj?.[ele as KeyType]?.length !==
                props.selectedObj?.[ele as KeyType]?.length
            ) {
                noKeysFlag = true
            }
        }
    })

    if (noKeysFlag) {
        emit('confirmDataConfig', cloneDeep(newSelectObj))
    }
    dataConfigOpen.value = true
}
const dataConfig = ref<DataSourceType>(props.selectedObj ?? {})
type DataSourceKeyType = keyof DataSourceType
const dataConfigModalRef = ref()
// 确认数据配置
const confirmDataConfig = (val: DataSourceType) => {
    dataConfig.value = {}
    dataConfigModalRef.value.GetDataConfig().forEach((ele: { key: DataSourceKeyType }) => {
        dataConfig.value[ele.key] = cloneDeep(val[ele.key])
    })

    emit('confirmDataConfig', cloneDeep(dataConfig.value))
    emitChangeContent()
}

const aggregationFormRef = ref()
const toggleQueryMode = async (bol?: boolean) => {
    if (!isStructuredData.value) {
        return
    }
    if (
        !curQuery.value?.isCodeEditor &&
        curQuery.value?.dataSetList?.length &&
        aggregationFormRef.value
    ) {
        curQuery.value.query = await aggregationFormRef.value.formToCode(curQuery.value)
    }
    if (bol) {
        curQuery.value.isCodeEditor = !curQuery.value?.isCodeEditor
    }
}
const setFormState = (formState: ExternalFormStateType) => {
    curQuery.value.formState = formState
    emitChangeContent()
}
/**
 * 校验字符串是否为有效的 JSON 格式
 * @param {string} str - 需要校验的字符串
 * @returns {boolean} - 若为有效 JSON 则返回 true，否则返回 false
 */
function isJSONString(str: string) {
    // 首先判断是否为字符串类型（避免非字符串参数传入）
    if (typeof str !== 'string') {
        return false
    }

    try {
        // 尝试解析 JSON 字符串
        const parsed = JSON.parse(str)
        // 额外判断解析结果是否为对象或数组（排除纯值类型，可选）
        // 若允许 JSON 纯值（如 "123"、"true"），可删除以下判断
        return typeof parsed === 'object' && parsed !== null
    } catch (_) {
        // 解析失败，说明不是有效 JSON
        return false
    }
}
// 提供给外部获取数据 bol 不检测是否符合要求（mqtt不需要检测）
async function GetExternalSoureQuery(bol = true) {
    await toggleQueryMode()
    // 是否切换查询方式
    const isCodeEditor = curQuery.value?.isCodeEditor
    const keysFlag = queryList.value.every(ele => ele.keysList.length)
    let dataKeys =
        dataConfig.value &&
        Object.keys(dataConfig.value).length &&
        Object.keys(dataConfig.value).every(ele =>
            Array.isArray(dataConfig.value![ele as DataSourceKeyType])
                ? dataConfig.value![ele as DataSourceKeyType]!.length
                : dataConfig.value![ele as DataSourceKeyType]
        )

    // 结构数据源无需先选数据配置
    if (isStructuredData.value) {
        dataKeys = true
    }
    let isAllow = !bol
    // DSL格式需要输入JSON格式
    let needConditioJson = true
    if (bol && !isCodeEditor) {
        isAllow = true
        if (!dataKeys || !keysFlag) {
            ElMessage({
                message: keysFlag ? $t('pleaseConfigureTheData') : $t('pleaseSelectADataSource'),
                type: 'warning'
            })
            isAllow = false
        } else if (props.needConditionType) {
            //    DSL格式需要输入JSON格式
            queryList.value.forEach(ele => {
                if (ele.conditionType === 'DSL' && ele.condition && !isJSONString(ele.condition)) {
                    needConditioJson = false
                }
            })
            !needConditioJson &&
                ElMessage({
                    message: $t('pleaseEnterAJSONStringShenSelectingDSLFormat'),
                    type: 'warning'
                })
            isAllow = needConditioJson
        }
    }
    queryList.value.forEach(ele => (ele.encode = encode.value))
    return {
        queryList: cloneDeep(queryList.value),
        isAllow
    }
}
const emitChangeContent = () => {
    emit('changeContent', true)
}
function init() {
    !queryList.value.length && addQuery()
    if (!currentId.value) {
        currentId.value = queryList.value[queryList.value.length - 1].uuid
    }
    encode.value = queryList.value[0].encode
    props.isMore && formatList(0, false)
}
init()
defineExpose({
    GetExternalSoureQuery,
    showEncoderFun
})
</script>
<style scoped lang="scss">
@import url(./reversalCheckbox.scss);
.external {
    &-box {
        background: #ffffff;
        border-radius: 6px;
        border: 1px solid #e2e4f0;
        display: flex;
        flex-direction: column;
        &-select {
            border-bottom: 1px solid #e2e4f0;
        }
        &-option {
            & > div:not(:first-child) {
                border-left: 1px solid #e2e4f0;
            }
            p.active {
                background: #f6f8ff;
                border-radius: 6px;
            }
        }
    }
    .external-tab--scrollbar {
        max-width: calc(100% - 50px);
    }
    .external-tab--btn {
        width: 36px;
        height: 36px;
        background: #e7ecff;
        border-radius: 6px;
        padding: 0;
        color: #4166ff;
        font-size: 12px;
        &:hover {
            opacity: 0.8;
        }
    }
    &-tab-operate {
        :deep(.ant-btn) {
            min-width: 75px;
            height: 30px;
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
        }
    }
    &-textarea {
        :deep(.el-textarea__inner) {
            height: 100%;
        }
        :deep(.textarea_needConditionType) {
            .el-textarea__inner {
                padding-top: 42px;
            }
        }
    }
}
</style>
