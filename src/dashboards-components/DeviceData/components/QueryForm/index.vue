<template>
    <div class="query-form">
        <div v-if="!isMQTTQuery" class="flex-cb overflow-hidden">
            <div class="flex-1 flex-cs gap-[6px] overflow-hidden">
                <el-scrollbar class="query-tab--scrollbar">
                    <div class="flex-cs gap-[6px]">
                        <template v-for="v in queryList" :key="v.uuid">
                            <TitleTag
                                v-model="v.name"
                                :isActive="v.uuid === state.currentId"
                                :isError="v.__IS_ERROR__"
                                @delete="deleteQuery(v.uuid)"
                                @click="onSelectTab(v)"
                            />
                        </template>
                    </div>
                </el-scrollbar>
                <a-button
                    type="primary"
                    @click="addQuery"
                    class="query-tab--btn"
                    v-if="queryList.length < MAX_COUNT"
                >
                    <PlusOutlined />
                </a-button>
            </div>
            <div class="ml-[20px] flex-none">
                <a-button type="primary" @click="runQuery">{{ t('runAQuery', true) }}</a-button>
            </div>
        </div>
        <div v-if="!isMQTTQuery" class="flex-ce mt-[10px] gap-[6px] oper-btn-box">
            <slot name="btn-group"></slot>
            <a-button type="primary" @click="showEncoder">
                <img src="./icons/code.svg" alt="" />
                {{ t('encoder', true) }}
            </a-button>
            <!-- <a-button type="primary">
                <img src="./icons/result.svg" alt="" />
                {{ t('displayData', true) }}
            </a-button> -->
            <a-button type="primary" @click="toggleQueryMode">
                <img src="./icons/toggle.svg" alt="" />
                {{ t('switchQueryMethod', true) }}
            </a-button>
        </div>
        <div class="mt-[8px]">
            <EditorCode
                v-if="currentQuery.mode === 'query'"
                v-model="currentQuery.query"
                ref="editorFormRef"
            />
            <EditorForm
                v-else
                v-model="currentQuery.form"
                :deviceList="state.deviceList"
                :deviceProfile="state.deviceProfile"
                :zoneTree="state.zoneTree"
                :timeRange="timeRange"
                ref="editorFormRef"
            />
        </div>
        <Encoder
            v-model:open="state.showEncoder"
            :sendCode="currentQuery.encoder"
            @saveCode="onSaveEncoder"
            :dataSource="
                props.encoderList?.length ? (props.encoderList[currentQueryIndex] as unknown[]) : []
            "
        />
    </div>
</template>

<script setup lang="ts">
import { PlusOutlined } from '@ant-design/icons-vue'
import {
    FormStateType,
    InfluxAggFunc,
    InfluxAggUnit,
    InfluxEditMode,
    QueryListItem
} from './helpers/types'
import { onMounted, PropType } from 'vue'
import EditorForm from './EditorForm.vue'
import TitleTag from './TitleTag.vue'
import { useI18n } from '@/toolkit/translate'
import { message, Modal } from 'ant-design-vue'
import { getDefaultFormState, getDefaultQuery } from './helpers/contents'
import EditorCode from './EditorCode.vue'
import Encoder from '../encoder/index.vue'
import { apiInstance } from '@/service/initApi'
import { workbenchNameBase } from '@/adapters/workbenchRoutes'
import { decryptString } from '@/adapters/package-shared'

const MAX_COUNT = 6
const { t } = useI18n()

const emit = defineEmits<{
    (e: 'run', value: QueryListItem): void
    (e: 'update:modelValue', value: QueryListItem[]): void
    (e: 'update:formId', value: string): void
}>()
const props = defineProps({
    modelValue: {
        type: Array as PropType<QueryListItem[]>,
        required: true
    },
    encoderList: {
        type: Array as PropType<unknown[]>
    },
    formId: {
        type: String,
        default: ''
    },
    timeRange: {
        type: Array as PropType<string[]>,
        default: () => []
    },
    isCache: {
        type: Boolean,
        default: false
    },
    isMQTTQuery: {
        type: Boolean,
        default: false
    }
})

const state = reactive({
    currentId: '',
    zoneTree: [] as any[],
    deviceList: [] as any[],
    deviceProfile: null as Record<string, any[]> | null,
    bucket: '',
    showEncoder: false
})
const editorFormRef = ref<InstanceType<typeof EditorForm>>()
const queryList = ref<QueryListItem[]>([])

watch(
    () => state.currentId,
    val => {
        emit('update:formId', val)
    },
    { immediate: true }
)
watch(
    () => props.formId,
    val => {
        state.currentId = val
    },
    { immediate: true }
)

watch(
    () => props.modelValue,
    val => {
        queryList.value = val || []
        if (queryList.value.length === 0) {
            state.currentId = ''
            addQuery()
        } else {
            const item = queryList.value.find(v => v.uuid === state.currentId)
            if (!item) {
                state.currentId = queryList.value[0].uuid
            }
        }
    },
    { immediate: true, deep: true }
)
watch(
    () => queryList.value,
    val => {
        emit('update:modelValue', val)
    },
    { deep: true }
)

const currentQuery = computed(
    () => queryList.value.find(v => v.uuid === state.currentId) || getDefaultQuery()
)
watch(
    () => props.isMQTTQuery,
    bol => {
        if (bol) {
            currentQuery.value.mode = InfluxEditMode.Form
        }
    },
    {
        immediate: true
    }
)
const currentQueryIndex = computed(
    () => queryList.value.findIndex(v => v.uuid === state.currentId) || 0
)

// 查询语句生成表单
function codeToForm(code: string) {
    const formData = getDefaultFormState()
    const deviceList = code.match(/r\["dev_eui"\] == "(.*?)"/g) || []
    const instructionList = code.match(/r\["_measurement"\] == "(.*?)"/g) || []
    const createEmpty = code.includes('createEmpty: true')
    let allInstructionList: string[] = []
    let allInstructionPrefix: string[] = []
    // 标记是否有不存在的设备或指令
    let isInvalid = false
    for (let i = 0; i < deviceList.length; i++) {
        const device = deviceList[i].replace(/r\["dev_eui"\] == "(.*?)"/, '$1')
        const deviceItem = state.deviceList.find(v => v.deviceCustomId === device)
        // 过滤不存在的设备
        if (!deviceItem) {
            isInvalid = true
            continue
        }
        if (deviceItem.instructionPrefix) {
            allInstructionPrefix.push(deviceItem.instructionPrefix)
        }
        if (deviceItem.profileCustomId) {
            const profileList = state.deviceProfile?.[deviceItem.profileCustomId] || []
            allInstructionList = allInstructionList.concat(profileList.map(v => v.key))
        }
        formData.deviceList.push(device)
    }
    // 过滤重复指令
    allInstructionList = Array.from(new Set(allInstructionList))
    allInstructionPrefix = Array.from(new Set(allInstructionPrefix)).filter(v => v)
    for (let i = 0; i < instructionList.length; i++) {
        let instruction = instructionList[i].replace(/r\["_measurement"\] == "(.*?)"/, '$1')
        // 过滤掉设备前缀
        instruction = instruction.replace(new RegExp(`^${allInstructionPrefix.join('|')}`), '')
        // 过滤重复指令
        if (formData.instructionList.includes(instruction)) continue
        // 过滤不存在的指令
        if (!allInstructionList.includes(instruction)) {
            isInvalid = true
            continue
        }
        formData.instructionList.push(instruction)
    }
    // 将聚合时间、聚合单位、聚合函数提取出来
    formData.time = code.match(/every: (\d+)/)?.[1] || '10'
    formData.timeUnit =
        (code.match(/every: \d+(.*?)\,/)?.[1] as InfluxAggUnit) || InfluxAggUnit.Minute
    formData.aggFunc = (code.match(/fn: (.*?),/)?.[1] as InfluxAggFunc) || InfluxAggFunc.Max
    formData.createEmpty = createEmpty
    return { isInvalid, formData }
}
// 表单生成查询语句
function formToCode(formData: FormStateType, name?: string) {
    name = name || currentQuery.value?.name || 'device_report'
    let filterDeviceName = ''
    let filterInstruction = ''
    const measurementSet = new Set<string>()
    for (let i = 0; i < state.deviceList.length; i++) {
        const item = state.deviceList[i]
        // 过滤没有选中的设备
        if (!formData.deviceList.includes(item.deviceCustomId)) continue
        filterDeviceName += `r["dev_eui"] == "${item.deviceCustomId}" or `
        // 获取指令前缀
        const PREFIX = item.instructionPrefix || ''
        // 将前缀加入指令列表
        for (let j = 0; j < formData.instructionList.length; j++) {
            const instruction = formData.instructionList[j]
            measurementSet.add(`"${PREFIX}${instruction}"`)
            // filterInstruction += `r["_measurement"] == "${PREFIX}${instruction}" or `
        }
    }
    const prefix = 'r["_measurement"] == '
    const subfix = ' or '
    filterInstruction = prefix + [...measurementSet].join(`${subfix}${prefix}`)
    // 最后一个设备不加 or
    filterDeviceName = filterDeviceName.replace(/ or $/, '')
    // 最后一个指令不加 or
    filterInstruction = filterInstruction.replace(/ or $/, '')
    return `from(bucket: "${state.bucket}")
  |> range(start: v.timeRangeStart, stop: v.timeRangeStop)
  |> filter(fn: (r) => ${filterDeviceName})
  |> filter(fn: (r) => ${filterInstruction})
  |> aggregateWindow(every: ${formData.time ?? 10}${formData.timeUnit ?? InfluxAggUnit.Minute}, fn: ${formData.aggFunc ?? InfluxAggFunc.Max}, createEmpty: true)
  |> yield(name: "${name}")`
}
// 添加查询
function addQuery() {
    if (queryList.value.length >= MAX_COUNT) return
    queryList.value.push({
        ...getDefaultQuery(),
        name: `${queryList.value.length + 1}`
    })
    if (!state.currentId) {
        state.currentId = queryList.value[queryList.value.length - 1].uuid
    }
}
// 删除查询
function deleteQuery(uuid: string) {
    if (queryList.value.length === 1) {
        message.warning(t('atLeastOneQuery', true))
        return
    }
    const index = queryList.value.findIndex(v => v.uuid === uuid)
    if (index === -1) return
    Modal.confirm({
        title: t('warning', true),
        content: `${t('doYouWantToDeleteThisQuery', true)}？`,
        okType: 'danger',
        centered: true,
        closable: true,
        wrapClassName: 'confirm-modal',
        onOk() {
            queryList.value.splice(index, 1)
            if (state.currentId === uuid) {
                state.currentId = queryList.value[0]?.uuid || ''
            }
        }
    })
}
// 切换查询方式
function toggleQueryMode() {
    if (!currentQuery.value) return
    const mode =
        currentQuery.value.mode === InfluxEditMode.Query
            ? InfluxEditMode.Form
            : InfluxEditMode.Query
    if (mode === InfluxEditMode.Query) {
        currentQuery.value.query = formToCode(currentQuery.value.form)
    } else {
        const { isInvalid, formData } = codeToForm(currentQuery.value.query)
        // 表示有不存在的设备或指令
        if (isInvalid) {
            Modal.confirm({
                title: t('warning', true),
                content: `${t('instructionOrDeviceDoesNotExistContinuingOperationMayResultInDataLoss', true)}？`,
                okType: 'danger',
                centered: true,
                closable: true,
                wrapClassName: 'confirm-modal',
                onOk() {
                    currentQuery.value.form = formData
                    currentQuery.value.mode = mode
                }
            })
            return
        }
        currentQuery.value.form = formData
    }
    currentQuery.value.mode = mode
}
// 选择 tab
function onSelectTab(v: QueryListItem) {
    state.currentId = v.uuid
    nextTick(() => {
        // 如果当前tab有错误，则校验一下，把错误提示显示出来
        if (currentQuery.value.__IS_ERROR__) {
            validate()
        } else {
            clearValidate()
        }
        // 切换完tab后，应将tab的错误状态清除
        currentQuery.value.__IS_ERROR__ = false
    })
}
const route = useRoute()
// 获取设备数据
const deviceApiName = () => {
    const name = route.name as string
    // 工作台接口，普通的接口
    return name.includes(workbenchNameBase)
        ? 'getResourceDeviceQueryPageData'
        : 'getDeviceQueryPageData'
}
// 获取数据
async function fetchPageData() {
    const StorageKey = 'DeviceQueryPageData'
    let StorageData
    if (sessionStorage.getItem(StorageKey) && props.isCache) {
        StorageData = JSON.parse(sessionStorage.getItem(StorageKey) as string) as {
            bucket: string
            deviceList: unknown[]
            zoneTree: unknown[]
            deviceProfile: Record<string, string>
        }
    } else {
        const { data } = props.isMQTTQuery
            ? await apiInstance.bp.getDeviceQueryPageDataWithStatus()
            : await apiInstance.bp[deviceApiName()]()
        StorageData = data
        if (localStorage.getItem('bucketName') && !StorageData?.bucket) {
            StorageData.bucket = await decryptString(localStorage.getItem('bucketName'))
            try {
                // 去掉双引号
                StorageData.bucket = JSON.parse(StorageData.bucket)
            } catch (_) {}
        }
        localStorage.setItem(StorageKey, JSON.stringify(StorageData))
    }
    state.bucket = StorageData?.bucket || ''
    state.zoneTree = [].concat(StorageData?.zoneTree || [])
    state.deviceList = StorageData?.deviceList || []
    state.deviceProfile = StorageData?.deviceProfile || null
}
// 运行查询
async function runQuery() {
    const form = await getQueryForm()
    if (!form) return
    emit('run', form)
}
// 检测表单
function validate() {
    // 校验后已经有错误提示了，就不要在tab上显示错误状态了
    currentQuery.value.__IS_ERROR__ = false
    return editorFormRef.value?.validate()
}
// 清空检测
async function clearValidate() {
    editorFormRef.value?.clearValidate()
}
// 获取查询表单
async function getQueryForm(bol = true) {
    if (bol) {
        const valid = await validate()
        if (!valid) return null
    }
    // 表单模式下转换为代码
    if (currentQuery.value.mode === InfluxEditMode.Form) {
        currentQuery.value.query = formToCode(currentQuery.value.form)
    }
    return currentQuery.value
}
// 显示编码器
function showEncoder() {
    state.showEncoder = true
}
// 保存编码器
function onSaveEncoder(code: string) {
    currentQuery.value.encoder = code
    state.showEncoder = false
}
// 获取设备数据
async function getDeviceFormData() {
    return (currentQuery.value?.form?.deviceList || []).map(v => {
        const device = state.deviceList.find(item => item.deviceCustomId === v)
        const profileCustomId = device?.profileCustomId
        const deviceProfile = state.deviceProfile?.[profileCustomId]
        return {
            ...device,
            deviceProfile
        }
    })
}

onMounted(async () => {
    await fetchPageData()
})

defineExpose({
    getDeviceFormData,
    formToCode,
    validate,
    clearValidate,
    getQueryForm: () => getQueryForm(false),
    runQuery
})
</script>

<style scoped lang="scss">
.query-form {
    display: flex;
    flex-direction: column;
    position: relative;
    .query-tab--scrollbar {
        max-width: calc(100% - 50px);
    }
    .query-tab--btn {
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
    .oper-btn-box {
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
}
</style>
