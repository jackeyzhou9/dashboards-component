<template>
    <a-form
        class="tab-component-form"
        :model="configObj"
        ref="formRef"
        :label-col="{ span: 24 }"
        :wrapper-col="{ span: 24 }"
    >
        <div class="flex-cs gap-[14px] h-full">
            <div class="tab-list--wrap">
                <div class="wrap-title">{{ t('tabList', true) }}</div>
                <LeftForm
                    ref="leftFormRef"
                    v-model:currentTab="currentTab"
                    v-model:tabList="configObj.tabList"
                    v-model:defaultSelectTab="configObj.defaultSelectTab"
                />
            </div>
            <div class="tab-config--wrap">
                <template v-if="tabItemObj">
                    <div class="tab-config--wrap-item">
                        <div class="wrap-title">{{ t('basicConfig', true) }}</div>
                        <div class="px-[14px]">
                            <a-form-item
                                :label="`${t('tabName', true)}`"
                                :name="['tabList', tabIndex, 'title']"
                                :rules="[{ validator: nameValidator, trigger: ['blur', 'change'] }]"
                            >
                                <a-input
                                    v-model:value="tabItemObj.title"
                                    :maxlength="70"
                                    allowClear
                                    :placeholder="t('pleaseEnter', true)"
                                    @change="changeTabItem"
                                />
                            </a-form-item>
                            <a-form-item
                                :label="`${t('isShowIcon', true)}`"
                                :name="['tabList', tabIndex, 'showIcon']"
                            >
                                <el-segmented
                                    v-model="tabItemObj.showIcon"
                                    :options="displayOptions"
                                    @change="changeTabItem"
                                />
                            </a-form-item>
                            <div class="flex-cs gap-[12px]" v-if="tabItemObj.showIcon">
                                <a-form-item
                                    :label="`${t('selectedIcon', true)}`"
                                    :name="['tabList', tabIndex, 'selectedIcon']"
                                    class="img-item"
                                >
                                    <IconUpload
                                        v-model="tabItemObj.selectedIcon"
                                        @change="changeTabItem"
                                    />
                                </a-form-item>
                                <a-form-item
                                    :label="`${t('unselectedIcon', true)}`"
                                    :name="['tabList', tabIndex, 'unselectedIcon']"
                                    class="img-item"
                                >
                                    <IconUpload
                                        v-model="tabItemObj.unselectedIcon"
                                        @change="changeTabItem"
                                    />
                                </a-form-item>
                            </div>
                        </div>
                    </div>
                    <div class="tab-config--wrap-item">
                        <div class="wrap-title">{{ t('clickEvent', true) }}</div>
                        <div class="px-[14px]">
                            <a-form-item
                                :label="`${t('displayPanel', true)}`"
                                :name="['tabList', tabIndex, 'showPanelList']"
                            >
                                <PanelTreeSelect
                                    v-model="tabItemObj.showPanelList"
                                    :disabledList="tabItemObj.hidePanelList"
                                    :placeholder="t('pleaseSelectThePanelToDisplay', true)"
                                    @change="changeTabItem"
                                />
                            </a-form-item>
                            <a-form-item
                                :label="`${t('hidePanel', true)}`"
                                :name="['tabList', tabIndex, 'hidePanelList']"
                            >
                                <PanelTreeSelect
                                    v-model="tabItemObj.hidePanelList"
                                    :disabledList="tabItemObj.showPanelList"
                                    :placeholder="t('pleaseSelectThePanelToHide', true)"
                                    @change="changeTabItem"
                                />
                            </a-form-item>
                        </div>
                    </div>
                </template>
            </div>
        </div>
    </a-form>
</template>

<script setup lang="ts">
import { useI18n } from '@/toolkit/translate'
import { cloneDeep } from 'lodash'
import { PropType } from 'vue'
import { createFormContext } from './useFormContext'
import LeftForm from './LeftForm.vue'
import IconUpload from './IconUpload.vue'
import PanelTreeSelect from '@/dashboards-components/BIMPanel/helper/PanelTreeSelect.vue'
import { Rule } from 'ant-design-vue/es/form'
import { message } from 'ant-design-vue'
import { TabComponentOptionsType, TabItemType } from '../helpers/types'
import { getDefaultModel } from '../helpers/contents'

const { t } = useI18n()

const emit = defineEmits<{
    (e: 'change', value: TabComponentOptionsType): void
    (e: 'update:currentTab', value: string): void
}>()
const props = defineProps({
    panelId: {
        type: String,
        default: ''
    },
    config: {
        type: Object as PropType<TabComponentOptionsType>,
        default: null
    },
    currentTab: {
        type: String,
        default: ''
    }
})

const configObj = ref<Partial<TabComponentOptionsType>>({ ...getDefaultModel() })
const formRef = ref()
const leftFormRef = ref()
const tabItemObj = ref<TabItemType>(null)
// const currentTab = ref('')

const currentTab = computed({
    get() {
        return props.currentTab
    },
    set(value) {
        emit('update:currentTab', value)
    }
})
const tabIndex = computed(() => {
    return configObj.value.tabList.findIndex(v => v.id === currentTab.value)
})
const displayOptions = computed(() => {
    return [
        { label: t('hide', true), value: false },
        { label: t('show', true), value: true }
    ]
})

createFormContext({ formState: configObj, emitConfigChange, validate })

watch(
    () => [currentTab.value, configObj.value.tabList],
    () => {
        const item = configObj.value.tabList.find(v => v.id === currentTab.value)
        if (item) {
            tabItemObj.value = cloneDeep(item)
        } else {
            tabItemObj.value = null
        }
        nextTick(() => {
            formRef.value?.clearValidate()
        })
    },
    { immediate: true }
)
watch(
    () => props.config,
    () => {
        setConfigObj()
    },
    { deep: true, immediate: true }
)

// 字段校验
function nameValidator(_rule: Rule, value: string) {
    if (!value) {
        return Promise.reject(new Error(t('pleaseEnterATabName', true)))
    } else if (
        configObj.value?.tabList?.find((v, i) => v.title === value && i !== tabIndex.value)
    ) {
        return Promise.reject(new Error(t('duplicateTabName', true)))
    } else {
        return Promise.resolve()
    }
}
// 修改 tab 配置
function changeTabItem() {
    if (tabItemObj.value) {
        configObj.value.tabList[tabIndex.value] = cloneDeep(tabItemObj.value)
    }
    emitConfigChange()
}
// 发布配置变化
function emitConfigChange() {
    nextTick(() => {
        let params: TabComponentOptionsType | null = null
        if (configObj.value) {
            const options: TabComponentOptionsType = cloneDeep(props.config)
            const { ...formData } = cloneDeep(configObj.value)
            params = { ...options, ...formData }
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
let timer = null
// 触发保存
async function validate() {
    try {
        await formRef.value?.validate()
        const emptyTab = configObj.value?.tabList?.find(v => v.title === '')
        if (emptyTab) {
            message.error(t('pleaseEnterATabName', true))
            currentTab.value = emptyTab.id
            // 延迟 100ms 后重新校验，避免被 watch 的时候清除校验规则
            clearTimeout(timer)
            timer = setTimeout(() => {
                nextTick(() => {
                    formRef.value?.validate()
                })
            }, 100)
            return false
        }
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
</style>
