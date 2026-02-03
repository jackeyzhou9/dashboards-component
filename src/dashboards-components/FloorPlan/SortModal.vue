<template>
    <a-modal
        v-model:open="state.visible"
        :title="t('areaSorting', true)"
        @ok="onOk"
        width="300px"
        :maskClosable="false"
        :closable="false"
        @cancel="onCancel"
        wrapClassName="floor-plan-sort-modal"
    >
        <div class="sort-loading" v-if="state.loading">
            <a-spin />
        </div>
        <div
            v-else
            class="sort-list"
            ref="listRef"
            v-draggable="[
                state.dashboardList as any,
                { animation: 350, handle: '.item-handle', ghostClass: 'item-ghost' }
            ]"
        >
            <template v-for="v in state.dashboardList" :key="v.id">
                <div class="sort-list-item">
                    <div class="item-handle">
                        <IconDrag />
                    </div>
                    {{ v.name }}
                </div>
            </template>
        </div>
    </a-modal>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useI18n } from '@/toolkit/translate'
import { message } from 'ant-design-vue'
import { PromiseAwait } from '@/toolkit/promiseAwait'
import { DashboardSubCategory } from '@package/definition'
import IconDrag from './icons/drag.svg?component'
import { vDraggable } from 'vue-draggable-plus'
import { apiInstance } from '@/service/initApi'

const awaitKey = `modal_${Math.random().toString(36).slice(2)}`

const { t } = useI18n()

const listRef = ref()
const state = reactive({
    visible: false,
    loading: false,
    dashboardList: [] as any[],
    awaitEv: new PromiseAwait()
})

// 重置数据
function reset() {
    state.dashboardList = []
    state.loading = false
    state.awaitEv.clear()
}
// 打开弹窗
async function open() {
    state.visible = true
    reset()
    await fetchDashboardList()
    return new Promise((resolve, reject) => {
        state.awaitEv.on(awaitKey, resolve, reject)
    })
}
// 确认
async function onOk() {
    const idList = state.dashboardList.map(v => v.id)
    // 更新排序
    await apiInstance.bp.updateDashboardSort({
        subCategory: DashboardSubCategory.IndoorMap,
        idList
    })
    message.success(t('saveSuccess', true))
    state.awaitEv.resolve(awaitKey, idList)
    state.visible = false
    reset()
}
// 取消
function onCancel() {
    state.awaitEv.reject(awaitKey)
    state.visible = false
    reset()
}
// 获取仪表盘列表
async function fetchDashboardList() {
    state.loading = true
    state.dashboardList = []
    try {
        const { data: res } = await apiInstance.bp.listAllDashboard({
            subCategory: DashboardSubCategory.IndoorMap
        })

        state.dashboardList = (res || []).map(v => ({ id: v.id, name: v.name }))
    } catch (error) {
        console.error(error)
    }
    state.loading = false
}

defineExpose({ open })
</script>

<style lang="scss">
.floor-plan-sort-modal {
    .ant-modal-header {
        margin: 0;
        .ant-modal-title {
            background: #fff;
            padding: 20px 30px 10px;
        }
    }
    .ant-modal-body {
        padding: 10px 20px;
    }
    .ant-modal-footer {
        background: #fff;
        margin: 0;
    }

    .sort-loading {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 80px;
    }
    .sort-list {
        padding: 0 10px;
        max-height: 300px;
        min-height: 60px;
        overflow-y: auto;
        position: relative;
        .sort-list-item {
            height: 32px;
            border-radius: 6px;
            border: 1px solid #4166ff;
            display: flex;
            align-items: center;
            padding: 0 16px;
            box-sizing: border-box;
            font-weight: 400;
            font-size: 12px;
            color: #4166ff;
            line-height: 20px;
            user-select: none;
            & + .sort-list-item {
                margin-top: 10px;
            }
            .item-handle {
                padding: 0 8px 0 0;
                height: 100%;
                box-sizing: border-box;
                cursor: move;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                :deep(svg) {
                    width: 6px;
                }
            }
            &.item-ghost {
                border: 1px solid #f6f8ff !important;
                background: #f6f8ff !important;
            }
        }
    }
}
</style>
