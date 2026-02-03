<template>
    <div class="tab-component-edit">
        <splitpanes horizontal>
            <pane :min-size="PANEL_MIN_SCALE" :size="PANEL_SCALE" class="pb-[20px]">
                <div class="tab-component--body" ref="bodyRef">
                    <div class="w-full h-full flex-c">
                        <div :style="bodyStyle" class="body--tab-box" :class="bodyClass">
                            <TabComp
                                v-model="state.defaultSelectedTab"
                                :wrapWidth="state.wrapWidth"
                                :wrapHeight="state.wrapHeight"
                                :config="config"
                            />
                        </div>
                    </div>
                </div>
            </pane>
            <pane :min-size="PANEL_MIN_SCALE" :size="100 - PANEL_SCALE">
                <div class="tab-component--footer">
                    <div class="footer-header">
                        <i class="iconfont icon-tab"></i>
                        <div class="footer-header--text">{{ t('tabConfig') }}</div>
                    </div>
                    <div class="footer-body">
                        <TabForm
                            :panelId="panelId"
                            :config="config"
                            v-model:currentTab="state.defaultSelectedTab"
                            ref="tabFormRef"
                            @change="handleChange"
                        />
                    </div>
                </div>
            </pane>
        </splitpanes>
    </div>
</template>

<script setup lang="ts">
import { useI18n } from '@/toolkit/translate'
import { TabComponentOptionsType, TabDirection } from './helpers/types'
import { Splitpanes, Pane } from 'splitpanes'
import 'splitpanes/dist/splitpanes.css'
import { PropType } from 'vue'
import TabForm from './tabForm/index.vue'
// import { useDashboardsStore } from '@/stores/dashboardsStore'
import { useResizeObserver } from '@vueuse/core'
import TabComp from '@/dashboards-components/TabComponent/TabComp.vue'

const PANEL_MIN_SCALE = 40 // 默认最小比例
const PANEL_SCALE = 50

const { t } = useI18n()
// const dashboardsStore = useDashboardsStore()
const bodyRef = ref<HTMLDivElement>()
const tabFormRef = ref<InstanceType<typeof TabForm>>()
const state = reactive({
    defaultSelectedTab: '',
    wrapWidth: 0,
    wrapHeight: 0
})

const emit = defineEmits<{
    (e: 'change', value: TabComponentOptionsType): void
}>()
const props = defineProps({
    config: {
        type: Object as PropType<TabComponentOptionsType>,
        default: null
    },
    panelId: {
        type: String,
        default: ''
    }
})

useResizeObserver(bodyRef, () => {
    state.wrapWidth = Math.ceil(bodyRef.value?.offsetWidth || 0)
    state.wrapHeight = Math.ceil(bodyRef.value?.offsetHeight || 0)
})

const bodyStyle = computed(() => {
    const wrapWidth = state.wrapWidth - 40
    const wrapHeight = state.wrapHeight - 40
    // const scaleW = wrapWidth / dashboardsStore.currentPanelStyle.width
    // const scaleH = wrapHeight / dashboardsStore.currentPanelStyle.height
    // const scale = Math.min(scaleW, scaleH)
    return {
        width: `${Math.floor(wrapWidth)}px`,
        height: `${Math.floor(wrapHeight)}px`
        // width: `${dashboardsStore.currentPanelStyle.width}px`,
        // height: `${dashboardsStore.currentPanelStyle.height}px`
        // transformOrigin: 'center center',
        // transform: `scale(${scale})`,
        // '--box-scale': scale
    }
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

watch(
    () => props.config,
    () => {
        if (
            !state.defaultSelectedTab ||
            !props.config?.tabList.find(v => v.id === state.defaultSelectedTab)
        ) {
            state.defaultSelectedTab = props.config?.tabList?.[0]?.id || ''
        }
    },
    { deep: true, immediate: true }
)

// 处理配置变化
function handleChange(value: TabComponentOptionsType) {
    emit('change', value)
}
// 触发保存
function validate() {
    return tabFormRef.value?.validate()
}

defineExpose({ validate })
</script>

<style scoped lang="scss">
.tab-component-edit {
    width: 100%;
    height: 100%;
    :deep(.splitpanes) {
        position: relative;
        height: 100%;
        box-sizing: border-box;
        .splitpanes__pane {
            position: relative;
            background-color: #fff;
            box-sizing: border-box;
        }
    }
    .tab-component--body {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 100%;
        .body--tab-box {
            overflow: hidden;
            box-shadow: 0 0 0 calc(1px / var(--box-scale, 1)) #e2e4f0;
            background-color: #fff;
            border-radius: 6px;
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
    }
    .tab-component--footer {
        height: 100%;
        display: flex;
        flex-direction: column;
        .footer-header {
            height: 38px;
            background: #f6f6f6;
            padding: 0 30px;
            display: flex;
            align-items: center;
            gap: 10px;
            color: #1b1d1f;
            &--text {
                flex: 1;
                font-weight: 400;
                font-size: 14px;
                color: #1b1d1f;
                line-height: 20px;
            }
        }
        .footer-body {
            padding: 20px 30px;
            overflow-y: auto;
            flex: 1;
            height: 0;
        }
    }
}
</style>
