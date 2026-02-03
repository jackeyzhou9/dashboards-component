<template>
    <div v-if="curActionMode !== ACTION_MODE.SELECT_CUS_MESH">
        <div class="tree-view-btn-group position-absolute left-23px top-70px">
            <!-- 模型的节点树 -->
            <div class="tree-view-btn" @click="toggleTreeView">
                <div>{{ t('modelNodes') }}</div>
                <i
                    class="iconfont icon-zhedie"
                    :class="{ 'drop-down': isTreeViewVisible, 'drop-up': !isTreeViewVisible }"
                ></i>
            </div>
            <div class="btn-group">
                <div class="add-new-node" @click="addNewNode">
                    <i class="iconfont icon-tianjia"></i>
                </div>
                <a-divider type="vertical" />
                <div class="code-editer-btn" @click="openCodeEditor">
                    <CodeOutlined />
                </div>
            </div>
        </div>

        <div
            class="position-absolute left-23px top-108px tree-view overflow-hidden"
            :class="{ 'tree-view-hidden': !isTreeViewVisible }"
        >
            <div class="overflow-auto w-100% h-100% p-18px">
                <el-tree
                    ref="treeRef"
                    :default-expanded-keys="expandedKeys"
                    :key="treeViewKey"
                    :highlight-current="true"
                    :data="nodeList"
                    :props="defaultProps"
                    :expand-on-click-node="false"
                    :current-node-key="currentNodeKey"
                    node-key="value"
                    @node-click="handleNodeClick"
                    @current-change="handleCurrentChange"
                    @node-expand="handleNodeExpand"
                    @node-collapse="handleNodeCollapse"
                >
                    <template #default="{ data }">
                        <template v-if="data.value !== '0'">
                            <template v-if="data.sceneNodeData.isCustomNode">
                                <img class="w-12px h-auto" src="../assets/custom-node.png" />
                            </template>
                            <template v-else>
                                <template v-if="meshCategory.includes(data.sceneNodeData.category)">
                                    <i class="iconfont icon-moxingguanli-02 font-size-14px"></i>
                                </template>
                                <template
                                    v-if="cameraCategory.includes(data.sceneNodeData.category)"
                                >
                                    <i class="iconfont icon-shijiao"></i>
                                </template>
                                <template
                                    v-if="lightCategory.includes(data.sceneNodeData.category)"
                                >
                                    <i class="iconfont icon-deng"></i>
                                </template>
                            </template>
                        </template>
                        <div class="custom-tree-node">
                            <div class="tree-cus-node-label">{{ data.sceneNodeData.name }}</div>
                            <div class="flex gap-8px">
                                <template v-if="data.sceneNodeData.id !== '0'">
                                    <div v-if="!data.sceneNodeData.isEnabled">
                                        <i class="iconfont icon-jinyong"></i>
                                    </div>
                                    <div
                                        v-if="data.sceneNodeData.isCustomNode"
                                        @click="deleteCustomNode(data.sceneNodeData.id)"
                                    >
                                        <i class="iconfont icon-shanchu"></i>
                                    </div>
                                    <div
                                        v-if="
                                            !PlanType.includes(
                                                data.sceneNodeData.customNodeInfo.customNodeType
                                            )
                                        "
                                        @click="handleNodeClickHide($event, data)"
                                    >
                                        <i
                                            v-if="data.sceneNodeData.isVisible"
                                            class="iconfont icon-xianshi1 font-size-16px"
                                        ></i>
                                        <i v-else class="iconfont icon-guanbi1"></i>
                                    </div>
                                </template>
                            </div>
                        </div>
                    </template>
                </el-tree>
            </div>
        </div>
    </div>
    <div
        v-if="curActionMode !== ACTION_MODE.NONE"
        class="position-absolute right-30px top-16px node-info-container"
    >
        <div
            v-if="curActionMode === ACTION_MODE.BASE_INFO"
            class="w-100% h-100% p-15px flex flex-col"
        >
            <el-segmented
                class="w-100% info-group"
                block
                v-model="infoType"
                :options="infoTypeOptions"
                :key="infoTypeOptions.length"
            >
                <template #default="scope">
                    {{ t(scope.item['label']) }}
                </template>
            </el-segmented>
            <div class="flex-auto overflow-overlay">
                <NodeInfo
                    v-if="infoType === 'info'"
                    :nodeInfo="currentNodeInfo"
                    :treeData="nodeList"
                    @changeNodeInfo="changeCurrentNodeInfoHandle"
                    @openCurControl="openNodeControl"
                />
                <ContentSet
                    v-if="infoType === 'contentSetting'"
                    :nodeInfo="currentNodeInfo"
                    @updateCustomLabelPlan="updateCustomLabelPlanHandle"
                />
                <ModelEvent
                    v-if="infoType === 'event'"
                    :nodeId="currentNodeInfo.sceneNodeData.id"
                    :curEventList="currentNodeEventList"
                    :perspList="perspectiveList"
                    :panelId="panelId"
                    @updateNodeEventList="updateNodeEventHandle"
                />
            </div>
        </div>
        <div
            v-else-if="curActionMode === ACTION_MODE.SELECT_CUS_MESH"
            class="w-100% h-100% flex flex-col"
        >
            <div class="flex-auto">
                <CustomNodeListPanel @selectCusModel="selectCusModelHandle" />
            </div>
            <div class="cus-dev-btn">
                <div class="cus-dev-btn-l"></div>
                <div class="cus-dev-btn-r">
                    <a-button @click="cancelHandelEditMode">
                        {{ t('cancel') }}
                    </a-button>
                    <a-button
                        type="primary"
                        v-if="curSelectedModeInfo"
                        @click="enterTheSelectionPlacementModeHandle"
                    >
                        <div class="btn-cls">
                            <div>
                                {{ t('nextStep') }}
                            </div>
                            <i class="iconfont icon-xiayibu"></i>
                        </div>
                    </a-button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from '@/toolkit/translate'
import {
    ACTION_MODE,
    cameraCategory,
    EventItem,
    lightCategory,
    meshCategory,
    PerspectiveList,
    PlanType
} from './modelTypes'
import { cloneDeep } from 'lodash'
import NodeInfo from './NodeInfo.vue'
import CustomNodeListPanel from './CustomNodeListPanel.vue'
import ContentSet from './ContentSet.vue'
import ModelEvent from './ModelNodeEvent.vue'
import { CodeOutlined } from '@ant-design/icons-vue'

const { t } = useI18n()

const defaultProps = {
    children: 'children',
    label: 'label'
}
const expandedKeys = ref([0]) // 初始展开根节点
const treeViewKey = ref(0) // 用于强制刷新 el-tree

// 监听节点展开
function handleNodeExpand(data, _node) {
    if (!expandedKeys.value.includes(data.value)) {
        expandedKeys.value.push(data.value)
    }
}
// 监听节点收缩
function handleNodeCollapse(data, _node) {
    expandedKeys.value = expandedKeys.value.filter(key => key !== data.value)
}

// 添加节点时同理，操作后刷新 treeViewKey

// el-tree 绑定
const infoTypeOptions = ref([
    {
        value: 'info',
        label: 'modelInfo'
    },
    {
        value: 'event',
        label: 'eventManagement'
    }
    // {
    //     value: 'status',
    //     label: 'state'
    // }
])

const treeRef = ref()
const infoType = ref('info')
const props = defineProps<{
    nodeTree: any[]
    panelId: string
    eventMap: Map<string, EventItem[]>
    perspConfig: {
        list: PerspectiveList[]
        group: any[]
    }
}>()
const emit = defineEmits<{
    (e: 'selectNode', evt: { id: string; getNodeInfo: Function }): any
    (e: 'enterPlacementMode', info: any): void
    (e: 'updateNode', evt: { attr: string; value: any; id: string })
    (e: 'setNodeControl', evt: { attr: string; status: boolean; id: string }): void
    (e: 'deleteCustomNode', id: string): void
    (e: 'updateCustomLabelPlan', evt: any): void
    (e: 'updateEventList', evt: { id: string; eventList: EventItem[] }): void
    (e: 'openCodeEditor', evt: { name: string; id?: string }): void
}>()
// 添加树视图显示状态控制
const isTreeViewVisible = ref(true)

// 当前选中节点de Key
const currentNodeKey = ref()

// 切换树视图显示/隐藏
function toggleTreeView() {
    isTreeViewVisible.value = !isTreeViewVisible.value
}

// 树节点数据
const nodeList = computed(() => {
    return cloneDeep(props.nodeTree)
})

// 选中节点的信息
const currentNodeInfo = ref()

// 选中节点的事件列表
const currentNodeEventList = computed(() => {
    let list = []
    if (currentNodeInfo.value) {
        list = props.eventMap.get(currentNodeInfo.value.sceneNodeData.id) || []
    }
    return list
})

// 当前操作模式
const curActionMode = ref<ACTION_MODE>(ACTION_MODE.NONE)

// 当前选中自定义节点模型data
const curSelectedModeInfo = ref()

// 视角列表
const perspectiveList = ref<PerspectiveList[]>([])

watch(
    () => currentNodeInfo.value,
    val => {
        nextTick(() => {
            let option = [
                {
                    value: 'info',
                    label: 'modelInfo'
                },
                {
                    value: 'event',
                    label: 'eventManagement'
                }
                // {
                //     value: 'status',
                //     label: 'state'
                // }
            ]

            const isCus = val.sceneNodeData?.isCustomNode || false
            if (isCus) {
                const cusNodeType = val.sceneNodeData.customNodeInfo?.customNodeType
                if (PlanType.includes(cusNodeType)) {
                    option = [
                        {
                            value: 'info',
                            label: 'modelInfo'
                        },
                        {
                            value: 'event',
                            label: 'eventManagement'
                        },
                        {
                            value: 'contentSetting',
                            label: 'contentSetting'
                        }
                        // {
                        //     value: 'status',
                        //     label: 'state'
                        // }
                    ]
                }
            }
            infoTypeOptions.value = option
            infoType.value = 'info'
        })
    }
)

watch(
    () => props.perspConfig,
    newVal => {
        // 初始化视角列表
        perspectiveList.value = cloneDeep(newVal.list)
    },
    {
        immediate: true
    }
)

/**
 * 隐藏节点
 * @param _node
 */
function handleNodeClickHide(_event: any, _node: any) {
    // 根据id 找到真实节点
    const id = _node.sceneNodeData.id

    if (_node.sceneNodeData) {
        const isVisible = _node.sceneNodeData.isVisible

        if (meshCategory.includes(_node.sceneNodeData.category)) {
            _node.sceneNodeData.isVisible = !isVisible
        } else if (lightCategory.includes(_node.sceneNodeData.category)) {
            _node.sceneNodeData.isVisible = !isVisible
        } else if (cameraCategory.includes(_node.sceneNodeData.category)) {
            if (!isVisible) {
                // camera.detachControl()
                // 更新metadata
                _node.sceneNodeData.isVisible = !isVisible
                // 需要把其他相机节点都置灰
                const cameraNodes: any[] = []
                nodeList.value.forEach((node: any) => {
                    findCameraNodes(node, cameraNodes)
                })
                // 将除了当前相机以外的节点都置灰
                cameraNodes.forEach((node: any) => {
                    if (node.sceneNodeData.id !== _node.sceneNodeData.id && node.sceneNodeData) {
                        node.sceneNodeData.isVisible = false
                    }
                })
            }
        }

        emit('updateNode', { attr: 'isVisible', value: !isVisible, id })
    }

    _event.stopPropagation()
    // 如果需要处理节点点击事件，在这里添加逻辑
    // setNodeHide(_node)
}

/**
 * 点击树节点
 * 同时高亮模型
 */
function handleNodeClick(evt: any) {
    const id = evt.sceneNodeData.id
    if (id === '0') return
    emit('selectNode', {
        id,
        getNodeInfo: (info: any) => {
            curActionMode.value = ACTION_MODE.BASE_INFO
            nextTick(() => {
                setCurNodeInfo(info)
            })
        }
    })
}

// 在树结构里找到所有的相机节点,传入的参数应该是个数组
function findCameraNodes(node: any, cameraNodes: any[] = []) {
    if (cameraCategory.includes(node.sceneNodeData.category)) {
        cameraNodes.push(node)
    }
    if (node.children && node.children.length > 0) {
        node.children.forEach((childNode: any) => {
            findCameraNodes(childNode, cameraNodes)
        })
    }
}

/**
 * 在树视图中高亮对应的节点
 */
function highlightNodeInTree(nodeId) {
    // 递归查找节点
    function findNode(nodes, id) {
        for (const node of nodes) {
            if (node.value === id) {
                return node
            }
            if (node.children && node.children.length > 0) {
                const found = findNode(node.children, id)
                if (found) return found
            }
        }
        return null
    }

    // 在节点列表中查找
    const node = findNode(nodeList.value, nodeId)

    // 如果找到了节点，可以通过编程方式触发树的节点点击事件
    // 注意：这需要获取到 el-tree 的引用
    if (node) {
        // currentNodeKey.value = node.value
        treeRef.value.setCurrentNode(node)
    }
}

function handleCurrentChange() {
    setTimeout(() => {
        // 这里可以添加高亮逻辑，例如滚动到该节点或设置当前选中节点
        const element = document.querySelector('.tree-view .is-current')
        if (element) {
            element.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            })
        }
    }, 30)
}

function addNewNode() {
    curActionMode.value = ACTION_MODE.SELECT_CUS_MESH
}

/**
 * 选中自定义模型 下一步 准备打点
 */
function selectCusModelHandle(_modelInfo: any) {
    curSelectedModeInfo.value = _modelInfo
}

/**
 * 选中自定义模型 点击下一步 进入 放置模式
 */
function enterTheSelectionPlacementModeHandle() {
    emit('enterPlacementMode', curSelectedModeInfo.value)
}

/**
 * 取消编辑模式
 */
function cancelHandelEditMode() {
    curSelectedModeInfo.value = null
    curActionMode.value = ACTION_MODE.NONE
}

/**
 * 更新节点对应的信息
 */
function changeCurrentNodeInfoHandle(evt: any) {
    const { info, changeAttr } = evt
    const attrVal = info[changeAttr]
    const id = info.id
    emit('updateNode', { attr: changeAttr, value: attrVal, id })
}

/**
 *
 * @param id
 */
function openNodeControl(evt: { attr: string; status: boolean; id: string }) {
    emit('setNodeControl', evt)
}

/**
 * 设置当前节点的信息
 */
function setCurNodeInfo(info: any) {
    currentNodeInfo.value = info
}

/**
 * 删除自定义节点
 */
function deleteCustomNode(id: string) {
    // 删除前 expandedKeys 已经是最最新的
    emit('deleteCustomNode', id)
    // 删除后强制刷新 el-tree，确保 default-expanded-keys 生效
    nextTick(() => {
        treeViewKey.value++
    })
}

function updateCustomLabelPlanHandle(info: any) {
    emit('updateCustomLabelPlan', info)
}

/**
 * 更新 节点的 事件管理
 */
function updateNodeEventHandle(e) {
    const { id, eventList } = e
    emit('updateEventList', { id, eventList })
}

/**
 * 递归查找所有父级 key
 */
function getParentKeys(nodeId, nodes, parentKeys = []) {
    for (const node of nodes) {
        if (node.value === nodeId) {
            return parentKeys
        }
        if (node.children && node.children.length > 0) {
            const found = getParentKeys(nodeId, node.children, [...parentKeys, node.value])
            if (found) return found
        }
    }
    return null
}

/**
 * 自动选中并展开节点及其所有父节点
 */
function selectAndExpandNode(nodeId) {
    // 递归查找节点
    function findNode(nodes, id) {
        for (const node of nodes) {
            if (node.value === id) {
                return node
            }
            if (node.children && node.children.length > 0) {
                const found = findNode(node.children, id)
                if (found) return found
            }
        }
        return null
    }

    // 在节点列表中查找
    const node = findNode(nodeList.value, nodeId)

    // 自动补全父级 key
    const parentKeys = getParentKeys(nodeId, nodeList.value) || []
    parentKeys.forEach(key => {
        if (!expandedKeys.value.includes(key)) {
            expandedKeys.value.push(key)
        }
    })

    // 选中节点
    if (node) {
        treeRef.value.setCurrentNode(node)
    }
}

// 用法示例：在 autoSelectNode、highlightNodeInTree 等地方调用
function autoSelectNode(node: any) {
    handleNodeClick(node)
    // 高亮树节点
    highlightNodeInTree(node.sceneNodeData.id)
    selectAndExpandNode(node.sceneNodeData.id)
}

/**
 * 打开代码编辑器
 */
function openCodeEditor() {
    emit('openCodeEditor', {
        name: t('defaultPerspective', true)
    })
}

defineExpose({
    highlightNodeInTree,
    cancelHandelEditMode,
    setCurNodeInfo,
    autoSelectNode
})
</script>
<style scoped lang="scss">
.node-info-container {
    width: 400px;
    background: rgba(255, 255, 255, 0.3);
    border-radius: 14px;
    border: 1px solid rgba(255, 255, 255, 0.71);
    backdrop-filter: blur(20px);
    overflow: hidden;
    height: calc(100% - 32px); /* 减去顶部间距、底部控制面板高度和额外的20px间距 */

    .cus-dev-btn {
        display: flex;
        .cus-dev-btn-l {
            width: 70px;
            background: rgba(119, 119, 119, 0.4);
            backdrop-filter: blur(20px);
        }
        .cus-dev-btn-r {
            flex: auto;
            padding: 20px;
            display: flex;
            justify-content: flex-end;
            gap: 10px;
            .btn-cls {
                width: 100%;
                height: 100%;
                display: flex;
                align-items: center;
                gap: 7px;
                i {
                    font-size: 14px;
                }
            }
        }
    }
}

.tree-view-btn-group {
    width: 140px;
    height: 32px;
    background: rgba(255, 255, 255, 0.3); // 使用
    border-radius: 6px;
    backdrop-filter: blur(10px);
    justify-content: space-between;
    align-items: center;
    display: flex;
    padding: 2px;
    .tree-view-btn {
        min-width: 80px;
        height: 28px;
        background: #ffffff;
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;

        .drop-down {
            transform: rotate(90deg);
            transition: transform 0.3s ease;
        }

        .drop-up {
            transform: rotate(270deg);
            transition: transform 0.3s ease;
        }
    }
    .btn-group {
        flex: auto;
        display: flex;
        justify-content: center;
        align-items: center;
    }
    .add-new-node,
    .code-editer-btn {
        cursor: pointer;
    }
}

.tree-view {
    width: 306px;
    transition: all 0.3s ease;
    opacity: 1;
    height: calc(100% - 300px);
    background: rgba(255, 255, 255, 0.3);
    border-radius: 10px;
    border: 1px solid rgba(255, 255, 255, 0.7);
    backdrop-filter: blur(20px);
    &.tree-view-hidden {
        max-height: 0;
        opacity: 0;
        overflow: hidden;
        pointer-events: none;
    }
    .el-tree {
        background: transparent;
        color: #1b1d1f;
    }
    .custom-tree-node {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 12px;
        padding-right: 8px;
        margin-left: 4px;
    }

    .tree-cus-node-label {
        max-width: 120px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        padding: 5px 2px;
    }
}
</style>
<style lang="scss">
.tree-view {
    .el-tree-node__expand-icon {
        color: #1b1d1f;
    }
    .el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content {
        background: #ededed;
        border-radius: 4px;
    }
    .el-tree-node__content:hover {
        background: #ededed;
        border-radius: 4px;
    }
}

.info-group.el-segmented {
    background: rgba(255, 255, 255, 0.3);
    border-radius: 8px;
    height: 38px;
    .el-segmented__item-label {
        font-family: AlibabaPuHuiTi_2_55_Regular;
        font-size: 13px;
        color: #ffffff;
    }
    .el-segmented__item:not(.is-disabled):not(.is-selected):hover {
        cursor: pointer;
        border-radius: 6px;
    }
}
</style>
