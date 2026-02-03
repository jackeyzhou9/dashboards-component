<template>
    <div class="time-comp" :class="tabClass" :style="tabStyle" ref="timeCompRef">
        <a-tabs v-model:activeKey="activeKey" :key="tabKey" @change="onTabChange">
            <a-tab-pane v-for="v in tabList" :key="v.value">
                <template #tab>
                    <TabItem :item="v" :selected="activeKey" :config="config" />
                </template>
            </a-tab-pane>
            <template #rightExtra>
                <div class="time-comp-extra" ref="extraRef">
                    <div v-if="currentTab && openPicker" class="flex-1">
                        <a-date-picker
                            v-if="[TimeCycleEnum.Year].includes(currentTab?.cycle)"
                            v-model:value="currentTab.date"
                            picker="year"
                            :locale="locale"
                            :placeholder="t('pleaseSelect', true)"
                            placement="bottomLeft"
                            inputReadOnly
                            valueFormat="YYYY"
                            :popupStyle="popupStyle"
                            popupClassName="time-comp-picker-popup"
                            disabled
                        />
                        <a-date-picker
                            v-else-if="[TimeCycleEnum.Month].includes(currentTab?.cycle)"
                            v-model:value="currentTab.date"
                            picker="month"
                            :locale="locale"
                            :placeholder="t('pleaseSelect', true)"
                            placement="bottomLeft"
                            inputReadOnly
                            valueFormat="YYYY-MM"
                            :popupStyle="popupStyle"
                            popupClassName="time-comp-picker-popup"
                            disabled
                        />
                        <div
                            v-else-if="[TimeCycleEnum.Relative].includes(currentTab?.cycle)"
                            class="relative-time-input"
                        >
                            <div class="flex-none">{{ t('recent', true) }}</div>
                            <div class="flex-1">{{ currentTab.count }}</div>
                            <div class="flex-none">{{ timeUnitMap[currentTab.unit] || '' }}</div>
                            <div class="flex-none time-unit-icon">
                                <i class="iconfont icon-riqi" />
                            </div>
                        </div>
                        <a-range-picker
                            v-else
                            v-model:value="currentDateRange"
                            :locale="locale"
                            show-time
                            placement="bottomLeft"
                            :start-placeholder="t('startPlaceholder', true)"
                            :end-placeholder="t('endPlaceholder', true)"
                            inputReadOnly
                            :disabled="disabledDatePicker"
                            format="YYYY-MM-DD HH:mm"
                            valueFormat="YYYY-MM-DD HH:mm"
                            :popupStyle="popupStyle"
                            popupClassName="time-comp-picker-popup"
                        />
                    </div>
                    <a-button type="text" @click="toggleShowPicker">
                        <i class="iconfont icon-zhankai !text-[12px] transform-scale-[0.7]" />
                    </a-button>
                </div>
            </template>
        </a-tabs>
    </div>
</template>

<script setup lang="ts">
import { CSSProperties, PropType } from 'vue'
import { useI18n } from '@/toolkit/translate'
import { TimeComponentOptionsType, TimeCycleEnum, TimeUnitEnum } from '../helpers/types'
import { useResizeObserver } from '@vueuse/core'
import TabItem from './TabItem.vue'
import zhCN from 'ant-design-vue/es/date-picker/locale/zh_CN'
import zhTW from 'ant-design-vue/es/date-picker/locale/zh_TW'
import enUS from 'ant-design-vue/es/date-picker/locale/en_US'

const localeMap = {
    'zh-cn': zhCN,
    'zh-tw': zhTW,
    en: enUS
}
let lastPickerStatus = undefined

const { t, locale: _locale } = useI18n()

const emit = defineEmits<{
    (e: 'update:modelValue', value: string): void
    (e: 'update:dateRange', value: string[]): void
    (e: 'change', value: string | string[]): void
}>()
const props = defineProps({
    config: {
        type: Object as PropType<TimeComponentOptionsType>,
        default: null
    },
    modelValue: {
        type: String as PropType<string>,
        default: null
    },
    dateRange: {
        type: Array as PropType<string[]>,
        default: null
    },
    wrapWidth: {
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
const timeCompRef = ref()
const extraRef = ref()
const tabKey = ref(Date.now())
const openPicker = ref(false)

const locale = computed(() => localeMap[_locale.value] || enUS)
const activeKey = computed({
    get() {
        return props.modelValue || null
    },
    set(value) {
        emit('update:modelValue', value)
        emit('change', value)
    }
})
const tabList = computed(() => {
    const listConfig = (props.config?.listConfig || []).filter(v => v.title?.trim())
    return listConfig?.map(v => ({ label: v.title, value: v.id })) || []
})
const currentTab = computed(() => {
    return props.config?.listConfig?.find(v => v.id === activeKey.value) || null
})
const currentDateRange = computed({
    get() {
        if (currentTab.value?.cycle === TimeCycleEnum.Custom) {
            return props.dateRange || null
        }
        return currentTab.value?.dateRange || null
    },
    set(value) {
        if (currentTab.value?.cycle === TimeCycleEnum.Custom) {
            emit('update:dateRange', value)
            emit('change', value)
        } else if (currentTab.value) {
            currentTab.value!.dateRange = value
        }
    }
})
const noMore = computed(() => {
    return !props.config?.isAdaptive && tabList.value.length <= props.config?.tabCount
})
const tabClass = computed(() => {
    return [
        { 'is-adaptive': props.config?.isAdaptive },
        { 'is-full': props.config?.isFull },
        { 'no-more': noMore.value }
    ]
})
const tabStyle = computed(() => {
    const style: CSSProperties = {}
    style['--border-radius'] = `${props.config?.borderRadius || 0}px`
    style['--bg-color'] = props.config?.bgColor || '#F6F6F6'
    style['--bg-selected-color'] = props.config?.bgSelectedColor || '#4166FF'

    const tabCount = Math.min(props.config?.tabCount, tabList.value.length)
    const operationsWidth = 20 + 12
    let boxWidth = tabWidth.value
    let boxHeight = tabHeight.value
    style['--tab-count'] = tabCount
    style['--tab-width'] = tabWidth.value ? `${tabWidth.value}px` : '100%'
    style['--tab-height'] = tabHeight.value ? `${tabHeight.value}px` : '100%'
    style['--item-width'] = `${Math.floor(boxWidth / tabCount)}px`
    style['--item-height'] = `${Math.floor(boxHeight / tabCount)}px`
    style['--text-size'] = `${props.config?.textSize || 12}px`
    style['--text-color'] = props.config?.textColor || '#1B1D1F'
    style['--text-bold'] = props.config?.textBold ? 'bold' : 'normal'
    style['--text-selected-color'] = props.config?.textSelectedColor || '#FFFFFF'
    style['--text-selected-bold'] = props.config?.textSelectedBold ? 'bold' : 'normal'
    style['--input-bg-color'] = props.config?.inputBgColor || '#E2E4F0'
    style['--input-text-color'] = props.config?.inputTextColor || '#1B1D1F'
    style['--input-scale'] = (props.config?.textSize || 12) / 12

    // 如果是自适应，直接返回
    if (props.config?.isAdaptive && !props.config?.isFull) return style

    // 如果tabCount大于tabList.value.length，则减去操作按钮宽度
    if (!noMore.value) {
        boxWidth = boxWidth - operationsWidth
        boxHeight = boxHeight - operationsWidth
    }
    console.log(boxWidth)
    if (tabCount > 1) {
        const marginX = 0 // item 之间的间距
        const itemPadding = (marginX * (tabCount - 1)) / tabCount
        style['--item-width'] = `${Math.floor(boxWidth / tabCount - itemPadding)}px`
    } else {
        style['--item-width'] = `${boxWidth}px`
    }
    return style
})
const popupStyle = computed(() => {
    const style: CSSProperties = {}
    style['--bg-color'] = props.config?.inputBgColor || '#F6F6F6'
    style['--bg-selected-color'] = props.config?.bgSelectedColor || '#E2E4F0'
    style['--text-color'] = props.config?.inputTextColor || '#1B1D1F'
    style['--text-selected-color'] = props.config?.textSelectedColor || '#FFFFFF'
    return style
})
const disabledDatePicker = computed(() => {
    return currentTab.value?.cycle !== TimeCycleEnum.Custom
})
const timeUnitMap = computed(() => {
    return {
        [TimeUnitEnum.Year]: t('year', true),
        [TimeUnitEnum.Month]: t('month', true),
        [TimeUnitEnum.Week]: t('week', true),
        [TimeUnitEnum.Day]: t('day', true)
    }
})
// 监听几个影响布局的参数
const watchData = computed(() => {
    const tabCount = Math.min(props.config?.tabCount, tabList.value.length)
    return `${tabCount}--${tabList.value.length}--${+props.config?.isAdaptive}--${+props.config?.isFull}--${props.config?.verticalAlign}--${props.config?.horizontalAlign}--${props.config?.textSize}--${props.config?.textBold}--${openPicker.value}--${props.wrapWidth}`
})

watch(
    () => currentTab.value,
    () => {
        if (!currentDateRange.value?.length) {
            currentDateRange.value = currentTab.value?.dateRange || null
        }
        if (currentTab.value?.cycle === TimeCycleEnum.Custom && !openPicker.value) {
            lastPickerStatus = false
            openPicker.value = true
        }
    },
    { immediate: true }
)

watch(
    () => watchData.value,
    () => {
        setTabSize()
        tabKey.value = Date.now()
    },
    { immediate: true }
)
useResizeObserver(timeCompRef, setTabSize)

// 设置tab的尺寸
function setTabSize() {
    nextTick(() => {
        timeCompRef.value.style.minWidth = 'unset'
        nextTick(() => {
            const rect = timeCompRef.value?.getBoundingClientRect()
            const yearRect = extraRef.value?.getBoundingClientRect()
            const width = rect?.width || 0
            const yearWidth = yearRect?.width || 0
            const height = rect?.height || 0
            // 实际尺寸 减去 年份宽度 减去 左右边距
            tabWidth.value = Math.ceil((width - yearWidth) * props.zoom)
            tabHeight.value = Math.ceil(height * props.zoom)
            if (tabWidth.value < props.wrapWidth) {
                timeCompRef.value.style.minWidth = `${tabWidth.value}px`
            }
        })
    })
}
// 显示日期选择器
function toggleShowPicker() {
    if (!currentTab.value) {
        openPicker.value = false
        return
    }
    openPicker.value = !openPicker.value
}
// 切换tab
function onTabChange(key: string) {
    const tab = props.config?.listConfig?.find(v => v.id === key) || null
    // 如果当前tab是自定义时间，并且日期选择器没有打开，则打开日期选择器
    if (tab?.cycle === TimeCycleEnum.Custom && !openPicker.value) {
        lastPickerStatus = false
        openPicker.value = true
    } else if (lastPickerStatus !== undefined) {
        // 如果是通过点击自定义时间打开的日期选择器，则在切换tab时关闭日期选择器
        openPicker.value = lastPickerStatus
        lastPickerStatus = undefined
    }
}
</script>

<style scoped lang="scss">
.time-comp {
    $tab-width: var(--tab-width, 100%);
    $tab-count: var(--tab-count, 1);
    $tab-operations-width: 20px + 14px;
    $tab-item-height: var(--item-height, 100%);
    $tab-item-width: var(--item-width, 100%);
    $tab-border-radius: var(--border-radius, 4px);
    $tab-bg-color: var(--bg-color, #f6f6f6);
    $tab-bg-selected-color: var(--bg-selected-color, #4166ff);
    max-width: 100%;
    .time-comp-extra {
        position: relative;
        padding-left: 6px;
        min-width: 36px;
        min-height: 20px;
        height: auto;
        .relative-time-input {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 4px;
            border-radius: 0px $tab-border-radius $tab-border-radius 0px;
            background: var(--input-bg-color);
            padding: 9px calc(32px * var(--input-scale)) 9px 10px;
            height: auto;
            box-shadow: 0px 0px 4px 0px rgba(180, 180, 180, 0.5);
            font-size: var(--text-size);
            line-height: 1.5;
            text-align: center;
            color: var(--input-text-color);
            .time-unit-icon {
                font-size: calc(14px * var(--input-scale));
                margin: 0;
                display: flex;
                align-items: center;
                justify-content: center;
                width: calc(22px * var(--input-scale));
                height: calc(22px * var(--input-scale));
                color: var(--input-text-color);
            }
        }
        :deep(.ant-btn-text) {
            width: calc(20px * var(--input-scale));
            height: calc(20px * var(--input-scale));
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0;
            margin: 0;
            border: 0;
            position: absolute;
            right: 10px;
            top: 50%;
            margin-top: calc(-10px * var(--input-scale));
            z-index: 2;
            color: var(--input-text-color);
            .iconfont {
                font-size: calc(16px * var(--input-scale));
            }
        }
        :deep(.ant-picker) {
            border: 0;
            padding-top: 9px;
            padding-bottom: 9px;
            padding-right: calc(28px * var(--input-scale));
            height: auto;
            box-shadow: 0px 0px 4px 0px rgba(180, 180, 180, 0.5);
            border-radius: 0px $tab-border-radius $tab-border-radius 0px;
            background: var(--input-bg-color);
            overflow: hidden;
            .ant-picker-input {
                overflow: hidden;
                input {
                    font-size: var(--text-size);
                    line-height: 1.5;
                    text-align: center;
                    color: var(--input-text-color);
                    &::placeholder {
                        color: var(--el-text-color-placeholder);
                    }
                }
            }
            .ant-picker-suffix {
                font-size: calc(14px * var(--input-scale));
                margin: 0;
                display: flex;
                align-items: center;
                justify-content: center;
                width: calc(22px * var(--input-scale));
                height: calc(22px * var(--input-scale));
                color: var(--input-text-color);
                background: transparent;
            }
            .ant-picker-clear {
                display: flex;
                align-items: center;
                justify-content: center;
                width: calc(22px * var(--input-scale));
                height: calc(22px * var(--input-scale));
                font-size: calc(14px * var(--input-scale));
                background: transparent;
                right: 0;
            }
            &.ant-picker-range {
                .ant-picker-clear {
                    right: calc(28px * var(--input-scale));
                }
            }
            &:hover {
                .ant-picker-suffix {
                    opacity: 0;
                }
                .ant-picker-clear {
                    opacity: 1;
                }
            }
        }
    }
    :deep(.ant-tabs) {
        max-width: 100%;
        padding: 0;
        background: $tab-bg-color;
        border-radius: $tab-border-radius;
        // overflow: hidden;
        .ant-tabs-nav {
            margin: 0;
            height: 100%;
            &:before {
                display: none;
            }
            .ant-tabs-tab {
                margin: 0;
                padding: 0 10px;
                font-weight: 400;
                font-size: 12px;
                line-height: 1.5;
                color: #1b1d1f;
                border-radius: $tab-border-radius;
                overflow: hidden;
                &.ant-tabs-tab-active {
                    color: #4166ff;
                    background: $tab-bg-selected-color;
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
                // & + .ant-tabs-tab {
                //     margin-left: 6px;
                // }
            }
        }
        .ant-tabs-extra-content {
            height: 100%;
        }
        .ant-tabs-nav-wrap {
            padding: 4px 0 4px 0;
            &:before,
            &:after {
                display: none;
            }
        }
        .ant-tabs-nav-list {
            background: transparent;
            border-radius: $tab-border-radius;
            padding: 0;
            // max-width: 100%;
            overflow: hidden;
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
    &.no-more {
        :deep(.ant-tabs) {
            .ant-tabs-nav-operations {
                display: none;
            }
        }
    }
}
</style>

<style lang="scss">
.time-comp-picker-popup {
    .ant-picker-panel-container {
        background: var(--bg-color);
    }
    .ant-picker-cell {
        opacity: 0.25 !important;
    }
    .ant-picker-cell.ant-picker-cell-in-view {
        opacity: 1 !important;
    }
    .ant-picker-range-arrow {
        &::before {
            background: var(--bg-color) !important;
        }
    }
    .ant-picker-header-view,
    .ant-picker-cell,
    .ant-picker-time-panel-cell-inner,
    .ant-picker-content th {
        color: var(--text-color) !important;
    }
    .ant-picker-header {
        color: var(--text-color) !important;
        button {
            color: rgba(var(--text-color), 0.45) !important;
        }
    }
    .ant-picker-cell-range-end,
    .ant-picker-cell-range-start {
        .ant-picker-cell-inner {
            color: var(--text-selected-color) !important;
            background: var(--bg-selected-color) !important;
        }
    }
    .ant-picker-cell-range-end,
    .ant-picker-cell-range-start,
    .ant-picker-cell-in-range {
        &::before {
            background: var(--bg-selected-color) !important;
            opacity: 0.5;
        }
    }
    .ant-picker-cell-range-start.ant-picker-cell-range-end {
        &::before {
            background: transparent !important;
        }
        &.ant-picker-cell-disabled {
            &::before {
                background: rgba(0, 0, 0, 0.04) !important;
            }
        }
    }
    .ant-picker-ok {
        .ant-btn {
            background: var(--bg-selected-color) !important;
            color: var(--text-selected-color) !important;
        }
    }
}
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
