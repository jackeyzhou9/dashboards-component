<template>
    <a-modal
        v-model:open="state.visible"
        @ok="onOk"
        centered
        :footer="null"
        @cancel="onCancel"
        destroyOnClose
        :maskStyle="{
            position: 'absolute',
            top: 0,
            left: 0,
            background: 'rgba(193, 193, 193, 0.43)'
        }"
        wrapClassName="floor-plan-dashboard-modal"
        :getContainer="getContainer"
    >
        <div class="modal-body" v-if="state.visible">
            <DashboardComponent
                :currentDashboardId="state.currentDashboardId"
                :responsive="false"
            />
        </div>
    </a-modal>
</template>
<script setup lang="ts">
import { reactive } from 'vue'
import { useI18n } from '@/toolkit/translate'
import { message } from 'ant-design-vue'
import { PromiseAwait } from '@/toolkit/promiseAwait'
import DashboardComponent from '../Dashboard.vue'
import { useDashboardsStore } from '../../../../stores/dashboardsStore'
const awaitKey = `modal_${Math.random().toString(36).slice(2)}`
const dashboardsStore = useDashboardsStore()
const { t } = useI18n()
const state = reactive({
    visible: false,
    currentDashboardId: '' as string | number,
    awaitEv: new PromiseAwait()
})
// 重置数据
function reset() {
    state.currentDashboardId = ''
    dashboardsStore.reset()
    state.awaitEv.clear()
}
// 打开弹窗
function open(id: string | number) {
    state.visible = true
    reset()
    state.currentDashboardId = id ?? ''
    dashboardsStore.refreshDashboardsData(state.currentDashboardId)
    return new Promise((resolve, reject) => {
        state.awaitEv.on(awaitKey, resolve, reject)
    })
}
// 确认
async function onOk() {
    message.success(t('saveSuccess', true))
    state.awaitEv.resolve(awaitKey, true)
    state.visible = false
    reset()
}
// 取消
function onCancel() {
    state.awaitEv.reject(awaitKey)
    state.visible = false
    reset()
}
function getContainer() {
    return document.querySelector('#map-wrap')
}

defineExpose({ open, close: onCancel })
</script>
<style lang="scss">
.floor-plan-dashboard-modal {
    position: absolute !important;
    z-index: 9000 !important;
    overflow: hidden !important;
    .ant-modal > div {
        width: 100% !important;
        height: 100% !important;
        overflow: hidden !important;
    }
    .ant-modal-close {
        width: 30px;
        height: 30px;
        background: #f6f6f6;
        border-radius: 7px;
        top: 10px;
        right: 20px;
    }
    .ant-modal {
        width: 100% !important;
        height: 100% !important;
    }
    .ant-modal-content {
        box-shadow: none;
        width: 100% !important;
        height: 100% !important;
    }
    .ant-modal-body {
        width: 100% !important;
        height: 100% !important;
    }
    .ant-modal-content {
        background: transparent;
    }
    .modal-body {
        overflow: hidden;
        height: 100%;
        padding: 60px 0 0px;
        box-sizing: border-box;
        &::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 60px;
            background: #fff;
            z-index: 1;
        }
    }
    .vgl-layout {
        margin-top: 0 !important;
    }
}
</style>
