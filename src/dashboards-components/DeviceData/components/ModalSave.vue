<template>
    <a-modal
        v-model:open="state.visible"
        @ok="onOk"
        width="616px"
        :title="title"
        centered
        :maskClosable="false"
        :closable="false"
        :okText="t('save', true)"
        @cancel="onCancel"
        wrapClassName="device-modal-save"
    >
        <div class="modal-body">
            <a-form labelAlign="right" autocomplete="off" :model="state">
                <a-form-item
                    v-if="state.id"
                    :label="`${t('saveMethod', true)}`"
                    name="method"
                    v-bind="validateInfos.method"
                >
                    <a-radio-group v-model:value="state.method" :options="savaMethodOptions" />
                </a-form-item>
                <a-form-item :label="`${t('name', true)}`" name="name" v-bind="validateInfos.name">
                    <a-input
                        v-model:value="state.name"
                        class="w-[320px]"
                        allow-clear
                        :placeholder="`${t('pleaseEnter', true)}`"
                    />
                </a-form-item>
            </a-form>
        </div>
    </a-modal>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { useI18n } from '@/toolkit/translate'
import { Form, message } from 'ant-design-vue'
import { PromiseAwait } from '@/toolkit/promiseAwait'
import { HistoryItem } from '../helper/types'
import { formToRemoteData } from '../helper/utils'
import { apiInstance } from '@/service/initApi'

const awaitKey = `modal_${Math.random().toString(36).slice(2)}`

const useForm = Form.useForm
const { t } = useI18n()

const savaMethodOptions = computed(
    () =>
        [
            { label: t('cover', true), value: 'cover' },
            { label: t('newlyBuild', true), value: 'add' }
        ] as const
)
const state = reactive({
    visible: false,
    id: '',
    name: '',
    detail: null as HistoryItem | null,
    method: 'cover' as (typeof savaMethodOptions.value)[number]['value'],
    awaitEv: new PromiseAwait()
})
const formRules = computed(() => ({
    name: [
        {
            required: true,
            message: `${t('pleaseEnterAName', true)}`,
            trigger: ['submit']
        }
    ]
}))
const title = computed(() => (state.id ? t('editSave', true) : t('save', true)))

const { validate, validateInfos, clearValidate } = useForm(state, formRules)
// 检测表单
async function checkForm() {
    try {
        await validate()
        return true
    } catch (_error: any) {
        message.error(t('pleaseCompleteTheFormInformationFirst', true))
    }
    return false
}
// 重置数据
function reset() {
    state.name = ''
    state.method = 'cover'
    state.id = ''
    state.detail = null
    state.awaitEv.clear()
    nextTick(() => {
        clearValidate()
    })
}
// 打开弹窗
function open(item: HistoryItem, id: string) {
    state.visible = true
    reset()
    state.id = id || ''
    state.name = item.name || ''
    state.method = state.id ? 'cover' : 'add'
    state.detail = item
    return new Promise<any>((resolve, reject) => {
        state.awaitEv.on(awaitKey, resolve, reject)
    })
}
// 确认
async function onOk() {
    const valid = await checkForm()
    if (!valid) return
    let res: any = null
    const dataObj = formToRemoteData(state.detail, state.name)
    if (state.method === 'cover') {
        const { data } = await apiInstance.bp.updateDeviceQueryConfig(Number(state.id), dataObj)
        res = data
    } else {
        const { data } = await apiInstance.bp.createDeviceQueryConfig(dataObj)
        res = data
    }
    message.success(t('saveSuccess', true))
    const id = state.method === 'cover' ? state.id : res?.id
    state.awaitEv.resolve(awaitKey, { name: state.name, id })
    state.visible = false
    reset()
}
// 取消
function onCancel() {
    state.awaitEv.reject(awaitKey)
    state.visible = false
    reset()
}

defineExpose({ open })
</script>

<style lang="scss">
.device-modal-save {
    .ant-modal-header {
        margin: 0;
        .ant-modal-title {
            background: #fff;
            height: 60px;
            background: #fafbfe;
            padding: 20px 30px;
            display: flex;
            align-items: center;
            font-weight: 500;
            font-size: 14px;
            color: #1b1d1f;
            line-height: 20px;
            &::before {
                content: '';
                width: 2px;
                height: 14px;
                background: #4166ff;
                margin-right: 6px;
            }
        }
    }
    .ant-modal-body {
        padding: 10px 20px;
        min-height: 182px;
        box-sizing: border-box;
        display: flex;
        justify-content: center;
        align-items: center;
        .modal-body {
            padding: 0 10px;
            max-height: 300px;
            overflow-x: hidden;
            overflow-y: auto;
            .ant-form-item {
                .ant-form-item-label {
                    width: 100px;
                }
            }
        }
    }
    .ant-modal-footer {
        margin: 0;
        height: 70px;
        background: #fafbfe;
    }
}
</style>
