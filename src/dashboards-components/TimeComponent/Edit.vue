<template>
    <div class="time-component-edit">
        <splitpanes horizontal>
            <pane :min-size="MAP_MIN_SCALE" :size="MAP_SCALE" class="pb-[20px]">
                <div class="time-component--body" ref="bodyRef">
                    <div class="w-full h-full flex-c">
                        <div :style="bodyStyle" class="body--tab-box" :class="bodyClass">
                            <CycleComp
                                v-if="config?.mode === TimeModeEnum.Cycle"
                                v-model="state.selectTime"
                                :wrapWidth="state.wrapWidth"
                                :config="config"
                            />
                            <ListComp
                                v-else
                                v-model="state.selectId"
                                v-model:dateRange="state.dateRange"
                                :config="config"
                                :wrapWidth="state.wrapWidth"
                            />
                        </div>
                    </div>
                </div>
            </pane>
            <pane :size="100 - MAP_SCALE">
                <div class="time-component--footer">
                    <div class="footer-header">
                        <i class="iconfont icon-shijian"></i>
                        <div class="footer-header--text">{{ t('timeComponentConfiguration') }}</div>
                    </div>
                    <div class="footer-body">
                        <ConfigForm
                            :panelId="panelId"
                            :config="config"
                            ref="configFormRef"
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
import { TimeComponentOptionsType, TimeModeEnum } from './helpers/types'
import { Splitpanes, Pane } from 'splitpanes'
import 'splitpanes/dist/splitpanes.css'
import { useResizeObserver } from '@vueuse/core'
import { PropType } from 'vue'
import CycleComp from './timeComp/CycleComp.vue'
import ListComp from './timeComp/ListComp.vue'
import ConfigForm from './configForm/index.vue'

const MAP_MIN_SCALE = 40 // 默认最小地图比例
const MAP_SCALE = 60

const { t } = useI18n()

const emit = defineEmits<{
    (e: 'change', value: TimeComponentOptionsType): void
}>()
const props = defineProps({
    config: {
        type: Object as PropType<TimeComponentOptionsType>,
        default: null
    },
    panelId: {
        type: String,
        default: ''
    }
})

const bodyRef = ref<HTMLDivElement>()
const configFormRef = ref<InstanceType<typeof ConfigForm>>()
const state = reactive({
    year: null as string | null,
    selectTime: null as string | null,
    selectId: null as string | null,
    dateRange: null as string[] | null,
    wrapWidth: 0,
    wrapHeight: 0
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
        ...(props.config?.verticalAlign ? [`time--vertical-${props.config?.verticalAlign}`] : []),
        ...(props.config?.horizontalAlign
            ? [`time--horizontal-${props.config?.horizontalAlign}`]
            : [])
    ]
})

watch(
    () => props.config,
    () => {
        if (props.config?.mode === TimeModeEnum.Cycle) {
            state.selectTime = props.config?.isDefaultSelect
                ? props.config?.defaultDate || null
                : null
        } else if (props.config?.mode === TimeModeEnum.List) {
            // const item = props.config?.listConfig.find(v => state.selectId === v.id)
            // if (item) return
            state.selectId = props.config?.defaultTab || null
        }
    },
    { deep: true, immediate: true }
)

// 处理配置变化
function handleChange(value: TimeComponentOptionsType) {
    emit('change', value)
}
// 触发保存
function validate() {
    return configFormRef.value?.validate()
}

defineExpose({ validate })
</script>

<style scoped lang="scss">
.time-component-edit {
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
    .time-component--body {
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
            &.time--vertical-top {
                align-items: flex-start;
            }
            &.time--vertical-center {
                align-items: center;
            }
            &.time--vertical-bottom {
                align-items: flex-end;
            }
            &.time--horizontal-left {
                justify-content: flex-start;
            }
            &.time--horizontal-center {
                justify-content: center;
            }
            &.time--horizontal-right {
                justify-content: flex-end;
            }
            // &.is-vertical {
            //     flex-direction: column;
            //     &.tab--vertical-top {
            //         justify-content: flex-start;
            //     }
            //     &.tab--vertical-center {
            //         justify-content: center;
            //     }
            //     &.tab--vertical-bottom {
            //         justify-content: flex-end;
            //     }
            //     &.tab--horizontal-left {
            //         align-items: flex-start;
            //     }
            //     &.tab--horizontal-center {
            //         align-items: center;
            //     }
            //     &.tab--horizontal-right {
            //         align-items: flex-end;
            //     }
            // }
        }
    }
    .time-component--footer {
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
