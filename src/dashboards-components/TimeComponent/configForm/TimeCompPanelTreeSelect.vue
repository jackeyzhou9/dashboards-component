<template>
    <a-tree-select
        v-bind="$attrs"
        v-model:value="currentValue"
        :tree-data="panelTree"
        :fieldNames="{ title: 'name', value: 'id', children: 'children' }"
        :maxTagCount="3"
        :show-checked-strategy="SHOW_PARENT"
        allowClear
        :treeCheckable="false"
        :listHeight="999999"
        virtual
        multiple
        :dropdownStyle="{ maxHeight: '256px', overflowY: 'auto' }"
        tree-node-filter-prop="name"
        treeNodeLabelProp="name"
        class="panel-tree-select"
        popupClassName="panel-tree-select-popup"
    >
        <template #tagRender="{ label, dirType, onClose }">
            <div class="flex-cs gap-[6px] ellipsis tag-item">
                <i
                    v-if="getDirTypeIcon(dirType, dirType === 'dir')"
                    class="iconfont"
                    :class="getDirTypeIcon(dirType, dirType === 'dir')"
                ></i>
                <div class="ellipsis flex-1">{{ label }}</div>
                <div class="flex-none tag-close" @click.stop="onClose">
                    <CloseOutlined />
                </div>
            </div>
        </template>
        <template #title="panel">
            <div class="flex-cs gap-[10px] h-full">
                <div class="flex-cs gap-[6px] h-full flex-1">
                    <i
                        v-if="getDirTypeIcon(panel.dirType, panel.dirType === 'dir')"
                        class="iconfont"
                        :class="getDirTypeIcon(panel.dirType, panel.dirType === 'dir')"
                    ></i>
                    <div class="flex-1">{{ getDefaultTitle(panel) }}</div>
                </div>
                <div class="flex-cs gap-[12px] flex-none h-full">
                    <a-checkbox
                        :checked="currentValue.includes(panel.id)"
                        :disabled="panel.disabled"
                        >{{ t('related', true) }}</a-checkbox
                    >
                    <div class="h-full" @click.stop>
                        <a-checkbox
                            class="h-full"
                            :checked="defaultMap[panel.id]"
                            @change="onDefaultChange(panel)"
                            :disabled="panel.disabled || !currentValue.includes(panel.id)"
                            >{{ t('default', true) }}</a-checkbox
                        >
                    </div>
                </div>
            </div>
        </template>
    </a-tree-select>
</template>

<script setup lang="ts">
import { useI18n } from '@/toolkit/translate'
import { useDashboardStore as useDashboardsStore } from '@/composables/useDashboardStore'
import {
    eachTree,
    findAllParent,
    findNode,
    getDirTypeIcon,
    getDirTypeTitle
} from '@/components/page/dashboards/EditPanel/helpers/utils'
import { DirItemType } from '@/components/page/dashboards/EditPanel/helpers/types'
import { cloneDeep } from 'lodash'
import { TreeSelect } from 'ant-design-vue'
import { CloseOutlined } from '@ant-design/icons-vue'
import { PropType } from 'vue'
const SHOW_PARENT = TreeSelect.SHOW_PARENT

const emit = defineEmits(['update:modelValue', 'change'])
const props = defineProps({
    modelValue: {
        type: Array as PropType<{ id: string; isDefault: boolean }[]>
    },
    disabledList: {
        type: Array as PropType<string[]>
    },
    panelId: {
        type: String,
        default: ''
    }
})

const { t } = useI18n()
const dashboardsStore = useDashboardsStore()

const currentValue = computed({
    get: () => {
        return props.modelValue?.map(item => item.id) || []
    },
    set: val => {
        const list = []
        for (let i = 0; i < val.length; i++) {
            const id = val[i]
            list.push({ id, isDefault: defaultMap.value[id] || false })
        }
        emit('update:modelValue', list)
        emit('change', list)
    }
})
const defaultMap = computed(() => {
    return (
        props.modelValue?.reduce((acc, item) => {
            acc[item.id] = item.isDefault
            return acc
        }, {}) || {}
    )
})

const disabledIds = computed(() => {
    const treeData = cloneDeep(dashboardsStore.treeData || [])
    const list = []
    for (let i = 0; i < props.disabledList?.length; i++) {
        const id = props.disabledList[i]
        const current = findNode(treeData, node => node.id === id)
        if (!current) continue
        const disabledIds = []
        eachTree(current, child => {
            if (props.disabledList?.includes(child.id)) {
                disabledIds.push(child.id)
            }
        })
        list.push(...disabledIds)
    }
    return Array.from(new Set(list))
})
const panelTree = computed(() => {
    const treeData = cloneDeep(dashboardsStore.treeData || [])
    const current = findNode(treeData, node => node.id === props.panelId)
    const parentIds = findAllParent(treeData, current.parentId)
    const disabledChild = []
    eachTree(treeData, node => {
        node.name = getDefaultTitle(node)
        node.disabled = disabledIds.value?.includes(node.id) || disabledChild.includes(node.id)
        // 不可以选择自己
        if (node.id === props.panelId) {
            node.disabled = true
        }
        // 如果本节点的父节点只有一个子节点，并且是当前节点，那么本节点也不可选
        if (
            parentIds.includes(node.id) &&
            node.children.length === 1 &&
            (parentIds.includes(node.children[0].id) || node.children[0].id === props.panelId)
        ) {
            node.disabled = true
        }
        if (node.disabled) {
            eachTree(node, child => {
                disabledChild.push(child.id)
            })
        }
    })
    return treeData
})

// 通过 dirType 获取对应的title
function getDefaultTitle(currentPanel: DirItemType) {
    if ((currentPanel as DirItemType).dirType === 'dir') {
        return currentPanel?.name || t('folder', true)
    }
    let text = currentPanel?.name || ''
    if (!text) {
        text = getDirTypeTitle(currentPanel?.dirType)
        if (text) {
            text = t(text, true)
        }
    }
    return text || ''
}
async function onDefaultChange(panel: any) {
    const list = []
    for (let i = 0; i < currentValue.value?.length; i++) {
        const id = currentValue.value?.[i]
        const isDefault = id === panel.id ? !defaultMap.value[id] : defaultMap.value[id]
        list.push({ id, isDefault })
    }
    emit('update:modelValue', list)
    emit('change', list)
}
</script>

<style lang="scss" scoped>
.panel-tree-select {
    width: 360px !important;
    :deep(.ant-select-selector) {
        .ant-select-selection-overflow {
            gap: 3px;
        }
    }
    .tag-item {
        background: #f6f6f6;
        border-radius: 4px;
        border: 1px solid #e2e4f0;
        font-weight: 400;
        font-size: 12px;
        color: #1b1d1f;
        padding: 0 8px;
        height: 26px;
        flex: 0 0 auto;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        .tag-close {
            font-size: 12px;
            color: #868b91;
            font-weight: 400;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            padding: 4px;
            margin-left: -5px;
            margin-right: -5px;
            &:hover {
                color: #1b1d1f;
            }
        }
    }
}
</style>
<style lang="scss">
.panel-tree-select-popup {
    padding: 4px;
    .ant-select-tree-list {
        .ant-select-tree-treenode {
            width: 100%;
            position: relative;
            background: #fff;
            border-radius: 6px;
            padding: 0;
            & + .ant-select-tree-treenode {
                margin-top: 4px;
            }
            &.ant-select-tree-treenode-checkbox-checked {
                background: #f6f8ff !important;
            }
            &.ant-select-tree-treenode-disabled {
                opacity: 0.5;
                background: rgba(0, 0, 0, 0.05) !important;
            }
            &:hover {
                background: rgba(0, 0, 0, 0.05);
            }
            .ant-select-tree-switcher {
                align-self: center;
            }
            .ant-select-tree-checkbox {
                position: absolute;
                right: 12px;
                top: 50%;
                transform: translateY(-50%);
                margin: 0;
            }
            .ant-select-tree-node-content-wrapper {
                padding: 0;
                &:hover {
                    background: transparent;
                }
            }
            .ant-select-tree-title {
                display: block;
                height: 32px;
                font-weight: 400;
                font-size: 12px;
                color: #1b1d1f;
                // padding-right: 38px;
                padding-right: 10px;
                .ant-checkbox-wrapper {
                    font-weight: 400;
                    font-size: 12px;
                    color: #1b1d1f;
                    line-height: 18px;
                    align-items: center;
                    .ant-checkbox {
                        & + span {
                            padding: 0 0 0 6px;
                            color: #1b1d1f;
                        }
                    }
                }
            }
        }
    }
}
</style>
