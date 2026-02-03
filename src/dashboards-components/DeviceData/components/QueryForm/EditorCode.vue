<template>
    <a-form :model="formState" class="code-form">
        <a-form-item name="query" v-bind="validateInfos.query" class="!m-0">
            <CodeEditor
                v-model="formState.query"
                :options="{
                    language: 'sql',
                    contextmenu: false,
                    automaticLayout: true,
                    theme: 'vs-light',
                    minimap: { enabled: false }
                }"
                class="code-box"
            />
        </a-form-item>
    </a-form>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '@/toolkit/translate'
import { Form } from 'ant-design-vue'
import { CodeEditor } from '@common-components/index'

const { t } = useI18n()
const useForm = Form.useForm

const emit = defineEmits(['update:modelValue'])
const props = defineProps({
    modelValue: {
        type: String,
        required: true
    }
})

const formState = reactive({
    query: computed({
        get: () => props.modelValue,
        set: (v: string) => {
            emit('update:modelValue', v)
        }
    })
})
const formRules = computed(() => ({
    query: [
        {
            required: true,
            message: `${t('theQueryStatementCannotBeEmpty', true)}`,
            trigger: ['submit']
        }
    ]
}))

const { validate: validateForm, validateInfos, clearValidate } = useForm(formState, formRules)

// 检测表单
async function validate() {
    let valid = true
    try {
        await validateForm()
    } catch (_error) {
        valid = false
    }
    return valid
}

defineExpose({ validate, clearValidate })
</script>

<style scoped lang="scss">
.code-form {
    :deep(.ant-form-item) {
        .code-box {
            height: 195px;
            background: #ffffff;
            border: 1px solid #e2e4f0;
            padding: 10px 0;
            box-sizing: border-box;
        }
        &.ant-form-item-has-error {
            .code-box {
                border-color: #ff4d4f;
            }
        }
    }
}
</style>
