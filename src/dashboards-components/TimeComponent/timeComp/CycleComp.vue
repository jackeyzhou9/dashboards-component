<template>
    <div class="time-comp" :class="tabClass" :style="tabStyle" ref="timeCompRef">
        <a-tabs v-model:activeKey="activeKey" :key="tabKey">
            <template #leftExtra v-if="config?.type !== TimeRelativeEnum.Year">
                <div ref="extraRef" class="h-full flex-cs pr-[6px]">
                    <a-select
                        v-model:value="yearValue"
                        :options="yearList"
                        class="w-[100px]"
                        :dropdownStyle="popupStyle"
                        popupClassName="time-comp-select-popup"
                    />
                </div>
            </template>
            <a-tab-pane v-for="v in tabList" :key="v.value">
                <template #tab>
                    <TabItem :item="v" :selected="activeKey" :config="config" />
                </template>
            </a-tab-pane>
        </a-tabs>
    </div>
</template>

<script setup lang="ts">
import { CSSProperties, PropType } from 'vue'
import { useI18n } from '@/toolkit/translate'
import { TimeComponentOptionsType, TimeRelativeEnum } from '../helpers/types'
import zhCN from 'dayjs/locale/zh-cn'
import zhTW from 'dayjs/locale/zh-tw'
import enUS from 'dayjs/locale/en'
import { useResizeObserver } from '@vueuse/core'
import TabItem from './TabItem.vue'

const localeMap = {
    'zh-cn': zhCN,
    'zh-tw': zhTW,
    en: enUS
}

const { locale: _locale } = useI18n()

const emit = defineEmits<{
    (e: 'update:modelValue', value: string): void
    (e: 'change', value: string): void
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

const locale = computed(() => localeMap[_locale.value] || enUS)
const yearValue = computed({
    get() {
        const arr = props.modelValue?.split('-')
        return `${arr?.[0]}` || null
    },
    set(value) {
        emit('update:modelValue', `${value}-${activeKey.value}`)
    }
})
const activeKey = computed({
    get() {
        if (props.config?.type === TimeRelativeEnum.Year) {
            return `${props.modelValue}` || null
        }
        const arr = props.modelValue?.split('-')
        return arr?.[1] || null
    },
    set(value) {
        if (props.config?.type === TimeRelativeEnum.Year) {
            emit('update:modelValue', `${value}`)
            emit('change', value)
        } else {
            emit('update:modelValue', `${yearValue.value}-${value}`)
            emit('change', `${yearValue.value}-${value}`)
        }
    }
})
const yearList = computed(() => {
    const len = props.config?.count || 1
    const year = new Date().getFullYear()
    return Array.from({ length: len }, (_, i) => ({
        label: `${year - i}`,
        value: `${year - i}`
    }))
})
const tabList = computed(() => {
    if (props.config?.type === TimeRelativeEnum.Year) {
        const list = yearList.value || []
        list.sort((a, b) => Number(a.value) - Number(b.value))
        return list
    }
    if (props.config?.type === TimeRelativeEnum.Quarter) {
        return Array.from({ length: 4 }, (_, i) => ({ label: `Q${i + 1}`, value: `${i + 1}` }))
    }
    const months = locale.value?.months || []
    return months.map((v, i) => ({ label: v, value: addZero(`${i + 1}`) }))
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
    const operationsWidth = (20 + 12) * props.zoom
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

    // 如果是自适应，直接返回
    if (props.config?.isAdaptive && !props.config?.isFull) return style
    // 如果tabCount大于tabList.value.length，则减去操作按钮宽度
    if (!noMore.value) {
        boxWidth = boxWidth - operationsWidth
        boxHeight = boxHeight - operationsWidth
    }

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
    style['--bg-color'] = props.config?.bgColor || '#F6F6F6'
    style['--bg-selected-color'] = props.config?.bgSelectedColor || '#4166FF'
    style['--text-color'] = props.config?.textColor || '#1B1D1F'
    style['--text-selected-color'] = props.config?.textSelectedColor || '#FFFFFF'
    return style
})
// 监听几个影响布局的参数
const watchData = computed(() => {
    const tabCount = Math.min(props.config?.tabCount, tabList.value.length)
    return `${tabCount}--${tabList.value.length}--${+props.config?.isAdaptive}--${+props.config?.isFull}--${props.config?.verticalAlign}--${props.config?.horizontalAlign}--${props.config?.textSize}--${props.config?.textBold}--${activeKey.value}--${props.wrapWidth}`
})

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
            console.log(tabWidth.value, props.wrapWidth)
            if (tabWidth.value < props.wrapWidth) {
                timeCompRef.value.style.minWidth = `${tabWidth.value}px`
            }
        })
    })
}
// 添加 0
function addZero(value: string) {
    if (value.length === 1) {
        return `0${value}`
    }
    return value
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
    :deep(.ant-select) {
        .ant-select-selector {
            background: transparent;
            border: 0 !important;
            box-shadow: none !important;
            outline: none !important;
            color: var(--text-color);
            font-size: var(--text-size);
            font-weight: var(--text-bold);
            .ant-select-selection-item {
                text-align: center;
            }
        }
        .ant-select-arrow {
            color: var(--text-color);
            font-size: var(--text-size);
            width: 20px;
            height: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: transparent;
            & .ant-select-suffix {
                font-family: 'iconfont' !important;
                font-size: 16px;
                font-style: normal;
                -webkit-font-smoothing: antialiased;
                -moz-osx-font-smoothing: grayscale;
                &::before {
                    display: none;
                }
                &::after {
                    content: '\e661';
                }
            }
        }
    }
    :deep(.ant-tabs) {
        max-width: 100%;
        // padding: 4px 10px;
        padding: 0;
        background: $tab-bg-color;
        border-radius: $tab-border-radius;
        overflow: hidden;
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
.time-comp-select-popup {
    background: var(--bg-color);
    .ant-select-item-option {
        color: var(--text-color) !important;
    }
    .ant-select-item-option-selected {
        background-color: var(--bg-selected-color) !important;
        color: var(--text-selected-color) !important;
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
