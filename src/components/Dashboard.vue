<!--Dashboard 核心渲染组件-->
<template>
    <div
        class="fq-dashboard-content"
        :class="{
            'is-empty': !(layout.length && currentDashboardId)
        }"
        :key="refreshKey"
    >
        <GridLayout
            v-if="layout.length && currentDashboardId"
            ref="gridLayoutRef"
            v-model:layout="layout"
            :width="dashboardStore.sizeInfo?.width"
            :height="dashboardStore.sizeInfo?.height"
            :style="wrapStyle"
            is-bounded
            :is-edit="false"
            :autoSize="!!globalPresetStyle?.disableScrollBars"
        >
            <template v-for="item in dashboardStore.panelConfigList" :key="item.grid?.id">
                <GridItem
                    v-bind="(item.grid as any) || null"
                    :id="item.grid?.id"
                    :isScale="false"
                    :title="item?.baseInfo?.name"
                    :is-edit="false"
                    dragIgnoreFrom=".fq-item-box__content,.fq-item-box__header, a, button"
                >
                    <template #default="{ renderKey, zoom, widthRatio }">
                        <ItemBox
                            :id="item.grid?.id"
                            :item="item"
                            :globalPresetStyle="globalPresetStyle"
                            :presetStyle="(item?.activeStyle as any) || null"
                            :isScale="ignoreScale.includes(item.type as any)"
                            :zoom="zoom"
                            :isAdd="item?.type === 'none'"
                            :is-edit="false"
                            :renderKey="renderKey"
                            :title="item?.baseInfo?.name"
                        >
                            <slot 
                                name="panel" 
                                :item="item" 
                                :zoom="zoom" 
                                :widthRatio="widthRatio"
                                :renderKey="renderKey"
                            >
                                <!-- 默认插槽内容：空白面板 -->
                                <div class="fq-vue-wc" v-if="item.type === 'none'">
                                    <div class="fq-visua">
                                        <div class="fq-box">
                                            <button class="fq-add-btn" disabled>
                                                <AddComponentIcon />
                                                <div class="fq-text-btn">
                                                    {{ t('addABlankComponent') }}
                                                </div>
                                            </button>
                                            <button class="fq-paste-btn" disabled>
                                                <PasteIcon />
                                                <div class="fq-text-btn">{{ t('paste') }}</div>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </slot>
                        </ItemBox>
                    </template>
                </GridItem>
            </template>
        </GridLayout>
        <div v-else class="fq-empty">
            <slot name="empty">
                <div class="fq-empty-content">
                    <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="8" y="12" width="48" height="40" rx="4" stroke="#d9d9d9" stroke-width="2"/>
                        <line x1="8" y1="24" x2="56" y2="24" stroke="#d9d9d9" stroke-width="2"/>
                        <circle cx="14" cy="18" r="2" fill="#d9d9d9"/>
                        <circle cx="20" cy="18" r="2" fill="#d9d9d9"/>
                        <circle cx="26" cy="18" r="2" fill="#d9d9d9"/>
                    </svg>
                    <p>暂无数据</p>
                </div>
            </slot>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, type PropType } from 'vue'
import { GridLayout, GridItem } from '../grid-layout'
import { useDashboardStore, useDashboardI18n } from '../composables/useDashboardStore'
import { useStyleConfig } from '../composables/useStyleConfig'
import { ignoreScale } from '../constants'
import ItemBox from './ItemBox.vue'
import { AddComponentIcon, PasteIcon } from './icons'
import type { LayoutItem } from '../grid-layout/helpers/types'

defineOptions({
    name: 'FqDashboard'
})

const props = defineProps({
    /** 当前仪表盘ID */
    currentDashboardId: {
        type: [String, Number] as PropType<string | number>,
        default: ''
    },
    /** 是否响应式 */
    responsive: {
        type: Boolean,
        default: true
    }
})

const { t } = useDashboardI18n()
const dashboardStore = useDashboardStore()
const gridLayoutRef = ref<any>(null)

const refreshKey = computed(() => `${dashboardStore.globalConfig?.disableScrollBars}`)
const { wrapStyle, globalPresetStyle } = useStyleConfig()

const layout = computed({
    get: () => dashboardStore.panelConfigList?.map(v => v.grid) as LayoutItem[],
    set: val => {
        const panelConfigList = dashboardStore.panelConfigList
        for (let i = 0; i < val.length; i++) {
            const item = val[i]
            if (panelConfigList[i]) {
                panelConfigList[i].grid = {
                    ...panelConfigList[i].grid,
                    ...(item as any)
                }
            }
        }
    }
})

// 暴露 gridLayoutRef 供外部使用
defineExpose({
    gridLayoutRef
})
</script>

<style lang="scss" scoped>
.fq-dashboard-content {
    width: 100%;
    height: 100%;

    &.is-empty {
        background: #fff;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .fq-empty {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;

        &-content {
            text-align: center;
            color: #999;
            
            svg {
                margin-bottom: 16px;
            }
            
            p {
                margin: 0;
                font-size: 14px;
            }
        }
    }

    .fq-vue-wc {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 100%;
        width: 100%;

        button {
            padding: 10px;
        }
    }

    .fq-visua {
        position: absolute;
        width: 100%;
        height: 100%;
        display: flex;
        justify-content: center;
        align-items: center;

        .fq-box {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            padding: 12px 12px;
            gap: 12px;
            width: 100%;
        }

        button {
            background-color: #f6f6f6;
            border: none;
            color: #1b1d1f;
            font-size: 12px;
            border-radius: 0px;
            transition: all 0.5s;
            cursor: not-allowed;
            padding: 0px;
            min-width: 80px;
            max-width: calc(224px * var(--ratio-width, 1));
            height: calc(130px * var(--ratio-width, 1));
            user-select: none;
            opacity: 0.7;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;

            .fq-text-btn {
                margin-top: 6px;
            }
        }
    }
}
</style>
