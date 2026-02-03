<template>
    <a-form
        class="tab-component-form"
        :model="configObj"
        ref="formRef"
        :label-col="{ span: 24 }"
        :wrapper-col="{ span: 24 }"
    >
        <a-form-item :label="`${t('relatedPanel', true)}`" name="relatedPanel">
            <div class="flex-cs gap-[12px]">
                <TimeCompPanelTreeSelect
                    :panelId="panelId"
                    v-model="configObj.relatedPanel"
                    :placeholder="t('pleaseSelectTheAssociatedPanel', true)"
                    @change="onPanelChange"
                />
                <a-tooltip placement="right">
                    <template #title>
                        <div class="tooltip-content">
                            <p>"默认" → 面板初始化时生效</p>
                            <p>"关联" → 当用户点击时间组件时关联的面板生效</p>
                        </div>
                    </template>
                    <i class="iconfont icon-wenhao cursor-pointer !text-[12px]" />
                </a-tooltip>
            </div>
        </a-form-item>
    </a-form>
</template>

<script setup lang="ts">
import { useI18n } from '@/toolkit/translate'
import { cloneDeep } from 'lodash'
import { PropType } from 'vue'
import TimeCompPanelTreeSelect from './TimeCompPanelTreeSelect.vue'
import { TimeComponentOptionsType } from '../helpers/types'
import { getDefaultModel } from '../helpers/contents'

const { t } = useI18n()

const emit = defineEmits<{
    (e: 'change', value: TimeComponentOptionsType): void
}>()
const props = defineProps({
    panelId: {
        type: String,
        default: ''
    },
    config: {
        type: Object as PropType<TimeComponentOptionsType>,
        default: null
    }
})

const configObj = ref({ ...getDefaultModel() })
const formRef = ref()

watch(
    () => props.config,
    () => {
        setConfigObj()
    },
    { deep: true, immediate: true }
)

// 面板选择
function onPanelChange() {
    emitConfigChange()
}
// 发布配置变化
function emitConfigChange() {
    nextTick(() => {
        let params: TimeComponentOptionsType | null = null
        if (configObj.value) {
            const options: TimeComponentOptionsType = cloneDeep(props.config)
            const { relatedPanel } = cloneDeep(configObj.value)
            params = { ...options, relatedPanel }
        }
        emit('change', params)
    })
}
// 设置配置对象
function setConfigObj() {
    configObj.value = {
        ...getDefaultModel(),
        ...cloneDeep(props.config)
    }
}
// 触发保存
async function validate() {
    try {
        await formRef.value?.validate()
        return true
    } catch (_) {
        return false
    }
}

defineExpose({ validate })
</script>

<style scoped lang="scss">
.tab-component-form {
    --tab-list-height: 310px;
    height: var(--tab-list-height);
    .wrap-title {
        font-weight: 500;
        font-size: 12px;
        color: #1b1d1f;
        line-height: 18px;
        flex: none;
        padding: 0 14px;
        margin-bottom: 10px;
    }
    .tab-list--wrap {
        flex: 1;
        max-width: 400px;
        min-width: 300px;
        height: 100%;
        background: #f6f6f6;
        border-radius: 6px;
        padding: 16px 0;
        display: flex;
        flex-direction: column;
        .left-form {
            flex: 1;
            overflow: hidden;
            height: 0;
        }
    }
    .tab-config--wrap {
        flex: 1;
        min-width: 400px;
        height: 100%;
        background: #f6f6f6;
        border-radius: 6px;
        display: flex;
        .tab-config--wrap-item {
            height: 100%;
            flex: 1 1 0;
            padding: 16px 0;
            & + .tab-config--wrap-item {
                border-left: 1px solid #e2e4f0;
            }
        }
    }
    :deep(.ant-form-item) {
        margin-bottom: 10px;
        .ant-form-item-label {
            padding-bottom: 6px;
            label {
                height: 18px;
                font-weight: 400;
                font-size: 12px;
                line-height: 18px;
                color: #1b1d1f;
            }
        }
        &.img-item {
            .ant-form-item-row {
                display: block;
            }
        }
    }
    :deep(.el-segmented) {
        --el-segmented-bg-color: transparent;
        border-radius: 6px;
        border: 1px solid #e2e4f0;
        .el-segmented__item {
            border-radius: 6px;
            padding: 4px 14px;
            min-height: 26px;
            font-weight: 400;
            font-size: 12px;
            line-height: 18px;
        }
    }
}
.tooltip-content {
    font-weight: 400;
    font-size: 12px;
    color: #ffffff;
    line-height: 18px;
    p {
        margin: 0;
        padding: 0;
        line-height: 18px;
        & + p {
            margin-top: 4px;
        }
    }
}
</style>
