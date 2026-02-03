<template>
    <div class="tab-comp" :class="tabClass" :style="tabStyle" ref="tabCompRef">
        <a-tabs
            :activeKey="activeKey"
            :key="tabKey"
            :tab-position="mode"
            @tabClick="onBeforeChange"
        >
            <a-tab-pane v-for="v in tabList" :key="v.id" :disabled="preview">
                <template #tab>
                    <TabItem
                        :item="v"
                        :selected="activeKey"
                        :position="iconPosition"
                        :config="config"
                        :iconPlaceholder="showIconPlaceholder"
                    />
                </template>
            </a-tab-pane>
        </a-tabs>
    </div>
</template>

<script setup lang="ts">
import { CSSProperties, PropType } from 'vue'
import { TabComponentOptionsType, TabDirection, TabStyleEnum } from './helpers/types'
import TabItem from './TabItem.vue'
import { useResizeObserver } from '@vueuse/core'
import { useUploadStore } from './helpers/useUploadStore'
import { message } from 'ant-design-vue'
import { useI18n } from '@/toolkit/translate'

const { uploadLoading } = useUploadStore()
const { t } = useI18n()

const emit = defineEmits<{
    (e: 'update:modelValue', value: string): void
    (e: 'change', value: string): void
}>()
const props = defineProps({
    preview: {
        type: Boolean,
        default: false
    },
    modelValue: {
        type: String
    },
    config: {
        type: Object as PropType<TabComponentOptionsType>,
        default: null
    },
    wrapWidth: {
        type: Number,
        default: 0
    },
    wrapHeight: {
        type: Number,
        default: 0
    },
    zoom: {
        type: Number,
        default: 1
    }
})

const tabWidth = ref(0)
const tabHeight = ref(0)
const tabCompRef = ref()
const tabKey = ref(Date.now())
const activeKey = computed({
    get() {
        return props.modelValue
    },
    set(value) {
        emit('update:modelValue', value)
        emit('change', value)
    }
})
const tabList = computed(() => props.config?.tabList || [])
const type = computed(() => props.config?.tabStyle || TabStyleEnum.Line)
const mode = computed(() => {
    if (props.config?.direction === TabDirection.Horizontal) {
        return props.config?.verticalAlign === 'bottom' ? 'bottom' : 'top'
    }
    return props.config?.horizontalAlign === 'right' ? 'right' : 'left'
})
const showIconPlaceholder = computed(() => {
    return props.config?.tabList?.some(v => v.showIcon && (v.selectedIcon || v.unselectedIcon))
})
const iconPosition = computed(() => props.config?.iconPosition || 'left')
const tabClass = computed(() => {
    const customLayout = props.config?.autoLayout === false && !props.preview
    return [
        {
            'tab-style--preview': props.preview,
            'is-full': !customLayout && props.config?.isFull,
            'is-adaptive': !customLayout && props.config?.isAdaptive,
            'is-vertical': props.config?.direction === TabDirection.Vertical,
            'custom-layout': customLayout
        },
        `tab-style--${type.value}`,
        `icon-position--${iconPosition.value}`
    ]
})
const tabStyle = computed(() => {
    const style: CSSProperties = {}
    if (props.config?.tabStyle === TabStyleEnum.Line) {
        style['--line-width'] = `${props.config?.lineTabConfig?.lineWidth || 1}px`
        style['--line-color'] = props.config?.lineTabConfig?.lineColor || '#4166FF'
    } else if (props.config?.tabStyle === TabStyleEnum.Group) {
        const borderRadius = props.config?.groupTabConfig?.fullBorderRadius
            ? 9999
            : props.config?.groupTabConfig?.borderRadius
        style['--group-border-radius'] = `${borderRadius || 0}px`
        style['--group-border-color'] = props.config?.groupTabConfig?.borderColor || '#E2E4F0'
        style['--group-border-width'] = `${props.config?.groupTabConfig?.borderWidth || 1}px`
        style['--group-bg-color'] = props.config?.groupTabConfig?.bgColor || '#fff'
        style['--group-bg-selected-color'] = props.config?.groupTabConfig?.bgSelectedColor || '#fff'
        style['--group-border-selected-color'] =
            props.config?.groupTabConfig?.borderSelectedColor || '#4166FF'
    } else if (props.config?.tabStyle === TabStyleEnum.Segmented) {
        const borderRadius = props.config?.segmentedTabConfig?.fullBorderRadius
            ? 9999
            : props.config?.segmentedTabConfig?.borderRadius
        style['--segmented-border-radius'] = `${borderRadius || 0}px`
        style['--segmented-bg-color'] = props.config?.segmentedTabConfig?.bgColor || '#F6F6F6'
        style['--segmented-bg-selected-color'] =
            props.config?.segmentedTabConfig?.bgSelectedColor || '#4166FF'
    }
    const tabCount = Math.min(props.config?.tabCount, tabList.value.length)
    const operationsWidth = 12 + 10 + 10 // 操作按钮宽度
    let boxWidth = tabWidth.value
    let boxHeight = tabHeight.value

    style['--tab-count'] = tabCount
    style['--tab-width'] = tabWidth.value ? `${tabWidth.value}px` : '100%'
    style['--tab-height'] = tabHeight.value ? `${tabHeight.value}px` : '100%'
    // style['--item-width'] = `${Math.floor(boxWidth)}px`
    // style['--item-height'] = `${Math.floor(boxHeight)}px`
    style['--item-height'] = `${Math.floor(boxHeight / tabCount)}px`
    style['--item-width'] = `${Math.floor(boxWidth / tabCount)}px`
    style['--text-size'] = `${props.config?.textSize || 12}px`
    style['--text-color'] = props.config?.textColor || '#1B1D1F'
    style['--text-bold'] = props.config?.textBold ? 'bold' : 'normal'
    style['--text-width'] =
        `${props.config?.textWidthAuto ? 'auto' : props.config?.textWidth || 100}px`

    // 纵向排列，设置宽度
    if (props.config?.direction === TabDirection.Vertical) {
        style['--tab-width'] = `${props.config?.width || 300}px`
        style['--item-width'] = `${props.config?.width || 300}px`
    }

    if (props.config?.autoLayout === false) {
        style['--item-width'] = `${props.config?.width || 300}px`
        style['--item-height'] = `${props.config?.height || 36}px`

        return style
    }

    // 如果是自适应，直接返回
    if (props.config?.isAdaptive && !props.config?.isFull) return style

    // 如果tabCount大于tabList.value.length，则减去操作按钮宽度
    if (tabList.value.length > props.config?.tabCount) {
        boxWidth = boxWidth - operationsWidth
        if (props.config?.direction === TabDirection.Vertical) {
            boxHeight = boxHeight - operationsWidth
        }
    }
    // 分段器
    if (props.config?.tabStyle === TabStyleEnum.Segmented) {
        boxHeight = tabCount > 1 ? boxHeight - 4 : boxHeight // 减去上下边距
        if (props.config?.direction === TabDirection.Vertical) {
            style['--item-height'] = `${Math.floor(boxHeight / tabCount)}px`
        } else {
            const marginX = 0 // item 之间的间距
            const itemPadding = (marginX * (tabCount - 1)) / tabCount
            style['--item-width'] = `${Math.floor(boxWidth / tabCount - itemPadding)}px`
        }
    } else if (props.config?.tabStyle === TabStyleEnum.Group) {
        const borderWidth = props.config?.groupTabConfig?.borderWidth || 1 // 边框宽度
        const itemPadding = (borderWidth * (tabCount - 1)) / tabCount // item 之间的间距
        if (props.config?.direction === TabDirection.Vertical) {
            style['--item-height'] = `${Math.floor(boxHeight / tabCount + itemPadding)}px`
        } else {
            style['--item-width'] = `${Math.floor(boxWidth / tabCount + itemPadding)}px`
        }
    } else if (props.config?.tabStyle === TabStyleEnum.Line) {
        if (props.config?.direction === TabDirection.Vertical) {
            style['--item-height'] = `${Math.floor(boxHeight / tabCount)}px`
        } else {
            const marginX = 20 // item 之间的间距
            const itemPadding = (marginX * (tabCount - 1)) / tabCount
            style['--item-width'] = `${Math.floor(boxWidth / tabCount - itemPadding)}px`
        }
    }
    return style
})
// 监听几个影响布局的参数
const watchData = computed(() => {
    const tabCount = Math.min(props.config?.tabCount, tabList.value.length)
    return `${tabCount}--${props.config?.groupTabConfig?.borderWidth}--${props.config?.lineTabConfig?.lineWidth}--${tabList.value.length}--${+props.config?.isAdaptive}--${+props.config?.isFull}--${props.config?.tabStyle}--${props.config?.direction}--${props.config?.verticalAlign}--${props.config?.horizontalAlign}--${props.config?.textAlign}--${props.config?.textSize}--${props.config?.iconSize}--${props.config?.iconPosition}--${props.config?.width}--${props.config?.height}--${props.config?.autoLayout}--${props.config?.textBold}`
})

watch(
    () => [watchData.value, props.wrapWidth, props.wrapHeight],
    () => {
        setTabSize()
        tabKey.value = Date.now()
    },
    { immediate: true }
)
useResizeObserver(tabCompRef, setTabSize)

function setTabSize() {
    nextTick(() => {
        tabCompRef.value.style.minWidth = 'unset'
        nextTick(() => {
            const rect = tabCompRef.value.getBoundingClientRect()
            tabWidth.value = Math.ceil(rect.width * props.zoom)
            tabHeight.value = Math.ceil(rect.height * props.zoom)
            if (
                props.config?.direction === TabDirection.Horizontal &&
                tabWidth.value < props.wrapWidth
            ) {
                tabCompRef.value.style.minWidth = `${tabWidth.value}px`
            } else {
                tabCompRef.value.style.minWidth = 'unset'
            }
        })
    })
}
function onBeforeChange(value: string) {
    if (uploadLoading.value) {
        message.error(t('pleaseWaitUploadComplete', true))
        return
    }
    activeKey.value = value
}
</script>

<style scoped lang="scss">
.tab-comp {
    $tab-width: var(--tab-width, 100%);
    $tab-count: var(--tab-count, 1);
    $tab-operations-width: 20px + 14px;
    $tab-item-height: var(--item-height, 100%);
    $tab-item-width: var(--item-width, 100%);
    $tab-line-width: var(--line-width, 2px);
    $tab-line-color: var(--line-color, #4166ff);
    $tab-group-border: var(--group-border-width, 1px);
    $tab-group-border-color: var(--group-border-color, #e2e4f0);
    $tab-group-border-selected-color: var(--group-border-selected-color, #4166ff);
    $tab-group-bg-color: var(--group-bg-color, #fff);
    $tab-group-bg-selected-color: var(--group-bg-selected-color, #fff);
    $tab-group-border-radius: var(--group-border-radius, 4px);
    $tab-segmented-border-radius: var(--segmented-border-radius, 2px);
    $tab-segmented-bg-color: var(--segmented-bg-color, #f6f6f6);
    $tab-segmented-bg-selected-color: var(--segmented-bg-selected-color, #4166ff);
    max-width: 100%;
    :deep(.ant-tabs) {
        max-width: 100%;
        .ant-tabs-nav {
            margin: 0;
            &:before {
                display: none;
            }
            .ant-tabs-nav-wrap {
                &:before,
                &:after {
                    display: none;
                }
            }
            .ant-tabs-nav-list {
                // max-width: 100%;
                overflow: hidden;
            }
            .ant-tabs-tab {
                padding: 0;
                font-weight: 400;
                font-size: 12px;
                line-height: 1.5;
                overflow: hidden;
                color: #1b1d1f;
                &.ant-tabs-tab-active {
                    color: #4166ff;
                }
                .ant-tabs-tab-btn {
                    width: 100%;
                    color: inherit;
                    font-weight: inherit;
                    font-size: inherit;
                }
                .tab-item-box {
                    width: 100%;
                }
            }
        }
        .ant-tabs-ink-bar {
            display: none;
            transition: all 0.3s ease-in-out;
        }
        .ant-tabs-content-holder {
            display: none !important;
        }
        .ant-tabs-nav-operations {
            flex: none;
            .ant-tabs-nav-more {
                padding: 0 10px;
                font-size: var(--text-size);
                font-weight: var(--text-bold);
                color: var(--text-color);
                line-height: 1;
            }
        }
    }
    &.custom-layout {
        :deep(.ant-tabs) {
            height: 100%;
            .ant-tabs-nav {
                .ant-tabs-tab {
                    flex: none !important;
                    width: $tab-item-width !important;
                    height: $tab-item-height !important;
                }
            }
        }
    }
    &.is-full {
        width: 100%;
        :deep(.ant-tabs) {
            .ant-tabs-nav {
                .ant-tabs-nav-list {
                    min-width: 100%;
                }
                .ant-tabs-tab {
                    width: $tab-item-width;
                }
            }
        }
        &.is-adaptive {
            :deep(.ant-tabs) {
                .ant-tabs-nav {
                    .ant-tabs-nav-list {
                        max-width: 100%;
                    }
                    .ant-tabs-tab {
                        flex: 1 1 auto;
                        width: auto !important;
                    }
                }
                .ant-tabs-nav-operations {
                    display: none;
                }
            }
        }
    }
    &.is-vertical {
        width: $tab-width;
        max-height: 100%;
        :deep(.ant-tabs) {
            width: 100%;
            .ant-tabs-nav {
                width: 100%;
                .ant-tabs-tab {
                    width: 100%;
                    justify-content: flex-start;
                    text-align: left;
                    padding: 0 10px;
                }
            }
            .ant-tabs-nav-operations {
                .ant-tabs-nav-more {
                    padding: 10px 0;
                }
            }
        }
        &.tab-style--line {
            :deep(.ant-tabs) {
                .ant-tabs-ink-bar {
                    width: $tab-line-width;
                    bottom: unset !important;
                }
                .ant-tabs-nav-list {
                    padding: 0;
                }
                .ant-tabs-nav {
                    .ant-tabs-tab {
                        margin: 0;
                        width: $tab-item-width;
                        height: $tab-item-height;
                        .ant-tabs-tab-btn {
                            height: 0;
                            display: flex;
                            align-items: center;
                        }
                        & + .ant-tabs-tab {
                            margin-left: 0;
                            margin-top: 0;
                        }
                    }
                }
                &.ant-tabs-right {
                    .ant-tabs-nav-list {
                        padding: 0 0 0 calc($tab-line-width + 2px);
                    }
                    .ant-tabs-nav {
                        .ant-tabs-tab {
                            width: calc($tab-item-width - ($tab-line-width + 2px));
                        }
                    }
                }
                &.ant-tabs-left {
                    .ant-tabs-nav-list {
                        padding: 0 calc($tab-line-width + 2px) 0 0;
                    }
                    .ant-tabs-nav {
                        .ant-tabs-tab {
                            width: calc($tab-item-width - ($tab-line-width + 2px));
                        }
                    }
                }
            }
        }
        &.tab-style--group {
            :deep(.ant-tabs) {
                .ant-tabs-nav {
                    .ant-tabs-tab {
                        margin: 0;
                        & + .ant-tabs-tab {
                            margin-left: 0;
                            margin-top: calc($tab-group-border * -1);
                        }
                    }
                }
            }
        }
        &.tab-style--segmented {
            :deep(.ant-tabs) {
                .ant-tabs-nav {
                    .ant-tabs-tab {
                        margin: 0;
                        & + .ant-tabs-tab {
                            margin-left: 0;
                        }
                    }
                }
            }
        }
        &.is-full {
            height: 100%;
            :deep(.ant-tabs) {
                height: 100%;
                .ant-tabs-nav {
                    height: 100%;
                    .ant-tabs-nav-list {
                        min-height: 100%;
                    }
                    .ant-tabs-tab {
                        width: $tab-item-width;
                        height: $tab-item-height;
                        .ant-tabs-tab-btn {
                            height: 0;
                            display: flex;
                            align-items: center;
                        }
                    }
                }
            }
            &.is-adaptive {
                :deep(.ant-tabs) {
                    .ant-tabs-nav {
                        .ant-tabs-tab {
                            flex: 1 1 auto;
                            height: auto !important;
                        }
                    }
                    .ant-tabs-nav-operations {
                        display: none;
                    }
                }
            }
        }
        &.is-adaptive {
            // height: var(--tab-height);
            // flex: 1;
            // overflow: hidden;
            // height: 0;
            :deep(.ant-tabs) {
                height: 100%;
                // max-height: 100%;
                // height: var(--tab-height);
                .ant-tabs-nav {
                    // height: 100%;
                    max-height: 100%;
                }
            }
        }
        &.tab-style--group {
            :deep(.ant-tabs) {
                .ant-tabs-nav {
                    .ant-tabs-tab {
                        &:first-child {
                            border-radius: $tab-group-border-radius $tab-group-border-radius 0 0;
                        }
                        &:nth-last-child(2) {
                            border-radius: 0 0 $tab-group-border-radius $tab-group-border-radius;
                        }
                    }
                }
            }
        }
    }
    &.tab-style--preview {
        :deep(.ant-tabs) {
            .ant-tabs-tab {
                cursor: pointer;
            }
        }
    }
    &.tab-style--line {
        :deep(.ant-tabs) {
            .ant-tabs-ink-bar {
                height: $tab-line-width;
                background: $tab-line-color;
                bottom: 4px !important;
                display: block;
            }
            .ant-tabs-nav-list {
                padding: 2px 0 calc($tab-line-width + 2px) 0px;
            }
            .ant-tabs-nav {
                .ant-tabs-tab {
                    & + .ant-tabs-tab {
                        margin-left: 20px;
                    }
                }
            }
        }
    }
    &.tab-style--group {
        overflow: hidden;
        // border-radius: $tab-group-border-radius;
        :deep(.ant-tabs) {
            .ant-tabs-nav {
                .ant-tabs-tab {
                    margin: 0;
                    padding: 1px 10px;
                    border: $tab-group-border solid $tab-group-border-color;
                    background-color: $tab-group-bg-color;
                    overflow: hidden;
                    &.ant-tabs-tab-active {
                        border-color: $tab-group-border-selected-color;
                        background-color: $tab-group-bg-selected-color;
                        z-index: 1;
                    }
                    & + .ant-tabs-tab {
                        margin-left: calc($tab-group-border * -1);
                    }
                    &:first-child {
                        border-radius: $tab-group-border-radius 0 0 $tab-group-border-radius;
                    }
                    &:nth-last-child(2) {
                        border-radius: 0 $tab-group-border-radius $tab-group-border-radius 0;
                    }
                }
            }
        }
    }
    &.tab-style--segmented {
        overflow: hidden;
        // border-radius: $tab-segmented-border-radius;
        :deep(.ant-tabs) {
            .ant-tabs-nav-list {
                background: transparent;
                // border-radius: $tab-segmented-border-radius;
                padding: 2px 0;
            }
            .ant-tabs-nav {
                .ant-tabs-tab {
                    margin: 0;
                    padding: 0 10px;
                    border-radius: $tab-segmented-border-radius;
                    overflow: hidden;
                    background: $tab-segmented-bg-color;
                    &.ant-tabs-tab-active {
                        background: $tab-segmented-bg-selected-color;
                    }
                    // & + .ant-tabs-tab {
                    //     margin-left: 2px;
                    // }
                }
            }
        }
    }
    &.icon-position--top {
        :deep(.ant-tabs) {
            .ant-tabs-nav {
                .ant-tabs-tab {
                    align-items: center;
                }
            }
        }
    }
    &.icon-position--bottom {
        :deep(.ant-tabs) {
            .ant-tabs-tab {
                align-items: center;
            }
        }
    }
}
</style>

<style lang="scss">
.ant-tabs-dropdown {
    .ant-tabs-dropdown-menu {
        .ant-tabs-dropdown-menu-item {
            padding: 0;
            .tab-item-box {
                padding: 5px 10px;
            }
        }
    }
}
</style>
