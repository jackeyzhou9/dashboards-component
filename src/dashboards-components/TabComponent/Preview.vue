<template>
    <div
        class="tab-component-preview"
        :class="{ 'is-dragging': isDragging, 'is-resizing': isResizing }"
    >
        <div class="body--tab-box" :class="bodyClass">
            <TabComp
                v-model="state.selectedTab"
                :config="config"
                :zoom="zoom"
                @change="toggleTab"
            />
        </div>
    </div>
</template>

<script setup lang="ts">
import { TabDirection, TabComponentOptionsType } from './helpers/types'
import TabComp from '@/dashboards-components/TabComponent/TabComp.vue'
import { PropType } from 'vue'
import { useDashboardStore as useDashboardsStore } from '@/composables/useDashboardStore'
import { useEmitter } from '@/grid-layout/helpers/emitter'

const dashboardsStore = useDashboardsStore()
const props = defineProps({
    config: {
        type: Object as PropType<TabComponentOptionsType>,
        default: null
    },
    panelId: {
        type: String,
        default: ''
    },
    isDragging: {
        type: Boolean,
        default: false
    },
    isResizing: {
        type: Boolean,
        default: false
    },
    zoom: {
        type: Number,
        default: 1
    }
})

const [emitCloseMenu] = useEmitter('closeMenu', { subId: props.panelId })

const state = reactive({
    selectedTab: '1'
})

const bodyClass = computed(() => {
    return [
        ...(props.config?.verticalAlign ? [`tab--vertical-${props.config?.verticalAlign}`] : []),
        ...(props.config?.horizontalAlign
            ? [`tab--horizontal-${props.config?.horizontalAlign}`]
            : []),
        { 'is-vertical': props.config?.direction === TabDirection.Vertical }
    ]
})
const isShow = computed(() => {
    const panel = dashboardsStore.panelConfigList.find(v => v?.id === props?.panelId)
    return panel?.grid?.status === 'show'
})

watch(
    () => props.config,
    () => {
        state.selectedTab = props.config?.defaultSelectTab || ''
    },
    { deep: true, immediate: true }
)
watch(
    () => isShow.value,
    v => {
        if (!v) return
        toggleTab(state.selectedTab || '')
    }
)

let oldInfo = {
    tabId: '' as string | number,
    panelId: '' as string | number,
    hidePanel: [] as string[],
    showPanel: [] as string[]
}
function toggleTab(tabId: string | number) {
    emitCloseMenu()
    const panel = dashboardsStore.panelConfigList.find(v => v?.id === props?.panelId)
    if (panel?.grid?.status === 'hide') return
    const tab = panel?.TabComponentOptions?.tabList?.find(v => v?.id === tabId)
    const panelConfigList = dashboardsStore.panelConfigList
    const dirList = dashboardsStore.dirList
    const _hidePanel = tab?.hidePanelList || []
    // const oldHidePanel = oldInfo.hidePanel
    // const _showPanel = tab?.showPanelList || []
    // 过滤掉原本就隐藏的
    // const _hidePanel = (tab?.hidePanelList || []).filter(v => {
    //     const panel = panelConfigList.find(p => p.id === v)
    //     const dir = dirList.find(d => d.id === v)
    //     const isHide = panel?.grid?.hide === true || dir?.hide === true
    //     return !isHide
    // })
    // 过滤掉原本就隐藏的
    const oldHidePanel = oldInfo.hidePanel.filter(v => {
        const panel = panelConfigList.find(p => p.id === v)
        const dir = dirList.find(d => d.id === v)
        const isHide = panel?.grid?.hide === true || dir?.hide === true
        return !isHide
    })
    // 过滤掉原本就显示的
    const _showPanel = (tab?.showPanelList || []).filter(v => {
        const panel = panelConfigList.find(p => p.id === v)
        const dir = dirList.find(d => d.id === v)
        const isHide = panel?.grid?.hide === true || dir?.hide === true
        return isHide
    })
    const showPanel = dashboardsStore.formatPanelList(_showPanel, _hidePanel)
    const hidePanel = dashboardsStore.formatPanelList(_hidePanel, _showPanel)

    dashboardsStore.setPanelStatus(oldInfo.showPanel, [], 'hide')
    dashboardsStore.setPanelStatus(oldHidePanel, [], 'show')
    dashboardsStore.setPanelStatus(showPanel, [], 'show')
    dashboardsStore.setPanelStatus(hidePanel, [], 'hide')
    oldInfo = { tabId, panelId: props?.panelId, hidePanel, showPanel }
}

watch(
    () => props.config?.defaultSelectTab,
    v => {
        if (!v) return
        nextTick(() => {
            toggleTab(v)
        })
    },
    { immediate: true }
)
</script>

<style scoped lang="scss">
.tab-component-preview {
    width: 100%;
    height: 100%;
    .body--tab-box {
        height: 100%;
        overflow: hidden;
        display: flex;
        &.tab--vertical-top {
            align-items: flex-start;
        }
        &.tab--vertical-center {
            align-items: center;
        }
        &.tab--vertical-bottom {
            align-items: flex-end;
        }
        &.tab--horizontal-left {
            justify-content: flex-start;
        }
        &.tab--horizontal-center {
            justify-content: center;
        }
        &.tab--horizontal-right {
            justify-content: flex-end;
        }
        &.is-vertical {
            flex-direction: column;
            &.tab--vertical-top {
                justify-content: flex-start;
            }
            &.tab--vertical-center {
                justify-content: center;
            }
            &.tab--vertical-bottom {
                justify-content: flex-end;
            }
            &.tab--horizontal-left {
                align-items: flex-start;
            }
            &.tab--horizontal-center {
                align-items: center;
            }
            &.tab--horizontal-right {
                align-items: flex-end;
            }
        }
    }
    // 处理拖动或缩放时，ink-bar 到处跑
    &.is-dragging,
    &.is-resizing {
        .body--tab-box {
            :deep(.tab-comp) {
                .ant-tabs {
                    .ant-tabs-ink-bar {
                        transition: none;
                    }
                }
            }
        }
    }
}
</style>
