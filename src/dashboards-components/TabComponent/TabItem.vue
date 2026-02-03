<template>
    <div
        class="tab-item-box"
        :class="{
            'is-top': position === 'top',
            'is-bottom': position === 'bottom',
            'is-left': position === 'left',
            'is-right': position === 'right',
            'is-selected': isSelected,
            'show-icon': showIcon,
            'is-text-align-left': config?.textAlign === 'left',
            'is-text-align-center': config?.textAlign === 'center',
            'is-text-align-right': config?.textAlign === 'right',
            'is-transparent': isTransparent(config?.textColor)
        }"
        :style="itemStyle"
        ref="tabItemRef"
    >
        <div class="tab-item-content">
            <div class="tab-item-icon-box" v-if="showIcon">
                <template v-if="item.showIcon">
                    <img
                        v-if="unselectedIconIsImg && item.unselectedIcon"
                        :src="item.unselectedIcon"
                        alt=""
                        v-show="!isSelected"
                        class="tab-item-icon img"
                    />
                    <i
                        v-else-if="item.unselectedIcon"
                        :class="item.unselectedIcon"
                        v-show="!isSelected"
                        class="tab-item-icon"
                    />
                    <img
                        v-if="selectedIconIsImg && item.selectedIcon"
                        :src="item.selectedIcon"
                        alt=""
                        v-show="isSelected"
                        class="tab-item-icon img"
                    />
                    <i
                        v-else-if="item.selectedIcon"
                        :class="item.selectedIcon"
                        v-show="isSelected"
                        class="tab-item-icon"
                    />
                </template>
            </div>
            <a-tooltip :title="item.title" v-if="showEllipsis">
                <div class="tab-item-title">{{ item.title }}</div>
            </a-tooltip>
            <div class="tab-item-title" :title="item.title" v-else>{{ item.title }}</div>
            <div
                class="tab-item-title fixed left-[-9999px] top-[-9999px] !opacity-0"
                ref="tabItemTextRef"
            >
                {{ item.title }}
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { TabComponentOptionsType, TabItemType, TabStyleEnum } from './helpers/types'
import { CSSProperties, PropType } from 'vue'
import { useResizeObserver } from '@vueuse/core'
import { isTransparent } from '@/adapters/package-shared'

const props = defineProps({
    item: {
        type: Object as PropType<TabItemType>
    },
    selected: {
        type: String
    },
    position: {
        type: String as PropType<'left' | 'right' | 'top' | 'bottom'>,
        default: 'left'
    },
    config: {
        type: Object as PropType<TabComponentOptionsType>
    },
    iconPlaceholder: {
        type: Boolean,
        default: false
    }
})

const showEllipsis = ref(false)
const tabItemRef = ref()
const tabItemTextRef = ref()

const showIcon = computed(() => {
    return (
        props.iconPlaceholder ||
        (props.item.showIcon && (props.item.selectedIcon || props.item.unselectedIcon))
    )
})
const isSelected = computed(() => {
    return props.selected === props.item.id
})
const unselectedIconIsImg = computed(() => {
    return /(http|https):\/\/.+/.test(props.item.unselectedIcon)
})
const selectedIconIsImg = computed(() => {
    return /(http|https):\/\/.+/.test(props.item.selectedIcon)
})
const itemStyle = computed(() => {
    if (!props.config) return {}
    const style: CSSProperties = {}
    style['--icon-size'] = `${props.config.iconSize || 12}px`
    style['--text-size'] = `${props.config.textSize || 12}px`
    style['--text-color'] = props.config.textColor || '#1B1D1F'
    style['--text-bold'] = props.config.textBold ? 'bold' : 'normal'
    style['--text-selected-color'] = props.config.textSelectedColor || '#4166FF'
    style['--text-selected-bold'] = props.config.textSelectedBold ? 'bold' : 'normal'
    if (props.config.tabStyle === TabStyleEnum.Segmented) {
        style['--bg-selected-color'] =
            props.config?.segmentedTabConfig?.bgSelectedColor || '#4166ff'
    } else if (props.config.tabStyle === TabStyleEnum.Group) {
        style['--bg-selected-color'] = props.config?.groupTabConfig?.bgSelectedColor || '#fff'
    }
    return style
})

function onResize() {
    const rect = tabItemRef.value.getBoundingClientRect()
    const textRect = tabItemTextRef.value.getBoundingClientRect()
    showEllipsis.value = rect.width < textRect.width
}

useResizeObserver(tabItemRef, onResize)
</script>

<style scoped lang="scss">
.tab-item-box {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    width: 100%;
    color: inherit;
    padding: 7px 0;
    user-select: none;
    .tab-item-content {
        max-width: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    .tab-item-icon-box {
        width: var(--icon-size, 16px);
        height: var(--icon-size, 16px);
        flex: none;
        margin-right: 4px;
        overflow: hidden;
        .tab-item-icon {
            display: block;
            &.iconfont {
                font-size: var(--icon-size, 16px);
                line-height: 1;
                color: inherit;
            }
            &.img {
                width: 100%;
                height: 100%;
            }
        }
    }
    .tab-item-title {
        max-width: var(--text-width, 100%);
        flex: auto;
        font-weight: var(--text-bold, normal);
        font-size: var(--text-size, 12px);
        color: var(--text-color, #1b1d1f);
        line-height: 1.5;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    // &.show-icon {
    //     .tab-item-title {
    //         max-width: calc(100% - var(--icon-size, 16px) - 4px);
    //     }
    // }
    &.is-top {
        .tab-item-content {
            flex-direction: column;
            justify-content: flex-start;
            align-items: flex-start;
        }
        .tab-item-icon-box {
            margin: 0 auto 4px;
        }
    }
    &.is-bottom {
        .tab-item-content {
            flex-direction: column-reverse;
            justify-content: flex-start;
            align-items: flex-start;
        }
        .tab-item-icon-box {
            margin: 4px auto 0;
        }
    }
    &.is-left {
        .tab-item-content {
            flex-direction: row;
        }
        .tab-item-icon-box {
            margin: 0 4px 0 0;
        }
    }
    &.is-right {
        .tab-item-content {
            flex-direction: row-reverse;
            justify-content: flex-end;
        }
        .tab-item-icon-box {
            margin: 0 0 0 4px;
        }
    }
    &.is-text-align-left {
        justify-content: flex-start;
    }
    &.is-text-align-center {
        justify-content: center;
    }
    &.is-text-align-right {
        justify-content: flex-end;
    }
    &.is-selected {
        .tab-item-title {
            color: var(--text-selected-color, #4166ff);
            font-weight: var(--text-selected-bold, bold);
        }
    }
    &.is-transparent {
        .tab-item-title {
            color: transparent !important;
            opacity: 0 !important;
        }
    }
}
</style>

<style lang="scss">
.ant-tabs-dropdown {
    .ant-tabs-dropdown-menu-title-content {
        .tab-item-box {
            &.is-selected {
                background-color: var(--bg-selected-color, transparent);
            }
            .tab-item-title {
                font-size: 12px;
            }
            .tab-item-icon-box {
                flex: none;
                margin-right: 4px;
                width: 16px;
                height: 16px;
                .tab-item-icon {
                    display: block;
                    &.iconfont {
                        font-size: 16px;
                    }
                }
            }
        }
    }
}
</style>
