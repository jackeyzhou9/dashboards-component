<template>
    <div class="left-form">
        <a-form-item label="" name="defaultSelectTab">
            <el-scrollbar class="tab-list--scrollbar" ref="scrollbarRef">
                <a-radio-group
                    v-model:value="defaultSelectTabComputed"
                    class="tab-list"
                    ref="tabListRef"
                    @change="emitConfigChange"
                >
                    <VueDraggable
                        v-model="tabListComputed"
                        :animation="150"
                        handle=".item-handle"
                        ghostClass="item-ghost"
                        :force-fallback="true"
                        :disabled="uploadLoading"
                        @end="emitConfigChange"
                    >
                        <div
                            v-for="(v, i) in tabListComputed"
                            :key="v.id"
                            class="flex-cs tab-item gap-[12px]"
                        >
                            <div class="flex-none">
                                <a-button
                                    @click="removeTab(i)"
                                    type="text"
                                    class="left-btn"
                                    :disabled="tabList.length <= 1"
                                >
                                    <i class="iconfont icon-a-bianzu4"></i>
                                </a-button>
                            </div>
                            <div
                                class="flex-cs flex-1 tab-body"
                                :class="{ 'is-selected': v.id === currentTabComputed }"
                                @click="selectTab(v.id)"
                            >
                                <div class="flex-1 mr-[10px] overflow-hidden">
                                    <TabItem
                                        :item="v"
                                        :position="formState.iconPosition"
                                        :iconPlaceholder="showIconPlaceholder"
                                    />
                                </div>
                                <a-radio :value="v.id" @click.stop />
                                <div class="item-handle">
                                    <DragIcon />
                                </div>
                            </div>
                        </div>
                    </VueDraggable>
                </a-radio-group>
            </el-scrollbar>
        </a-form-item>
        <div class="add-btn flex-cs gap-[12px]" @click="addTab">
            <div class="flex-none">
                <a-button type="text" class="left-btn">
                    <i class="iconfont icon-tianjia1"></i>
                </a-button>
            </div>
            <div class="flex-1 btn-text">{{ t('add', true) }}</div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { useI18n } from '@/toolkit/translate'
import { useFormContext } from './useFormContext'
import DragIcon from '@/components/icon/DragIcon.vue'
import TabItem from '../TabItem.vue'
import { VueDraggable } from 'vue-draggable-plus'
import { TabItemType } from '../helpers/types'
import { PropType } from 'vue'
import { getDefaultTabItem } from '../helpers/contents'
import { useUploadStore } from '../helpers/useUploadStore'
import { message } from 'ant-design-vue'

const { t } = useI18n()
const { uploadLoading } = useUploadStore()

const emit = defineEmits<{
    (e: 'update:currentTab', value: string): void
    (e: 'update:tabList', value: TabItemType[]): void
    (e: 'update:defaultSelectTab', value: string): void
}>()
const props = defineProps({
    currentTab: {
        type: String,
        default: ''
    },
    tabList: {
        type: Array as PropType<TabItemType[]>,
        default: () => []
    },
    defaultSelectTab: {
        type: String,
        default: ''
    }
})

const { formState, emitConfigChange, validate } = useFormContext()
const scrollbarRef = ref<any>(null)
const tabListRef = ref<any>(null)

const tabListComputed = computed({
    get() {
        return props.tabList || []
    },
    set(value) {
        emit('update:tabList', value || [])
    }
})
const defaultSelectTabComputed = computed({
    get() {
        return props.defaultSelectTab
    },
    set(value) {
        emit('update:defaultSelectTab', value)
    }
})
const currentTabComputed = computed({
    get() {
        return props.currentTab
    },
    set(value) {
        emit('update:currentTab', value)
    }
})
const showIconPlaceholder = computed(() => {
    return tabListComputed.value?.some(v => v.showIcon && (v.selectedIcon || v.unselectedIcon))
})

watch(
    () => props.tabList,
    () => {
        initTabList()
    },
    { immediate: true, deep: true }
)

// 选中 tab
function selectTab(id: string) {
    if (uploadLoading.value) {
        message.error(t('pleaseWaitUploadComplete', true))
        return
    }
    currentTabComputed.value = id
}
function initTabList() {
    if (tabListComputed.value.length === 0) {
        tabListComputed.value.push({
            ...getDefaultTabItem(),
            title: `Tab ${tabListComputed.value.length + 1}`
        })
    }
    if (!currentTabComputed.value) {
        currentTabComputed.value = tabListComputed.value[0].id
    }
    if (!defaultSelectTabComputed.value) {
        defaultSelectTabComputed.value = currentTabComputed.value
        emitConfigChange()
    }
}
// 添加 tab
async function addTab() {
    if (uploadLoading.value) {
        message.error(t('pleaseWaitUploadComplete', true))
        return
    }
    if (tabListComputed.value.length) {
        const valid = await validate()
        if (!valid) return
    }
    const item = getDefaultTabItem()
    tabListComputed.value.push({
        ...item,
        title: `Tab ${tabListComputed.value.length + 1}`
    })
    currentTabComputed.value = item.id
    if (!defaultSelectTabComputed.value) {
        defaultSelectTabComputed.value = currentTabComputed.value
    }
    // 滚动到最底部
    nextTick(() => {
        emitConfigChange()
        const wrapEl = tabListRef.value.$el
        if (!wrapEl) return
        scrollbarRef.value?.setScrollTop(wrapEl.offsetHeight)
    })
}
// 删除 tab
async function removeTab(index: number) {
    if (uploadLoading.value) {
        message.error(t('pleaseWaitUploadComplete', true))
        return
    }
    if (tabListComputed.value.length <= 1) return
    tabListComputed.value.splice(index, 1)[0]
    // 选中最近的那个点
    const i = index - 1 < 0 ? 0 : index - 1
    currentTabComputed.value = tabListComputed.value[i].id
    if (
        !formState.value.defaultSelectTab ||
        !tabListComputed.value.find(v => v.id === formState.value.defaultSelectTab)
    ) {
        formState.value.defaultSelectTab = currentTabComputed.value
    }
    emitConfigChange()
}

defineExpose({ addTab })
</script>

<style scoped lang="scss">
.left-form {
    display: flex;
    flex-direction: column;
    :deep(.ant-form-item) {
        margin-bottom: 6px;
    }
    .tab-list--scrollbar {
        padding: 0 14px;
        width: 100%;
        height: unset;
        // height - (底部按钮高 + 底部按钮边距) - 上下边距  - (标题栏高 + 标题边距)
        max-height: calc(var(--tab-list-height) - (30px + 6px) - 16px * 2 - (18px + 10px));
        :deep(.el-scrollbar__wrap) {
            height: unset;
            max-height: calc(var(--tab-list-height) - (30px + 6px) - 16px * 2 - (18px + 10px));
        }
    }
    .left-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 1;
        width: 20px;
        height: 20px;
        padding: 0;
        border: none;
        background: transparent;
        font-size: 18px !important;
        color: #c8cad8;
        &:hover {
            color: #4166ff;
        }
    }
    .add-btn {
        display: flex;
        align-items: center;
        margin: 0;
        height: 30px;
        padding: 0 14px;
        color: #4166ff;
        cursor: pointer;
        user-select: none;
        .btn-text {
            height: 100%;
            background: transparent;
            border-radius: 4px;
            padding: 6px 10px;
            font-weight: 400;
            font-size: 12px;
            color: #4166ff;
            line-height: 18px;
        }
        .left-btn {
            color: #4166ff;
        }
        &:hover {
            opacity: 0.8;
        }
    }
    .tab-list {
        width: 100%;
        .tab-item {
            overflow: hidden;
            font-weight: 400;
            font-size: 12px;
            color: #1b1d1f;
            line-height: 1.5;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            :deep(.ant-radio-wrapper) {
                flex: none;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 0;
                width: 24px;
                height: 28px;
                margin: 0;
                .ant-radio {
                    .ant-radio-inner {
                        width: 12px;
                        height: 12px;
                        background: #e2e4f0;
                        border-color: #e2e4f0;
                        transition: none;
                        &:after {
                            transform: none !important;
                            width: 6px;
                            height: 6px;
                            background: #ffffff;
                            left: 50%;
                            top: 50%;
                            margin-left: -3px;
                            margin-top: -3px;
                            opacity: 1;
                        }
                    }
                    & + span {
                        flex: 1;
                        padding: 0;
                    }
                }
                &.ant-radio-wrapper-checked {
                    .ant-radio {
                        .ant-radio-inner {
                            background: #4166ff;
                            border-color: #4166ff;
                        }
                    }
                }
            }
            & + .tab-item {
                margin-top: 6px;
            }
            .tab-body {
                margin: 0;
                background: #ffffff;
                border-radius: 4px;
                padding: 0 10px;
                position: relative;
                border: 1px solid #ffffff;
                overflow: hidden;
                cursor: pointer;
                &.is-selected {
                    border: 1px solid #4166ff;
                }
            }
            .item-handle {
                width: 20px;
                height: 28px;
                margin-right: -4px;
                flex: none;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: move;
            }
        }
    }
}
</style>
