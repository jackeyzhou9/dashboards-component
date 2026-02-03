<template>
    <div class="persp-node-info">
        <div class="tree-info">
            <el-tree
                ref="treeRef"
                :default-expanded-keys="[0]"
                :highlight-current="true"
                :data="nodeTree"
                :props="defaultProps"
                :expand-on-click-node="false"
                :current-node-key="currentNodeKey"
                node-key="value"
                @node-click="handleNodeClick"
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
                            <template v-if="cameraCategory.includes(data.sceneNodeData.category)">
                                <i class="iconfont icon-shijiao"></i>
                            </template>
                            <template v-if="lightCategory.includes(data.sceneNodeData.category)">
                                <i class="iconfont icon-deng"></i>
                            </template>
                        </template>
                    </template>
                    <div class="custom-tree-node">
                        <div class="tree-cus-node-label">{{ data.sceneNodeData.name }}</div>
                        <div class="flex gap-8px">
                            <template v-if="data.sceneNodeData.id === '0'">
                                <div @click="refreshNodeList">
                                    <i class="iconfont icon-a-3d-zhongzhi"></i>
                                </div>
                            </template>
                            <template v-else>
                                <div v-if="!data.sceneNodeData.isEnabled">
                                    <i class="iconfont icon-jinyong"></i>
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
        <!-- 节点信息 -->
        <div v-if="curInfo">
            <a-form>
                <a-form-item :label="t('enable')">
                    <a-radio-group
                        v-model:value="curInfo.isEnabled"
                        name="radioGroup"
                        @change="changeNodeInfoHandle('isEnabled')"
                    >
                        <a-radio :value="true">{{ t('yes') }}</a-radio>
                        <a-radio :value="false">{{ t('no') }}</a-radio>
                    </a-radio-group>
                </a-form-item>
                <template v-if="!PlanType.includes(curInfo.customNodeInfo.customNodeType)">
                    <a-form-item :label="t('visibility')">
                        <div class="flex justify-between opacity-slider">
                            <a-slider
                                class="flex-auto"
                                :step="0.1"
                                v-model:value="curInfo.visibility"
                                :min="0"
                                :max="1"
                                @change="changeNodeInfoHandle('visibility')"
                            />
                            <a-input-number
                                class="w-66px"
                                style="margin-left: 16px"
                                v-model:value="curInfo.visibility"
                                :step="0.1"
                                :min="0"
                                :max="1"
                                @change="changeNodeInfoHandle('visibility')"
                            />
                        </div>
                    </a-form-item>
                    <a-divider style="background: #e7e7e7" />
                    <div>
                        <div class="material-label mb-12px">{{ t('material') }}</div>
                        <div>
                            <a-form-item :label="t('texture')">
                                <UploadCom
                                    :defaultValue="curInfo.texture"
                                    @change="uploadTextureImgHandle($event)"
                                />
                            </a-form-item>
                            <a-form-item :label="t('color')">
                                <ColorPicker
                                    @change="changeNodeInfoHandle('color')"
                                    class="info-color-picker"
                                    :class="{ 'info-color-icon': curInfo.color }"
                                    v-model="curInfo.color"
                                />
                            </a-form-item>
                        </div>
                    </div>
                </template>
            </a-form>
        </div>
    </div>
</template>
<script lang="ts" setup>
import { cameraCategory, lightCategory, meshCategory, PlanType } from './modelTypes'
import { cloneDeep } from 'lodash'
import UploadCom from './UploadCom.vue'
import ColorPicker from './ColorPicker.vue'
import { useI18n } from '@/toolkit/translate'
import { listToTree } from './utils'

const { t } = useI18n()
const defaultProps = {
    children: 'children',
    label: 'label'
}

const props = defineProps({
    nodeList: {
        type: Array<any>,
        default: () => []
    }
})

const emit = defineEmits<{
    (e: 'updateNodeInfo', data: { attr: string; id: string; val: any }): void
    (e: 'refreshNodeList'): void
}>()
/**
 * 当前树的实例
 */
const treeRef = ref()
// 当前选中节点de Key
const currentNodeKey = ref()

// 树节点数据
const nodeTree = computed(() => {
    const nodes = listToTree(cloneDeep(props.nodeList) || [])
    const treeData = [
        {
            label: 'Nodes',
            value: 0,
            sceneNodeData: {
                name: 'nodes',
                id: '0',
                category: 'root'
            },
            children: nodes
        }
    ]
    return treeData
})

const curInfo = ref()

/**
 * 点击树节点
 * 同时高亮模型
 */
function handleNodeClick(evt: any) {
    if (evt.value) {
        curInfo.value = cloneDeep(evt.sceneNodeData)
    }
}

/**
 * 隐藏节点
 * @param _node
 */
function handleNodeClickHide(_event: any, _node: any) {
    // 根据id 找到真实节点
    const id = _node.sceneNodeData.id

    if (_node.sceneNodeData) {
        const isVisible = _node.sceneNodeData.isVisible
        _node.sceneNodeData.isVisible = !isVisible

        emit('updateNodeInfo', { attr: 'isVisible', val: !isVisible, id })
    }

    _event.stopPropagation()
    // 如果需要处理节点点击事件，在这里添加逻辑
    // setNodeHide(_node)
}

/**
 * 修改节点信息
 * @param attr 操作属性
 */
function changeNodeInfoHandle(attr: string) {
    // emit('changeNodeInfo', { info: cloneDeep(curInfo), changeAttr: attr })
    emit('updateNodeInfo', { attr, val: curInfo.value[attr], id: curInfo.value.id })
}

/**
 * 上传材质图片
 */
function uploadTextureImgHandle(imgUrl: string) {
    curInfo.value.texture = imgUrl
    changeNodeInfoHandle('texture')
}

/**
 * 重置树节点选中状态
 */
function resetTreeSelection() {
    // 清除当前选中的节点信息
    curInfo.value = null
    currentNodeKey.value = null

    // 使用 Tree 组件的 setCurrentKey 方法重置选中状态
    // 传入 null 或不传参数都可以清除当前选中
    if (treeRef.value) {
        treeRef.value.setCurrentKey(null)
    }
}

/**
 * 刷新节点列表 (只更新列表的长短 不更新 节点的信息数据)
 */
function refreshNodeList() {
    emit('refreshNodeList')
}
defineExpose({
    resetTreeSelection
})
</script>
<style lang="scss" scoped>
.persp-node-info {
    .tree-info {
        width: 100%;
        height: 440px;
        background: #ffffff;
        border-radius: 14px;
        opacity: 0.8;
        margin: 12px 0;
        overflow: overlay;
        padding: 14px;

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
            font-size: 14px;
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
}
</style>

<style lang="scss">
.tree-info {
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
</style>
