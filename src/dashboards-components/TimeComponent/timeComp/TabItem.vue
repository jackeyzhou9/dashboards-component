<template>
    <div
        class="tab-item-box"
        :class="{ 'is-selected': isSelected }"
        :style="itemStyle"
        ref="tabItemRef"
    >
        <a-tooltip :title="item.label" v-if="showEllipsis">
            <div class="tab-item-text">{{ item.label }}</div>
        </a-tooltip>
        <div class="tab-item-text" :title="item.label" v-else>{{ item.label }}</div>
        <div
            class="tab-item-text fixed left-[-9999px] top-[-9999px] opacity-0"
            ref="tabItemTextRef"
        >
            {{ item.label }}
        </div>
    </div>
</template>

<script setup lang="ts">
import { useResizeObserver } from '@vueuse/core'
import { TimeComponentOptionsType } from '../helpers/types'
import { CSSProperties, PropType } from 'vue'

const props = defineProps({
    item: {
        type: Object as PropType<any>
    },
    selected: {
        type: String
    },
    config: {
        type: Object as PropType<TimeComponentOptionsType>
    }
})
const showEllipsis = ref(false)
const tabItemRef = ref()
const tabItemTextRef = ref()

const isSelected = computed(() => {
    return props.selected === props.item.value
})
const itemStyle = computed(() => {
    if (!props.config) return {}
    const style: CSSProperties = {}
    style['--text-size'] = `${props.config?.textSize || 12}px`
    style['--text-color'] = props.config?.textColor || '#1B1D1F'
    style['--text-bold'] = props.config?.textBold ? 'bold' : 'normal'
    style['--text-selected-color'] = props.config?.textSelectedColor || '#4166FF'
    style['--text-selected-bold'] = props.config?.textSelectedBold ? 'bold' : 'normal'
    style['--bg-selected-color'] = props.config?.bgSelectedColor || '#4166ff'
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
    width: 100%;
    height: 100%;
    color: inherit;
    padding: 7px 0;
    user-select: none;
    overflow: hidden;
    text-align: center;
    .tab-item-text {
        font-weight: var(--text-bold, normal);
        font-size: var(--text-size, 12px);
        color: var(--text-color, #1b1d1f);
        line-height: 1.5;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    &.is-selected {
        .tab-item-text {
            color: var(--text-selected-color, #4166ff);
            font-weight: var(--text-selected-bold, bold);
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
            .tab-item-text {
                font-size: 12px;
            }
        }
    }
}
</style>
