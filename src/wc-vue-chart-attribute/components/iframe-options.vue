<template>
    <div class="iframe-options" ref="rootElement">
        <el-form ref="formRef" :model="configObj" class="form-wrap" label-position="top">
            <el-form-item
                prop="url"
                :label="$t('webPageAddress', true)"
                :rules="[{ validator: validateUrl, trigger: ['blur', 'change'] }]"
            >
                <el-input
                    v-model="configObj!.url"
                    :placeholder="$t('pleaseEnterTheWebAddress')"
                    @change="() => emitConfigChange()"
                />
            </el-form-item>
            <el-collapse v-model="activeName">
                <el-collapse-item name="content">
                    <template #title>
                        <div>{{ $t('params') }}</div>
                        <el-button :icon="Plus" @click.stop="addParamsItem" />
                    </template>
                    <div
                        v-for="(v, i) in configObj.params"
                        :key="(v as any).id"
                        class="form-item-box"
                    >
                        <el-form-item
                            :label="$t('key', true)"
                            :prop="`params.${i}.key`"
                            :rules="[
                                {
                                    validator: validateKey((v as any).id),
                                    trigger: ['blur', 'change']
                                }
                            ]"
                        >
                            <el-input
                                v-model="v.key"
                                :placeholder="$t('pleaseEnterTheKey')"
                                @change="() => emitConfigChange()"
                            />
                        </el-form-item>
                        <el-form-item
                            :label="$t('value', true)"
                            :prop="`params.${i}.value`"
                            :rules="[{ validator: validateValue, trigger: ['blur', 'change'] }]"
                        >
                            <el-input
                                v-model="v.value"
                                :placeholder="$t('pleaseEnterTheValue')"
                                @change="() => emitConfigChange()"
                            />
                            <el-button
                                :icon="Minus"
                                circle
                                @click="delParamsItem(i)"
                                class="del-btn"
                            />
                        </el-form-item>
                    </div>
                </el-collapse-item>
            </el-collapse>
        </el-form>
    </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch, nextTick } from 'vue'
import { IFrameOptionsType } from '@/types'
import useTranslate from '@/hook/useTranslate'
import { Plus, Minus } from '@element-plus/icons-vue'
import {
    ElCollapse,
    ElCollapseItem,
    ElInput,
    ElForm,
    ElFormItem,
    ElButton,
    FormInstance
} from 'element-plus'
import { cloneDeep, isEqual } from 'lodash'
import { urlReg } from './common'

const defaultModel: IFrameOptionsType = {
    url: '',
    params: []
}
const emit = defineEmits<{
    (e: 'configChange', value: IFrameOptionsType | null): void
}>()
const prop = defineProps({
    config: {
        type: String,
        default: ''
    }
})

const { $t } = useTranslate()
const formRef = ref<FormInstance>()
const rootElement = ref()
const activeName = ref(['content'])
const configObj = ref<IFrameOptionsType>({
    ...defaultModel
})

const errorList: string[] = []

// 发布配置变化
function emitConfigChange() {
    nextTick(() => {
        const oldConfig = JSON.parse(prop.config || 'null') || {}
        // 如果有错误则不发布
        if (errorList.length && oldConfig?.url === configObj.value?.url) return
        let params: IFrameOptionsType | null = null
        if (configObj.value) {
            params = {
                ...configObj.value,
                params: configObj.value.params.map(item => ({
                    key: item.key,
                    value: item.value
                }))
            }
        }
        emit('configChange', params)
    })
}
// 设置配置对象
function setConfigObj() {
    if (compareConfigObj()) return
    const options: IFrameOptionsType = JSON.parse(prop.config || 'null') || {
        ...defaultModel
    }
    // if (!configObj.value.params?.length) {
    //     addParamsItem()
    // }
    options.params = options.params.map((item, i) => ({ ...item, id: Date.now() + i }))
    configObj.value = options
}
// 比较是否变更
function compareConfigObj() {
    if (!prop.config) return false
    const newVal = cloneDeep(configObj.value)
    newVal.params = newVal.params.map(item => ({
        key: item.key,
        value: item.value
    }))
    return isEqual(newVal, JSON.parse(prop.config))
}
// 添加参数
async function addParamsItem() {
    if (!configObj.value) return
    if (!configObj.value.params) configObj.value.params = []
    if (configObj.value.params.length) {
        const valid = await validate()
        if (!valid) return
    }
    configObj.value.params.push({ key: '', value: '', id: Date.now() } as any)
    emitConfigChange()
}
// 删除参数
function delParamsItem(i: number) {
    if (!configObj.value) return
    configObj.value.params.splice(i, 1)
    emitConfigChange()
}
// 添加错误列表
function addErrorList(field: string) {
    if (!errorList.includes(field)) {
        errorList.push(field)
    }
}
// 删除错误列表
function delErrorList(field: string) {
    const index = errorList.indexOf(field)
    if (index > -1) {
        errorList.splice(index, 1)
    }
}
// 验证URL
function validateUrl(rule: any, value: string, callback: any) {
    if (!value) {
        addErrorList(rule.field)
        callback(new Error($t('pleaseEnterTheWebAddress')))
    }
    // 是否有 http 或 https
    else if (!/^https?:\/\//.test(value)) {
        addErrorList(rule.field)
        callback(new Error($t('pleaseInputCorrectUrl')))
    }
    // 校验是否是 URL, 可以携带参数
    else if (!urlReg.test(value)) {
        addErrorList(rule.field)
        callback(new Error($t('pleaseInputCorrectUrl')))
    } else {
        delErrorList(rule.field)
        callback()
    }
}
// 验证Key,保证 key 唯一
function validateKey(id: number) {
    return function (rule: any, value: string, callback: any) {
        if (!value) {
            addErrorList(rule.field)
            callback(new Error($t('pleaseEnterTheKey')))
        } else if (
            configObj.value?.params.some(item => item.key === value && (item as any).id !== id)
        ) {
            addErrorList(rule.field)
            callback(new Error($t('theKeyNeedsToBeUnique')))
        } else {
            delErrorList(rule.field)
            callback()
        }
    }
}
// 验证Value
function validateValue(rule: any, value: string, callback: any) {
    if (!value) {
        addErrorList(rule.field)
        callback(new Error($t('pleaseEnterTheValue')))
    } else {
        delErrorList(rule.field)
        callback()
    }
}
// 校验表单
async function validate() {
    let valid = false
    try {
        await formRef.value?.validate()
        valid = true
    } catch (_error) {
        valid = false
    }
    return valid
}

watch(
    () => prop.config,
    () => {
        setConfigObj()
    }
)
onMounted(() => {
    setConfigObj()
})

defineExpose({
    validate
})
</script>
<style scoped lang="scss">
.iframe-options {
    .form-wrap {
        margin-top: 10px;
        .form-item-box {
            display: flex;
            gap: 18px;
            align-items: flex-start;
        }
    }
    :deep(.el-collapse-item) {
        .el-collapse-item__header {
            display: flex;
            justify-content: space-between;
            padding-right: 4px;
        }
        .el-button {
            width: 23px;
            height: 23px;
            background: #e7ecff;
            border-radius: 5px;
            color: #4166ff;
            font-size: 12px;
            padding: 0px;
            border: none;
            &:hover {
                background: #d3d9ff;
            }
        }
        .el-collapse-item__wrap {
            margin-top: 10px;
        }
        .el-input {
            width: 160px;
            .el-input__wrapper {
                width: 100%;
            }
        }
        .del-btn {
            margin-left: 10px;
        }
    }
}
</style>
