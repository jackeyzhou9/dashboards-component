<!-- 添加视角组弹窗 -->
<template>
    <a-modal
        :destroyOnClose="true"
        v-model:open="open"
        @ok="handleOk"
        @cancel="handleCancel"
        :closable="false"
        centered
        :bodyStyle="{ display: 'flex', 'justify-content': 'center', padding: '30px 50px 30px 0' }"
    >
        <template #title>
            <Separate
                :title="t('addPerspectiveGroup', true)"
                :notButtomLine="true"
                :rightExtra="rightExtra"
            />
        </template>
        <a-form
            ref="formRef"
            :rules="rules"
            :model="formData"
            :colon="false"
            labelAlign="right"
            :label-col="{ style: { width: '120px' } }"
        >
            <a-form-item :label="t('name')" name="name">
                <a-input class="w-260px" v-model:value="formData.name" placeholder="Please input" />
            </a-form-item>
            <a-form-item :label="t('selectPerspective')" name="perspId">
                <a-select
                    class="w-260px"
                    v-model:value="formData.perspId"
                    :options="perspList"
                    showSearch
                ></a-select>
            </a-form-item>
        </a-form>
    </a-modal>
</template>

<script lang="ts" setup>
interface DialogConfig {
    sourceData: PerspectiveList[]
    okCb?: (data: any) => void
    cancelCb?: () => void
}
import { RightExtraBtn } from '@/toolkit/types'
import { PerspectiveList } from './modelTypes'
import { useI18n } from '@/toolkit/translate'
import { CloseOutlined } from '@ant-design/icons-vue'
import Separate from '@/stubs/Separate.vue'
import type { FormInstance, Rule } from 'ant-design-vue/es/form'

const { t } = useI18n()

const formRef = ref<FormInstance | any>()
// 控制弹窗开关
const open = ref(false)

const rightExtra: RightExtraBtn[] = [
    {
        type: '',
        label: '',
        icon: CloseOutlined,
        action: () => {
            handleCancel()
        },
        style: {
            color: '#1A1C41',
            border: 'none',
            width: '30px',
            height: '30px',
            'background-color': '#F6F6F6',
            'text-align': 'center',
            padding: '5px 9px'
        }
    }
]

/**
 * 弹窗确认回调
 */
const okCallback = ref<(data: any) => void>()
/**
 * 弹窗取消回调
 */
const cancelCallback = ref<() => void>()

/**
 * 视角列表
 */
const perspList = ref<
    {
        label: string
        value: string
    }[]
>([])

/**
 * z
 */
const formData = reactive({
    name: '',
    perspId: ''
})

const rules: Record<string, Rule[]> = {
    name: [{ required: true, message: t('pleaseEnterName', true), trigger: ['change', 'blur'] }],
    perspId: [
        { required: true, message: t('pleaseSelectPerspective', true), trigger: ['change', 'blur'] }
    ]
}

async function handleOk() {
    try {
        await formRef.value.validateFields()
        // 调用回调函数并传递表单数据
        if (okCallback.value) {
            okCallback.value({
                name: formData.name,
                perspId: formData.perspId
            })
            handleCancel()
        }
    } catch (error) {
        console.error(error)
    }
}

async function handleCancel() {
    open.value = false
    await formRef.value.resetFields()
}

function openDialog(config: DialogConfig) {
    open.value = true
    perspList.value = config.sourceData.map(item => {
        return {
            value: item.id,
            label: item.perspectiveData.name
        }
    })
    if (config.okCb) {
        okCallback.value = config.okCb
    }
    if (config.cancelCb) {
        cancelCallback.value = config.cancelCb
    }
}

defineExpose({
    openDialog
})
</script>

<style scoped lang="scss"></style>
