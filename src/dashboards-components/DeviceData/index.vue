<template>
    <div class="device-data">
        <BreadcrumbTool class="mb-[22px]" :breadcrumbList="breadcrumbList" />
        <ToolbarForm @save="onSave" @timeChange="timeChange" />
        <input type="file" id="myFile" v-if="!isProd" style="cursor: pointer; width: 200px" />
        <div class="mt-[12px] flex w-full gap-[18px] flex-1 overflow-hidden">
            <div class="device-data--box flex-1">
                <chart
                    v-if="chartRefresh"
                    :rawData="rawData"
                    :queryListData="queryListData"
                    :type="currentItem.chartType"
                    :sqlForm="currentItem.sqlForm"
                    :chartName="currentItem.name"
                    @changeRowColumn="changeRowColumn"
                    v-model:extension="currentForm.extension"
                ></chart>
                <div
                    v-if="queryIsloading"
                    class="fixed left-0 top-0 w-[100%] h-[100%] flex justify-center items-center bg-[rgba(255,255,255,0.3)] z-999"
                >
                    <a-spin size="large" />
                </div>
            </div>
            <div class="device-data--box w-[300px] py-[16px]">
                <div class="flex-cb flex-none px-[18px]">
                    <div class="flex-1 flex-cs box-title gap-[6px]">
                        <img src="./icons/listIcon.svg" alt="" class="size-[14px]" />
                        {{ t('queryList', true) }}
                    </div>
                    <!-- <img src="./icons/historyRecord.svg" alt="" class="size-[16px]" /> -->
                </div>
                <div class="mt-[12px] flex-none px-[18px]">
                    <a-input
                        v-model:value="keyword"
                        :placeholder="t('enterKeywordsToSearch', true)"
                    />
                </div>
                <div class="mt-[12px] flex-1 overflow-hidden">
                    <el-scrollbar class="px-[18px]" :key="currentForm.mode">
                        <template v-for="v in filterHistoryList" :key="v.id">
                            <div
                                class="history-list--item"
                                :class="{ 'is-active': v.id === Number(state.currentId) }"
                                @click="onSelect(v)"
                            >
                                <div class="flex-1">{{ v.name }}</div>
                                <a-button
                                    type="text"
                                    class="!p-0 !size-[24px] mr-[-5px]"
                                    @click.stop="onDelete(v)"
                                >
                                    <img src="./icons/deleteIcon.svg" alt="" class="size-[14px]" />
                                </a-button>
                            </div>
                        </template>
                    </el-scrollbar>
                </div>
            </div>
        </div>
        <QueryForm
            class="mt-[24px]"
            v-model="currentItem.sqlForm"
            v-model:formId="state.formId"
            :encoderList="encoderList"
            :timeRange="timeRange"
            @run="onRunQuery"
            ref="queryFormRef"
        />
        <ModalSave ref="modalSaveRef" />
    </div>
</template>

<script setup lang="ts">
import BreadcrumbTool from '@/components/common/BreadcrumbTool.vue'
import QueryForm from './components/QueryForm/index.vue'
import ToolbarForm from './components/ToolbarForm.vue'
import chart from './components/chart/index.vue'
import { useI18n } from '@/toolkit/translate'
import { reactive } from 'vue'
import { HistoryItem } from './helper/types'
import { useDebouncedRef } from '@/hooks/useDebouncedRef'
import { message, Modal } from 'ant-design-vue'
import { createDeviceContext } from './helper/useDeviceContext'
import { getDefaultHistoryItem } from './helper/contents'
import { cloneDeep } from 'lodash'
import ModalSave from './components/ModalSave.vue'
import { InfluxEditMode, QueryListItem } from './components/QueryForm/helpers/types'
import { isEqual, remoteToFormData } from './helper/utils'
import moment from 'moment'
import { encoderData } from './helper/utils'
import { getDefaultQuery } from './components/QueryForm/helpers/contents'
import { Breadcrumb } from '@/toolkit/types'
import { formatInfluxAggTime } from './components/QueryForm/helpers'
import { formatCreateEmptyData, replateCreateEmpty } from '@plugin/defaultDefine'
import { apiInstance } from '@/service/initApi'
import { ErrorCode } from '@/adapters/package-shared'
import { errorCodeHandler } from '@/service/error-handler'
import { RespDeviceQueryConfig } from '@/types/external/data-contracts'

const isProd = import.meta.env.MODE === 'prod'

const { t, tt } = useI18n()

const breadcrumbList = ref<Breadcrumb[]>([
    {
        title: tt('deviceManagement', true),
        key: 'deviceManagement',
        i18n: '设备管理',
        path: null
    },
    {
        title: tt('deviceData', true),
        key: 'deviceData',
        i18n: '设备数据',
        path: null
    }
])
const state = reactive({
    currentId: '',
    formId: '',
    height: 0,
    historyList: [] as RespDeviceQueryConfig[],
    oldCurrentItem: null as HistoryItem | null
})
const currentItem = ref<HistoryItem>(getDefaultHistoryItem())
const modalSaveRef = ref<InstanceType<typeof ModalSave>>()
const queryFormRef = ref<InstanceType<typeof QueryForm>>()
const keyword = useDebouncedRef('', 300)

const filterHistoryList = computed(() =>
    state.historyList.filter(v => (keyword.value ? v.name.includes(keyword.value) : true))
)
const currentForm = computed(
    () => currentItem.value.sqlForm.find(v => v.uuid === state.formId) || getDefaultQuery()
)
const timeRange = computed(() =>
    currentItem.value.useCustomTime ? currentItem.value.timeRange : []
)

watch(
    () => timeRange.value,
    () => {
        formatInfluxAggTime(currentItem.value.timeRange, currentItem.value.sqlForm)
        // for (let i = 0; i < currentItem.value.sqlForm.length; i++) {
        //     const item = currentItem.value.sqlForm[i]
        //     item.query = queryFormRef.value?.formToCode(item.form, item.name) || ''
        // }
    },
    { immediate: true, deep: true }
)

// 刷新chart的显示
const chartRefresh = ref(true)
// 选择历史记录
async function onSelect(item: RespDeviceQueryConfig) {
    // 判断当前是否有修改
    const mode = await hasHistoryItemChanged()
    // 如果是关闭，则直接返回
    if (mode === 'close') return
    // 如果是保存，则保存当前记录
    if (mode === 'ok') {
        onSave()
        return
    }
    chartRefresh.value = false
    // 否则直接切换
    const detail = await getHistoryDetail(item.id)
    if (!detail) return
    state.currentId = `${item.id}`
    currentItem.value = detail
    queryFormRef.value?.clearValidate()
    chartRefresh.value = true
    getInflux()
}
// 删除历史记录
function onDelete(item: RespDeviceQueryConfig) {
    Modal.confirm({
        title: t('warning', true),
        content: `${t('doYouWantToDeleteThisRecord', true)}？`,
        okType: 'danger',
        centered: true,
        closable: true,
        wrapClassName: 'confirm-modal',
        async onOk() {
            await apiInstance.bp.removeDeviceQueryConfig(Number(item.id))
            state.historyList = state.historyList.filter(v => v.id !== Number(item.id))
            if (Number(state.currentId) === item.id) {
                state.currentId = ''
                state.oldCurrentItem = null
                // currentItem.value = getDefaultHistoryItem()
            }
        }
    })
}
// 设置当前项
function setCurrentItem(item: HistoryItem | null) {
    if (!item) return
    currentItem.value = cloneDeep(item)
}
const timeChange = () => {
    if (currentItem.value.useCustomTime && !currentItem.value.timeRange.length) {
        return
    }
    getInflux()
}
// 合并后的数据
const rawData = ref<unknown[]>([])
// 未合并之前的每条语句的数据
const queryListData = ref<unknown[]>([])
// 编码器需要接口请求回来的数据
const encoderList = ref<unknown[]>([])
const queryIsloading = ref(false)
const getInflux = async () => {
    const formatQueryStatement = sql => {
        const STARTTIMEFLAG = 'v.timeRangeStart'
        const ENDTIMEFLAG = 'v.timeRangeStop'
        let start = moment()
            .subtract(
                currentItem.value.lastTime.replace(/\D/g, ''),
                currentItem.value.lastTime.replace(/[^a-zA-Z]/g, '') as moment.DurationInputArg2
            )
            .toISOString()
        let stop = moment().toISOString()
        const timeArr = currentItem.value.timeRange
        if (currentItem.value.useCustomTime && timeArr.length) {
            start = timeArr[0]
            stop = timeArr[1]
        }
        sql = sql.replace(new RegExp(STARTTIMEFLAG, 'g'), start)
        sql = sql.replace(new RegExp(ENDTIMEFLAG, 'g'), stop)
        return sql
    }
    queryIsloading.value = true
    const queryList = currentItem.value.sqlForm
    const promiseAll: Promise<any>[] = []
    const encoderRaw: unknown[] = []
    queryList.forEach(
        (ele, index) =>
            ele.query &&
            promiseAll.push(
                new Promise(suc => {
                    ;(async function () {
                        let data: unknown[] = []
                        try {
                            data = await apiInstance.bp.queryInfluxStream(
                                {
                                    fluxQuery: formatQueryStatement(
                                        ele.mode === 'form'
                                            ? replateCreateEmpty(ele.query)
                                            : ele.query
                                    )
                                },
                                {
                                    timeout: 20000,
                                    customOptions: {
                                        loading: false
                                    }
                                } as any
                            )
                            if (Object.prototype.toString.call(data) === '[object String]') {
                                queryIsloading.value = false
                                errorCodeHandler('', {
                                    errorCode: ErrorCode.IncompleteStreamData,
                                    errorMessage: 'Incomplete stream data'
                                })
                                return []
                            }
                        } catch (_err) {}
                        data = data.map((ele: any) => ({
                            ...ele,
                            _time: moment(ele._time).format('YYYY-MM-DD HH:mm:ss')
                        }))
                        encoderRaw[index] = data
                        // 编码器处理过后
                        if (ele.encoder) {
                            data = encoderData(t, ele.encoder, data) as unknown[]
                        }
                        const createEmpty = ele?.form?.createEmpty
                        if (createEmpty) {
                            data = formatCreateEmptyData(data)
                        }
                        suc(data)
                    })()
                })
            )
    )
    try {
        const list = await Promise.all(promiseAll)
        const newList = []
        list.forEach((ele: []) => newList.push(...(ele || [])))
        encoderList.value = encoderRaw
        queryListData.value = list
        rawData.value = newList
    } finally {
        queryIsloading.value = false
    }
}
// 运行查询
async function onRunQuery(form: QueryListItem) {
    if (currentItem.value.useCustomTime && !currentItem.value.timeRange.length) {
        message.error(t('pleaseSelectTheTimeRange', true))
        return
    }
    // 这里查询后，结果里面会多一个 __IS_ERROR__ ，会导致数据不一致，所以这里要处理成一致
    if (state.oldCurrentItem?.sqlForm) {
        for (let i = 0; i < state.oldCurrentItem?.sqlForm.length; i++) {
            const item = state.oldCurrentItem?.sqlForm[i]
            if (item.uuid === form.uuid) {
                item.__IS_ERROR__ = form.__IS_ERROR__
                break
            }
        }
    }
    getInflux()
}
// 保存
async function onSave() {
    if (currentItem.value.useCustomTime && !currentItem.value.timeRange.length) {
        message.error(t('pleaseSelectTheTimeRange', true))
        return
    }
    const valid = await validate()
    if (!valid) return
    try {
        const { name, id } = await modalSaveRef.value.open(currentItem.value, state.currentId)
        // 将新的 name 填充进来
        currentItem.value.name = name
        // 将新的 id 填充进来
        currentItem.value.id = id || state.currentId
        // 选中当前 id
        state.currentId = currentItem.value.id
        const index = state.historyList.findIndex(v => v.id === Number(state.currentId))
        if (index === -1) {
            state.historyList.push({ id, name })
        } else {
            state.historyList.splice(index, 1, { id, name })
        }
        state.oldCurrentItem = cloneDeep(currentItem.value)
    } catch (error) {
        console.error(error)
    }
}
// 校验数据
async function validate() {
    const sqlForm = currentItem.value.sqlForm
    let isError = true
    // 如果有多个 sql 表单，则校验所有 sql 表单
    for (let i = 0; i < sqlForm.length; i++) {
        const item = sqlForm[i]
        // 如果是查询语句模式，则校验查询语句是否为空
        if (item.mode === InfluxEditMode.Query) {
            item.__IS_ERROR__ = !item.query
            isError = !item.__IS_ERROR__
        }
        // 如果是表单模式，则校验表单内的字段是否为空
        if (item.mode === InfluxEditMode.Form) {
            item.__IS_ERROR__ =
                !item.form?.deviceList?.length ||
                !item.form?.instructionList?.length ||
                !item.form?.time ||
                !item.form?.timeUnit ||
                !item.form?.aggFunc
            isError = !item.__IS_ERROR__
            // 如果校验通过，则将表单转换为查询语句
            if (!item.__IS_ERROR__) {
                item.query = queryFormRef.value?.formToCode(item.form, item.name) || ''
            }
        }
    }
    // 再校验当前表单（因为当前表单不应该存在 __IS_ERROR__，组件内不好清除状态，所以这里把表单校验后置）
    const valid = await queryFormRef.value?.validate()
    return isError && valid
}
// 获取历史记录
async function getHistoryList() {
    const { data: res } = await apiInstance.bp.listDeviceQueryConfig()
    state.historyList = res?.list || []
}
// 获取历史记录详情
async function getHistoryDetail(id: number): Promise<HistoryItem | null> {
    const { data: res } = await apiInstance.bp.getDeviceQueryConfig(Number(id))
    const detail = remoteToFormData(res)
    if (!detail) {
        message.error(t('failedToGetHistoricalRecordDetails', true))
        return null
    }
    state.oldCurrentItem = cloneDeep(detail)
    return cloneDeep(detail)
}
// 判断历史记录是否有修改
function isHistoryItemChanged() {
    if (!state.oldCurrentItem) return false
    return !isEqual(state.oldCurrentItem, currentItem.value)
}
// 历史记录修改时提示弹窗
function hasHistoryItemChanged() {
    if (!isHistoryItemChanged()) return 'cancel'
    return new Promise(resolve => {
        Modal.confirm({
            title: t('warning', true),
            content: `${t('doYouWantToSaveTheCurrentRecord', true)}？`,
            okType: 'danger',
            // okType: 'primary',
            centered: true,
            closable: true,
            wrapClassName: 'confirm-modal',
            cancelText: `${t('save', true)}`,
            okText: `${t('giveUp', true)}`,
            onOk() {
                resolve('cancel')
            },
            onCancel(_cb, e) {
                // 点击右上角关闭
                if (e) {
                    resolve('close')
                } else {
                    resolve('ok')
                }
                return Promise.resolve()
            }
        })
    })
}
const changeRowColumn = (rankObj, id) => {
    const sqlForm = currentItem.value.sqlForm.map(ele => {
        if (ele.uuid === id) {
            ele.extension = rankObj
        }
        return ele
    })
    currentItem.value = {
        ...currentItem.value,
        sqlForm
    }
}

onMounted(() => {
    getHistoryList()

    const myFileElement = document.getElementById('myFile')
    myFileElement?.addEventListener('change', handleFiles, false)
})

const handleFiles = event => {
    const file = event.target.files[0]
    const reader = new FileReader()
    reader.onload = function (e) {
        try {
            const data = JSON.parse((e?.target?.result || {}) as string)
            queryListData.value = [data]
            rawData.value = data
        } catch (error) {
            console.error(error)
        }
    }
    reader.readAsText(file)
}

createDeviceContext({ currentItem, setCurrentItem })
</script>

<style scoped lang="scss">
.device-data {
    height: 100%;
    min-height: 800px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    .device-data--box {
        background: #ffffff;
        border: 1px solid #e2e4f0;
        min-height: 300px;
        box-sizing: border-box;
        color: #1b1d1f;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        .box-title {
            font-weight: 500;
            font-size: 14px;
            line-height: 20px;
        }
    }
    .history-list--item {
        height: 32px;
        border-radius: 6px;
        font-weight: 400;
        font-size: 12px;
        color: #1b1d1f;
        line-height: 18px;
        padding: 7px 10px 7px 12px;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: space-between;
        cursor: pointer;
        &.is-active {
            background: #f6f8ff;
        }
        & + .history-list--item {
            margin-top: 4px;
        }
    }
}
</style>
