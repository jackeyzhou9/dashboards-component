<!--
  DashboardEditor - 仪表盘编辑组件
  用于编辑仪表盘，支持拖拽布局、添加/删除/配置面板等功能
-->
<template>
    <div class="dashboard-editor">
        <!-- 工具栏 -->
        <div v-if="showToolbar" class="editor-toolbar">
            <div class="toolbar-left">
                <slot name="toolbar-left">
                    <a-button @click="onBack" v-if="showBackButton">
                        <ArrowLeftOutlined /> {{ backText }}
                    </a-button>
                </slot>
            </div>
            <div class="toolbar-center">
                <slot name="toolbar-center">
                    <a-button @click="onAddPanel">
                        <PlusOutlined /> {{ addPanelText }}
                    </a-button>
                    <a-button @click="onOpenGlobalConfig">
                        <SettingOutlined /> {{ configText }}
                    </a-button>
                </slot>
            </div>
            <div class="toolbar-right">
                <slot name="toolbar-right">
                    <a-button @click="onRefresh">
                        <ReloadOutlined />
                    </a-button>
                    <a-button type="primary" @click="onSave" :loading="saving">
                        {{ saveText }}
                    </a-button>
                    <a-button danger @click="onDelete">
                        <DeleteOutlined /> {{ deleteText }}
                    </a-button>
                </slot>
            </div>
        </div>

        <!-- 编辑区域 -->
        <div class="editor-main" v-if="dashboardId">
            <!-- 左侧图层列表 -->
            <div v-if="showLayerList" class="editor-layer-list">
                <div class="layer-header">
                    <span>{{ layerListTitle }}</span>
                </div>
                <div class="layer-content">
                    <div 
                        v-for="item in panelList" 
                        :key="item.id"
                        class="layer-item"
                        :class="{ 'is-selected': selectedKeys.includes(item.id) }"
                        @click="onSelectPanel(item.id)"
                    >
                        <span class="layer-icon">📊</span>
                        <span class="layer-name">{{ item.baseInfo?.name || `面板 ${item.id}` }}</span>
                    </div>
                </div>
            </div>

            <!-- 中间画布区域 -->
            <div class="editor-canvas">
                <GridLayout
                    ref="gridLayoutRef"
                    v-model:layout="layout"
                    v-model:width="layoutWidth"
                    v-model:height="layoutHeight"
                    v-model:selected-keys="selectedKeys"
                    :style="defaultWrapStyle"
                    :contentWarpStyle="wrapStyle"
                    is-bounded
                    is-edit
                    :autoSize="!!globalPresetStyle?.disableScrollBars"
                >
                    <template v-for="item in panelList" :key="`${item.grid?.id}-${item.type}`">
                        <GridItem
                            v-bind="(item.grid as any) || null"
                            :id="item.grid?.id"
                            :isScale="false"
                            :customStyle="{
                                '--border-radius': `${
                                    item.activeStyle?.borderRadius ?? globalPresetStyle?.borderRadius
                                }px`
                            }"
                            dragIgnoreFrom=".item-box__content,.item-box__header, a, button"
                            :class="{ 'is-edit-config': selectId === item.grid?.id }"
                        >
                            <template #default="{ renderKey, zoom, widthRatio, isDragging, isResizing }">
                                <ItemBox
                                    :id="item.grid?.id"
                                    :item="item"
                                    :globalPresetStyle="globalPresetStyle"
                                    :presetStyle="(item?.activeStyle as any) || null"
                                    :isAdd="item?.type === 'none'"
                                    :zoom="zoom"
                                    :isScale="ignoreScale.includes(item.type)"
                                    isEdit
                                    :title="item?.baseInfo?.name"
                                    :renderKey="renderKey"
                                    @clickMenu="onClickPanelMenu"
                                    @close="onRemovePanel"
                                >
                                    <slot 
                                        name="panel-content" 
                                        :item="item" 
                                        :zoom="zoom" 
                                        :widthRatio="widthRatio"
                                        :isDragging="isDragging"
                                        :isResizing="isResizing"
                                    >
                                        <WcVueChartConfig
                                            :dashboard-id="dashboardId"
                                            :config="item"
                                            :ControllerOptions="item.ControllerOptions"
                                            :active-style="item?.activeStyle || null"
                                            :defaultgridstyle="globalPresetStyle"
                                            :isEditAttribute="true"
                                            :header="authHeader"
                                            :time-config="dashboardStore.timeConfig"
                                            :value-map="dashboardStore.valueMap"
                                            :ratioPlan="widthRatio"
                                            :isDragging="isDragging"
                                            :isResizing="isResizing"
                                            :zoom="zoom"
                                            cacheData
                                        >
                                            <!-- 空白面板 -->
                                            <div class="empty-panel" v-if="item.type === 'none'">
                                                <div class="empty-actions">
                                                    <button class="action-btn add-btn" @click="onAddChartConfig(item)">
                                                        <PlusCircleOutlined />
                                                        <span>{{ addComponentText }}</span>
                                                    </button>
                                                    <button class="action-btn paste-btn" @click="onPastePanel(item)">
                                                        <CopyOutlined />
                                                        <span>{{ pasteText }}</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </WcVueChartConfig>
                                    </slot>
                                </ItemBox>
                            </template>
                        </GridItem>
                    </template>
                </GridLayout>
            </div>

            <!-- 右侧配置面板 -->
            <div v-if="showConfigPanel" class="editor-config-panel">
                <GridStyleSider
                    ref="gridStyleSiderRef"
                    v-model:mode="configMode"
                    v-model:sizeInfo="dashboardStore.sizeInfo"
                    v-model:baseInfo="dashboardStore.baseInfo"
                    v-model:globalConfig="dashboardStore.globalConfig"
                    v-model:panelConfig="panelConfig"
                    v-model:panelBaseInfo="panelBaseInfo"
                    :panelConfigList="panelList"
                    @save="onSave"
                    @cancel="onCancelConfig"
                    @restoreGlobal="onRestoreGlobal"
                    @restorePanel="onRestorePanel"
                />
            </div>
        </div>

        <!-- 空状态 -->
        <div v-else class="editor-empty">
            <a-empty :description="emptyText" />
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { Modal, message } from 'ant-design-vue'
import {
    ArrowLeftOutlined,
    PlusOutlined,
    SettingOutlined,
    ReloadOutlined,
    DeleteOutlined,
    PlusCircleOutlined,
    CopyOutlined
} from '@ant-design/icons-vue'
import { GridLayout, GridItem } from '../grid-layout'
import type { LayoutItem } from '../grid-layout/helpers/types'
import ItemBox from './ItemBox.vue'
import { WcVueChartConfig } from '../wc-vue-chart-config/src'
import { GridStyleSider } from '../wc-vue-grid-style-sider'
import { useDashboardStore, useDashboardI18n } from '../composables/useDashboardStore'
import { useStyleConfig } from '../composables/useStyleConfig'
import { ignoreScale } from '../constants'
import type { ConfigType } from '../types'

const props = withDefaults(defineProps<{
    /** 仪表盘ID */
    dashboardId: string | number
    /** 认证头信息 */
    authHeader?: string
    /** 是否显示工具栏 */
    showToolbar?: boolean
    /** 是否显示返回按钮 */
    showBackButton?: boolean
    /** 是否显示图层列表 */
    showLayerList?: boolean
    /** 是否显示配置面板 */
    showConfigPanel?: boolean
    /** 返回按钮文本 */
    backText?: string
    /** 添加面板按钮文本 */
    addPanelText?: string
    /** 配置按钮文本 */
    configText?: string
    /** 保存按钮文本 */
    saveText?: string
    /** 删除按钮文本 */
    deleteText?: string
    /** 图层列表标题 */
    layerListTitle?: string
    /** 添加组件文本 */
    addComponentText?: string
    /** 粘贴文本 */
    pasteText?: string
    /** 空内容提示文本 */
    emptyText?: string
}>(), {
    authHeader: '',
    showToolbar: true,
    showBackButton: true,
    showLayerList: true,
    showConfigPanel: true,
    backText: '返回',
    addPanelText: '添加面板',
    configText: '全局配置',
    saveText: '保存',
    deleteText: '删除',
    layerListTitle: '图层列表',
    addComponentText: '添加组件',
    pasteText: '粘贴',
    emptyText: '请选择仪表盘进行编辑'
})

const emit = defineEmits<{
    (e: 'back'): void
    (e: 'save'): void
    (e: 'delete'): void
    (e: 'edit', id: string, item: ConfigType): void
    (e: 'config', id: string): void
    (e: 'add-panel'): void
    (e: 'remove-panel', id: string): void
}>()

const { t } = useDashboardI18n()
const dashboardStore = useDashboardStore()
const { wrapStyle, defaultWrapStyle, globalPresetStyle } = useStyleConfig()

const gridLayoutRef = ref<any>(null)
const gridStyleSiderRef = ref<any>(null)
const saving = ref(false)
const selectedKeys = ref<string[]>([])
const selectId = ref('')
const configMode = ref<'baseInfo' | 'global' | 'panel'>('baseInfo')

// 面板列表
const panelList = computed(() => dashboardStore.panelConfigList || [])

// 布局数据
const layout = computed({
    get: () => panelList.value.map(v => v.grid).filter(v => !!v) as LayoutItem[],
    set: val => {
        for (let i = 0; i < panelList.value.length; i++) {
            panelList.value[i].grid = val[i]
        }
    }
})

const layoutWidth = computed({
    get: () => dashboardStore.sizeInfo?.width || NaN,
    set: val => {
        if (!dashboardStore.sizeInfo) {
            dashboardStore.sizeInfo = { width: NaN, height: NaN }
        }
        dashboardStore.sizeInfo.width = val || NaN
    }
})

const layoutHeight = computed({
    get: () => dashboardStore.sizeInfo?.height || NaN,
    set: val => {
        if (!dashboardStore.sizeInfo) {
            dashboardStore.sizeInfo = { width: NaN, height: NaN }
        }
        dashboardStore.sizeInfo.height = val || NaN
    }
})

// 面板配置
const panelBaseInfo = computed({
    get: () => {
        const item = panelList.value.find(v => v.grid?.id === selectId.value)
        return item?.baseInfo || null
    },
    set: val => {
        const index = panelList.value.findIndex(v => v.grid?.id === selectId.value)
        if (panelList.value[index]) {
            panelList.value[index].baseInfo = val || null
        }
    }
})

const panelConfig = computed({
    get: () => {
        const item = panelList.value.find(v => v.grid?.id === selectId.value)
        return {
            ...(item?.activeStyle || null),
            x: item?.grid?.x,
            y: item?.grid?.y,
            w: item?.grid?.w,
            h: item?.grid?.h
        }
    },
    set: val => {
        const index = panelList.value.findIndex(v => v.grid?.id === selectId.value)
        if (panelList.value[index]) {
            panelList.value[index].activeStyle = val || null
            panelList.value[index].grid = {
                ...(panelList.value[index].grid || null),
                x: val?.x,
                y: val?.y,
                w: val?.w,
                h: val?.h
            }
        }
    }
})

// 返回
const onBack = () => {
    emit('back')
}

// 添加面板
const onAddPanel = () => {
    const emptyItem = gridLayoutRef.value?.getEmptyItem() || null
    dashboardStore.addPanelConfig(emptyItem)
    selectedKeys.value = []
    emit('add-panel')
}

// 打开全局配置
const onOpenGlobalConfig = () => {
    configMode.value = 'global'
}

// 刷新
const onRefresh = async () => {
    await dashboardStore.refreshDashboardsData(props.dashboardId)
}

// 保存
const onSave = async () => {
    try {
        saving.value = true
        message.loading({ content: '保存中...', key: 'save' })
        await dashboardStore.saveDashboards()
        message.success({ content: '保存成功!', key: 'save' })
        emit('save')
    } catch (error) {
        message.error({ content: '保存失败!', key: 'save' })
    } finally {
        saving.value = false
    }
}

// 删除
const onDelete = () => {
    Modal.confirm({
        title: '确认删除',
        content: '确定要删除当前仪表盘吗？',
        okType: 'danger',
        async onOk() {
            await dashboardStore.deleteDashboard()
            emit('delete')
        }
    })
}

// 选择面板
const onSelectPanel = (id: string) => {
    selectedKeys.value = [id]
    selectId.value = id
    configMode.value = 'panel'
}

// 点击面板菜单
const onClickPanelMenu = (id: string, params: { type: string; source: string }) => {
    if (params?.source !== 'body') return

    switch (params.type) {
        case 'edit':
            const item = panelList.value.find(v => v.grid?.id === id)
            if (item) emit('edit', id, item as ConfigType)
            break
        case 'config':
            onSelectPanel(id)
            emit('config', id)
            break
        case 'delete':
            onRemovePanel(id)
            break
        case 'copy':
            dashboardStore.onCopy(id)
            message.success('已复制')
            break
        case 'prev':
            gridLayoutRef.value?.prevLevel(id)
            break
        case 'next':
            gridLayoutRef.value?.nextLevel(id)
            break
    }
}

// 删除面板
const onRemovePanel = async (id: string) => {
    try {
        await dashboardStore.remove(id)
        onCancelConfig()
        emit('remove-panel', id)
    } catch (error) {
        console.error(error)
    }
}

// 添加图表配置
const onAddChartConfig = (item: ConfigType) => {
    emit('edit', item.id || '', item)
}

// 粘贴面板
const onPastePanel = async (item: ConfigType) => {
    const targetId = item.grid?.id || ''
    const copyItem = dashboardStore.findPanel(dashboardStore.copyId)
    if (copyItem) {
        dashboardStore.pastePanel(targetId, copyItem.id, {
            parentId: item?.parentId || null,
            text: copyItem?.baseInfo?.name
        })
    }
}

// 取消配置
const onCancelConfig = () => {
    configMode.value = 'baseInfo'
    selectId.value = ''
}

// 重置全局
const onRestoreGlobal = () => {
    dashboardStore.restoreGlobal?.()
}

// 重置面板
const onRestorePanel = () => {
    dashboardStore.restorePanel?.(selectId.value)
}

// 监听 dashboardId 变化
watch(() => props.dashboardId, async (newId) => {
    if (newId) {
        await dashboardStore.refreshDashboardsData(newId)
    }
}, { immediate: true })

// 暴露方法
defineExpose({
    save: onSave,
    refresh: onRefresh,
    addPanel: onAddPanel
})
</script>

<style scoped lang="scss">
.dashboard-editor {
    height: 100%;
    display: flex;
    flex-direction: column;
    background: #f5f5f5;
}

.editor-toolbar {
    flex: none;
    height: 56px;
    padding: 0 16px;
    background: #fff;
    border-bottom: 1px solid #e8e8e8;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.toolbar-left,
.toolbar-center,
.toolbar-right {
    display: flex;
    align-items: center;
    gap: 8px;
}

.editor-main {
    flex: 1;
    height: 0;
    display: flex;
}

.editor-layer-list {
    flex: none;
    width: 200px;
    background: #fff;
    border-right: 1px solid #e8e8e8;
    display: flex;
    flex-direction: column;

    .layer-header {
        padding: 12px 16px;
        font-weight: 500;
        border-bottom: 1px solid #f0f0f0;
    }

    .layer-content {
        flex: 1;
        overflow-y: auto;
    }

    .layer-item {
        padding: 10px 16px;
        display: flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
        border-bottom: 1px solid #f5f5f5;
        transition: background 0.2s;

        &:hover {
            background: #f5f5f5;
        }

        &.is-selected {
            background: #e6f7ff;
            border-left: 3px solid #1890ff;
        }

        .layer-icon {
            font-size: 16px;
        }

        .layer-name {
            flex: 1;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
    }
}

.editor-canvas {
    flex: 1;
    overflow: hidden;
    background: #fafafa;

    :deep(.vgl-layout) {
        background: #fff;

        .vgl-item {
            border-radius: var(--border-radius);

            &:hover {
                box-shadow: 0 0 0 2px rgba(124, 165, 208, 0.3);
            }

            &.is-select {
                box-shadow: 0 0 0 2px #1890ff !important;
            }

            &.is-edit-config:not(.is-select) {
                box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.5) !important;
            }
        }
    }
}

.editor-config-panel {
    flex: none;
    width: 360px;
    background: #fff;
    border-left: 1px solid #e8e8e8;
}

.editor-empty {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #fff;
}

.empty-panel {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
}

.empty-actions {
    display: flex;
    gap: 16px;
}

.action-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 24px 32px;
    background: #f5f5f5;
    border: 1px dashed #d9d9d9;
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
        border-color: #1890ff;
        color: #1890ff;
    }

    :deep(.anticon) {
        font-size: 24px;
    }

    span {
        font-size: 12px;
    }
}
</style>

