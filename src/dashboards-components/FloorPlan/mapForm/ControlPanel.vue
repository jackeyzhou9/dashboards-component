<template>
    <div>
        <a-form-item
            :label="t('area', true)"
            name="parentId"
            :rules="
                addFormRule({
                    message: `${t('pleaseSelectArea', true)}`,
                    type: 'array'
                })
            "
        >
            <div class="flex-cs">
                <a-cascader
                    change-on-select
                    expandTrigger="hover"
                    v-model:value="formState.parentId"
                    :options="state.structureTree"
                    :placeholder="t('pleaseSelectArea', true)"
                    @change="fetchDashboardList"
                />
                <a-form-item-rest>
                    <a-checkbox
                        style="margin-left: 10px"
                        class="input-checkbox"
                        v-model:checked="state.additional"
                        @change="fetchDashboardList"
                    >
                    </a-checkbox>
                    <a-tooltip placement="bottom">
                        <template #title>{{ t('currentAreaAndBelow', true) }}</template>
                        <QuestionCircleOutlined style="margin-left: 10px" />
                    </a-tooltip>
                </a-form-item-rest>
            </div>
        </a-form-item>
        <a-form-item
            :label="`${t('grafanaPanel', true)}`"
            name="dashboardId"
            :rules="addFormRule({ message: `${t('pleaseSelectDashboard', true)}` })"
        >
            <a-select
                :filterOption="filterFun"
                v-model:value="formState.dashboardId"
                showSearch
                :options="dashboardList"
                allowClear
                :placeholder="t('pleaseSelectDashboard', true)"
            />
        </a-form-item>
    </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { useI18n } from '@/toolkit/translate'
import { addFormRule } from '../utils'
import { convert2Cascader, filterFun } from '@/toolkit/util'
import { DashboardSubCategory, PointCategory } from '@package/definition'
import { useFormContext } from './useFormContext'
import { QuestionCircleOutlined } from '@ant-design/icons-vue'
import { apiInstance } from '@/service/initApi'

const { formState } = useFormContext()
const { t } = useI18n()
const state = reactive({
    structureTree: [] as any[],
    dashboardList: [] as any[],
    additional: false
})

const _emit = defineEmits(['update:modelValue'])
// 格式化仪表盘列表,用作下拉选项
const dashboardList = computed(() =>
    state.dashboardList.map(item => ({ label: item.name, value: item.id, path: item.path }))
)

// 获取区域列表
async function getAreaList() {
    const { data: res } = await apiInstance.bp.getZoneStructure({ tree: true } as any)
    const tree = [res.tree]
    convert2Cascader(tree)
    state.structureTree = tree
    if (formState.parentId?.length) {
        fetchDashboardList()
    }
}
/** 查找节点 */
function findNode(tree: any[], func: (node: any) => boolean) {
    const list = [...(Array.isArray(tree) ? tree : [tree])]
    for (const node of list) {
        if (func(node)) return node
        node.children && list.push(...node.children)
    }
    return null
}
// 获取仪表盘列表
async function fetchDashboardList() {
    state.dashboardList = []
    const zoneId = formState.parentId?.[formState.parentId.length - 1]
    const zoneAreaId = findNode(state.structureTree, node => node.id === zoneId)?.areaId
    const { data: res } = await apiInstance.bp.listDashboard({
        pageSize: 0,
        category: [
            DashboardSubCategory.Controller,
            DashboardSubCategory.DataView,
            DashboardSubCategory.IntegratedPanel
        ],
        zoneNodeId: zoneAreaId,
        isCascaded: state.additional
    })
    state.dashboardList = res?.list || []
}

watch(
    () => formState.type,
    v => {
        if (v === PointCategory.Dashboard) {
            getAreaList()
        }
    },
    { immediate: true }
)
</script>
