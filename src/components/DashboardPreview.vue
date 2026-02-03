<!--
  DashboardPreview - 仪表盘预览组件
  用于展示仪表盘，支持全屏、导出等功能
-->
<template>
    <div class="dashboard-preview" :class="{ 'is-fullscreen': isFullScreen }">
        <!-- 工具栏 -->
        <div v-if="showToolbar" class="preview-toolbar">
            <div class="toolbar-left">
                <slot name="toolbar-left">
                    <a-select
                        v-if="dashboardList.length"
                        v-model:value="currentId"
                        :options="dashboardOptions"
                        :filterOption="filterOption"
                        showSearch
                        style="min-width: 300px"
                        @change="onDashboardChange"
                    >
                        <template #option="option">
                            <div class="select-option">
                                <span class="option-label">{{ option.label }}</span>
                                <span class="option-path">{{ option.path }}</span>
                            </div>
                        </template>
                    </a-select>
                </slot>
            </div>
            <div class="toolbar-right">
                <slot name="toolbar-right">
                    <a-button type="primary" @click="onFullScreen">
                        <FullscreenOutlined v-if="!isFullScreen" />
                        <FullscreenExitOutlined v-else />
                    </a-button>
                    <a-button type="primary" @click="onExport" :disabled="!hasContent">
                        {{ exportText }}
                    </a-button>
                </slot>
            </div>
        </div>

        <!-- 仪表盘内容 -->
        <div ref="contentRef" class="preview-content">
            <Dashboard 
                v-if="currentId"
                :currentDashboardId="currentId" 
                :responsive="responsive"
            />
            <a-empty v-else :description="emptyText" />
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { FullscreenOutlined, FullscreenExitOutlined } from '@ant-design/icons-vue'
import Dashboard from './Dashboard.vue'
import { useDashboardStore, useDashboardI18n } from '../composables/useDashboardStore'
import { useExport } from '../composables/useExport'

interface DashboardItem {
    id: string | number
    name: string
    path?: string
}

const props = withDefaults(defineProps<{
    /** 仪表盘ID */
    dashboardId?: string | number
    /** 仪表盘列表 */
    dashboardList?: DashboardItem[]
    /** 是否显示工具栏 */
    showToolbar?: boolean
    /** 是否响应式 */
    responsive?: boolean
    /** 导出按钮文本 */
    exportText?: string
    /** 空内容提示文本 */
    emptyText?: string
}>(), {
    dashboardId: '',
    dashboardList: () => [],
    showToolbar: true,
    responsive: true,
    exportText: '导出',
    emptyText: '请选择仪表盘'
})

const emit = defineEmits<{
    (e: 'change', id: string | number): void
    (e: 'fullscreen', isFullScreen: boolean): void
    (e: 'export'): void
}>()

const { t } = useDashboardI18n()
const dashboardStore = useDashboardStore()
const { exportPDFWithModal } = useExport()

const contentRef = ref<HTMLElement | null>(null)
const currentId = ref<string | number>(props.dashboardId)
const isFullScreen = ref(false)

// 格式化仪表盘选项
const dashboardOptions = computed(() => 
    props.dashboardList.map(item => ({
        label: item.name,
        value: item.id,
        path: item.path || ''
    }))
)

// 是否有内容
const hasContent = computed(() => 
    (dashboardStore.panelConfigList?.length || 0) > 0
)

// 过滤选项
const filterOption = (input: string, option: any) => {
    return option.label?.toLowerCase().includes(input.toLowerCase())
}

// 仪表盘切换
const onDashboardChange = async () => {
    emit('change', currentId.value)
    await dashboardStore.refreshDashboardsData(currentId.value)
    dashboardStore.pollieRefresh()
}

// 全屏切换
const onFullScreen = () => {
    if (!isFullScreen.value) {
        contentRef.value?.requestFullscreen?.()
    } else {
        document.exitFullscreen?.()
    }
}

// 导出
const onExport = () => {
    emit('export')
    const el = document.querySelector<HTMLElement>(
        '.vgl-layout .vgl-layout--scroll .vgl-layout--content .vgl-layout--content__box'
    )
    if (el) {
        exportPDFWithModal(el, dashboardStore.baseInfo?.name || 'dashboard')
    }
}

// 监听全屏状态
const onFullScreenChange = () => {
    isFullScreen.value = !!document.fullscreenElement
    emit('fullscreen', isFullScreen.value)
}

// 键盘快捷键
const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'F11' || e.code === 'F11') {
        e.preventDefault()
        onFullScreen()
    }
}

// 监听 props 变化
watch(() => props.dashboardId, (newId) => {
    if (newId && newId !== currentId.value) {
        currentId.value = newId
        onDashboardChange()
    }
})

onMounted(() => {
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('fullscreenchange', onFullScreenChange)
    
    if (props.dashboardId) {
        currentId.value = props.dashboardId
        onDashboardChange()
    }
})

onUnmounted(() => {
    window.removeEventListener('keydown', onKeyDown)
    document.removeEventListener('fullscreenchange', onFullScreenChange)
    dashboardStore.cancelPollieRefresh()
})

// 暴露方法
defineExpose({
    refresh: () => dashboardStore.refreshDashboardsData(currentId.value),
    export: onExport,
    fullscreen: onFullScreen
})
</script>

<style scoped lang="scss">
.dashboard-preview {
    height: 100%;
    display: flex;
    flex-direction: column;
    background: #fff;

    &.is-fullscreen {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 10000;

        .preview-toolbar {
            display: none;
        }
    }
}

.preview-toolbar {
    flex: none;
    padding: 12px 16px;
    border-bottom: 1px solid #e8e8e8;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.toolbar-left {
    display: flex;
    align-items: center;
    gap: 12px;
}

.toolbar-right {
    display: flex;
    align-items: center;
    gap: 8px;
}

.preview-content {
    flex: 1;
    height: 0;
    overflow: hidden;
}

.select-option {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .option-label {
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .option-path {
        flex: none;
        margin-left: 12px;
        color: #999;
        font-size: 12px;
    }
}

:deep(.ant-empty) {
    margin-top: 100px;
}
</style>

