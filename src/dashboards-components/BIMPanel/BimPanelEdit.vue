<template>
    <!-- 模型编辑按钮组 -->
    <div class="position-relative h-100%">
        <div v-show="placementMode">
            <div
                class="position-absolute top-20px left-50% transform-translate-x--50% z-1 placement-tip"
            >
                {{ t('pleaseSelectPlacement') }}
            </div>

            <a-button
                class="position-absolute top-20px right-0 transform-translate-x--50% z-1"
                type="primary"
                danger
                @click="cancelPlacementModeHandle"
                >{{ t('cancel') }}</a-button
            >
        </div>
        <div
            v-show="!placementMode && modelLoaded"
            class="position-absolute top-20px left-50% transform-translate-x--50% z-1"
        >
            <el-segmented
                class="operation-type-segmented"
                v-model="operationType"
                :options="operationTypeList"
                @change="operationTypeChangeHandle"
            >
                <template #default="scope">
                    <div class="flex items-center gap-2 p-2">
                        <i
                            v-if="operationType === scope.item['value']"
                            class="iconfont"
                            :class="scope.item['icon1']"
                        ></i>
                        <i v-else class="iconfont" :class="scope.item['icon2']"></i>
                        <div>{{ t(scope.item['label']) }}</div>
                    </div>
                </template>
            </el-segmented>
        </div>
        <ModelView
            ref="modelViewRef"
            :sourceConfig="config"
            @createDefaultPerspective="createDefaultPerspectiveHandle"
            @selectNode="selectNodeOfTree"
            @canclePlacementMode="cancelPlacementModeHandle"
            @updateNodeInfo="updateNodeInfoHandle"
            @addNodeToTree="addNodeToTreeHandle"
            @deleteTreeNode="deleteNodeHandle"
            :isEdit="isEdit"
            @isLoaded="modelLoaded = true"
        />
        <div v-show="!placementMode && modelLoaded">
            <!-- 模型编辑 -->
            <ModelEdit
                ref="modelEditRef"
                v-if="operationType === OperationTypeEnum.edit"
                :nodeTree="modelTreeData"
                :perspConfig="perspectiveData"
                :panelId="panelId"
                :eventMap="eventListMap"
                @selectNode="selectCurrentNode"
                @enterPlacementMode="enterPlacementModeHandle"
                @updateNode="updateNodehandle"
                @setNodeControl="setControlVisible"
                @deleteCustomNode="deleteNodeHandle"
                @updateCustomLabelPlan="updatePlaneLabelInfoHandle"
                @updateEventList="updateEventMapHandle"
                @openCodeEditor="openCodeEditorHandle"
            />
            <!-- 模型视角 -->
            <ModelPerspective
                ref="modelPerspectiveRef"
                :perspConfig="perspectiveData"
                :panelId="panelId"
                @createPersp="createPerspectiveHandle"
                @applyPersp="applyPerspectiveHandle"
                @copyPersp="copyPerspectiveHandle"
                @deletePersp="deletePerspectiveHandle"
                @updatePersp="updatePerspectiveHandle"
                @updateMainPersp="updateMainPerspHandle"
                @updatePerspNodeInfo="updatePerspNodeInfoHandle"
                @getActiveCameraPositionAndTarget="getActiveCameraPositionAndTargetHandel"
                @updatePerspGroup="updatePerspGroupHandle"
                @updateEventList="updateEventListHandle"
                @refreshNodeList="refreshNodeListHandle"
                @openCodeEditor="openCodeEditorHandle"
                v-if="operationType === OperationTypeEnum.perspective"
            />
        </div>
    </div>

    <CodeEditorDialog ref="codeEditorRef" />
</template>
<script lang="ts" setup>
import ModelView from './helper/ModelDisplay.vue'
import { PropType } from 'vue'
import { BIMPlanOptionsType } from '@plugin/types'
import { useI18n } from '@/toolkit/translate'

import ModelPerspective from './helper/ModelPerspective.vue'
import ModelEdit from './helper/ModelEdit.vue'
import { Node } from '@babylonjs/core'
import {
    cameraCategory,
    categoryOrder,
    CodeStrType,
    EventItem,
    PerspectiveConfig,
    PerspectiveDataType
} from './helper/modelTypes'
import { treeToList, listToTree, getNodeInfoByIdToList } from './helper/utils'
import { cloneDeep } from 'lodash'
import { v4 as uuidv4 } from 'uuid'
import CodeEditorDialog from './helper/CodeEditorDialog.vue'
import { uploadCompressedJsonToOSS } from './helper/uploadDataOss'

const enum OperationTypeEnum {
    edit = 'edit',
    event = 'event',
    perspective = 'perspective',
    dataBind = 'dataBind'
}

const operationTypeList = reactive([
    {
        value: OperationTypeEnum.edit,
        label: 'modelEditing',
        icon1: 'icon-moxingbianji',
        icon2: 'icon-a-moxingbianjibeifen3'
    },
    {
        value: OperationTypeEnum.perspective,
        label: 'perspectiveManagement',
        icon1: 'icon-shijiaoguanlibeifen',
        icon2: 'icon-shijiaoguanli'
    }
])

const { t } = useI18n()

const codeEditorRef = ref()

const props = defineProps({
    config: {
        type: Object as PropType<BIMPlanOptionsType>,
        default: null
    },
    isEdit: {
        type: Boolean,
        default: false
    },
    panelId: {
        type: String,
        default: ''
    },
    dashboardId: {
        type: Number
    }
})

const modelViewRef = ref()
const modelEditRef = ref()
const modelPerspectiveRef = ref()

// 默认视角数据
const defaultPerspInfo = ref<{
    perspectiveData: PerspectiveDataType
    codeStr: CodeStrType // 编码器的字符串
    nodeList: any[]
}>({
    perspectiveData: null,
    codeStr: {
        enterCodeStr: '',
        exitCodeStr: ''
    }, // 编码器的字符串
    nodeList: []
})

// 模型的树节点
const modelTreeData = computed(() => {
    const nodes = listToTree(cloneDeep(defaultPerspInfo.value.nodeList) || [])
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

const operationType = ref<OperationTypeEnum>(OperationTypeEnum.edit)

// 放置模式
const placementMode = ref(false)

// 模型加载完成
const modelLoaded = ref(false)

const curPerspId = ref<string>('')

// 视角配置数据
const perspectiveData = ref<PerspectiveConfig>({
    list: [],
    group: []
})

/**
 * 节点 的 事件 Map
 */
let eventListMap = new Map<string, EventItem[]>()
/**
 * 节点 的 状态 Map
 */
let statusListMap = new Map<string, any>()

watch(
    () => props.config,
    newVal => {
        if (newVal?.perspectiveConfig) {
            perspectiveData.value = cloneDeep(newVal.perspectiveConfig)
        }
        if (newVal?.eventListMap) {
            eventListMap = Object.entries(newVal.eventListMap).reduce((map, [key, value]) => {
                map.set(key, cloneDeep(value))
                return map
            }, new Map())
        }
        if (newVal?.statusListMap) {
            statusListMap = Object.entries(newVal.statusListMap).reduce((map, [key, value]) => {
                map.set(key, cloneDeep(value))
                return map
            }, new Map())
        }
    },
    {
        immediate: true
    }
)

// /**
//  * 获取模型树数据
//  * @param rootNodes 根节点
//  */
// function getModelTreeData(rootNodes: Node[]) {
//     const nodes = parseNodeTree(rootNodes, '0')
//     const nodeTree = [
//         {
//             label: 'Nodes',
//             value: 0,
//             sceneNodeData: {
//                 name: 'nodes',
//                 id: '0',
//                 category: 'root'
//             },
//             children: nodes
//         }
//     ]
//     return nodeTree
// }

// 解析所有的node节点 生成树结构 使用递归
function parseNodeTree(rootNodes: Node[], parentId = '0') {
    const list: any[] = []
    for (let i = 0; i < rootNodes.length; i++) {
        const node = rootNodes[i]
        // 如果找到了场景节点，初始化或更新其metadata
        if (node) {
            const category = node.getClassName()
            if (cameraCategory.includes(category)) continue
            // 获取场景中的实际节点
            // 存储树节点所需的数据
            const sceneNodeData = {
                name: node.name,
                id: node.id,
                uniqueId: node.uniqueId,
                category: category,
                isEnabled: modelViewRef.value.nodeIsEnabled(node.id), // 禁用
                isVisible: modelViewRef.value.nodeIsVisible(node.id), // 可见性
                visibility: modelViewRef.value.getNodeOpacity(node.id), // 透明度
                position: modelViewRef.value.getNodePosInfo(node.id),
                rotation: modelViewRef.value.getNodeRotationInfo(node.id),
                scaling: modelViewRef.value.getNodeScaleInfo(node.id),
                isCustomNode: node.metadata?.isCustomNode || false, // 是否自定义节点
                customNodeInfo: node.metadata?.customNodeInfo || {},
                desc: node.metadata?.desc || '',
                tag: node.metadata?.tag || '',
                parentId: parentId,
                nodeType: node.metadata?.nodeType || 'defaultNode',
                color: node.metadata?.color || '',
                texture: node.metadata?.texture || '',
                eventList: node.metadata?.eventList || []
            }

            const children = node.getChildren()
            if (children.length > 0) {
                const rlist = parseNodeTree(children, node.id)
                if (rlist.length > 0) {
                    // 将子节点列表存储在metadata中

                    list.push({
                        label: node.name,
                        value: node.id,
                        sceneNodeData: sceneNodeData, // 直接引用场景节点
                        children: rlist
                    })
                }
            } else {
                list.push({
                    label: node.name,
                    value: node.id,
                    sceneNodeData: sceneNodeData, // 直接引用场景节点
                    children: []
                })
            }
        }
    }

    // 对节点列表按名称进行排序
    list.sort((a, b) => {
        // 首先按类别排序
        if (a.category !== b.category) {
            const orderA = categoryOrder[a.category] || 999
            const orderB = categoryOrder[b.category] || 999
            return orderA - orderB
        }

        // 然后按名称字母顺序排序
        return a.label.localeCompare(b.label)
    })
    return list
}

/**
 * 选中树结构的节点
 * @param id 唯一id
 */
function selectNodeOfTree(id: string) {
    const nodeList = defaultPerspInfo.value.nodeList
    const node = getNodeInfoByIdToList(nodeList, id)
    nextTick(() => {
        if (node && modelEditRef?.value?.autoSelectNode) {
            modelEditRef.value.autoSelectNode(node)
        }
    })
}

/**
 * 选中当前节点并获取当前节点的信息, 并高亮当前节点
 */
function selectCurrentNode(evt: { id: string; getNodeInfo: Function }) {
    const { id, getNodeInfo } = evt
    const nodeList = defaultPerspInfo.value.nodeList
    const node = getNodeInfoByIdToList(nodeList, id)
    if (node) {
        getNodeInfo(node)
        modelViewRef.value.selectModelNode(id)
    }
}

/**
 * 进入放置模式
 * @param info 选中的信息
 */
function enterPlacementModeHandle(info: any) {
    placementMode.value = true
    modelViewRef.value.enterPlaceMode(info)
}

/**
 * 取消放置模式
 */
function cancelPlacementModeHandle() {
    placementMode.value = false
    modelEditRef.value.cancelHandelEditMode()
    modelViewRef.value.exitPlaceMode()
}

/**
 * 更新节点信息
 * @param evt attr: 属性名 value: 属性值 id: 唯一id
 */
function updateNodehandle(
    evt: { attr: string; value: any; id: string },
    list: any[] = defaultPerspInfo.value.nodeList
) {
    const { attr, value, id } = evt
    const node = getNodeInfoByIdToList(list, id)
    if (!node) return
    const sceneNode = node.sceneNodeData
    sceneNode[attr] = value
    switch (attr) {
        case 'isEnabled':
            modelViewRef.value.setNodeEnable(id, value)
            break
        case 'isVisible':
            modelViewRef.value.setNodeVisible(id, value)
            break
        case 'visibility':
            modelViewRef.value.setNodeOpacity(id, value)
            break
        case 'position':
            modelViewRef.value.setNodePos(id, value)
            break
        case 'rotation':
            modelViewRef.value.setNodeRotation(id, value)
            break
        case 'scaling':
            modelViewRef.value.setNodeScale(id, value)
            break
        case 'parentId':
            {
                // 将节点移动到新的父节点
                modelViewRef.value.moveNodeToNewParent(id, value)
                // 更新完之后 重新选中当前节点
                const nodeList = defaultPerspInfo.value.nodeList
                const node = getNodeInfoByIdToList(nodeList, id)
                modelEditRef.value.setCurNodeInfo(node)
            }
            break
        case 'name':
            modelViewRef.value.updateNodeName(id, value)
            break
        case 'color':
            modelViewRef.value.setNodeMaterialColor(id, value)
            break
        case 'texture':
            // 设置节点的材质
            modelViewRef.value.setNodeTexture(id, value)
            break
        default:
            break
    }
}

/**
 * 控制节点的gizmo 是否显示
 * @param evt
 */
function setControlVisible(evt) {
    const { id, attr, status } = evt
    modelViewRef.value.setNodeControl(id, attr, status)
}

/**
 * 修改当前节点的位置属性 同步到页面上
 */
function updateNodeInfoHandle(evt: { id: string; info: any }) {
    const { id, info } = evt
    const nodeList = defaultPerspInfo.value.nodeList
    const node = getNodeInfoByIdToList(nodeList, id)
    if (node) {
        node.sceneNodeData.position = info.position
        node.sceneNodeData.rotation = info.rotation
        node.sceneNodeData.scaling = info.scaling
        modelEditRef.value.setCurNodeInfo(node)
    }
}

/**
 * 添加节点到树结构
 * @param evt
 */
function addNodeToTreeHandle(_evt: { parentId: string; currentInfo: any; isSelected: boolean }) {
    const { parentId, currentInfo, isSelected = false } = _evt
    const sceneNodeData = {
        name: currentInfo.name,
        id: currentInfo.id,
        uniqueId: currentInfo.uniqueId,
        category: currentInfo.getClassName(),
        isEnabled: modelViewRef.value.nodeIsEnabled(currentInfo.id), // 禁用
        isVisible: modelViewRef.value.nodeIsVisible(currentInfo.id), // 可见性
        visibility: modelViewRef.value.getNodeOpacity(currentInfo.id), // 透明度
        position: modelViewRef.value.getNodePosInfo(currentInfo.id),
        rotation: modelViewRef.value.getNodeRotationInfo(currentInfo.id),
        scaling: modelViewRef.value.getNodeScaleInfo(currentInfo.id),
        isCustomNode: currentInfo.metadata?.isCustomNode || false, // 是否自定义节点
        customNodeInfo: currentInfo.metadata?.customNodeInfo || {},
        desc: currentInfo.metadata?.desc || '',
        tag: currentInfo.metadata?.tag || '',
        parentId: parentId,
        nodeType: currentInfo.metadata?.nodeType || 'defaultNode',
        color: currentInfo.metadata?.color || '',
        texture: currentInfo.metadata?.texture || ''
    }
    const nodeInfo = {
        label: currentInfo.name,
        value: currentInfo.id,
        sceneNodeData
    }

    defaultPerspInfo.value.nodeList.push(nodeInfo)
    // 选中 该节点
    // 更新完之后 重新选中当前节点
    // const nodeList = defaultPerspInfo.value.nodeList
    // const node = getNodeInfoByIdToList(nodeList, currentInfo.id)
    // modelEditRef.value.handleNodeClick(node)
    nextTick(() => {
        if (isSelected && modelEditRef?.value?.autoSelectNode) {
            modelEditRef.value.autoSelectNode(nodeInfo)
        }
    })
}

/**
 * 保存配置
 */
async function onSave() {
    return new Promise(resolve => {
        const config = cloneDeep(props.config)
        config.defaultPerspConfig = cloneDeep(defaultPerspInfo.value)
        config.perspectiveConfig = cloneDeep(perspectiveData.value)
        config.eventListMap = Object.fromEntries(cloneDeep(eventListMap))
        config.statusListMap = Object.fromEntries(cloneDeep(statusListMap))
        uploadCompressedJsonToOSS(config, props.dashboardId, props.panelId).then(url => {
            resolve(url)
        })
    })
}

/**
 * 删除节点
 */
async function deleteNodeHandle(id: string) {
    const index = defaultPerspInfo.value.nodeList.findIndex(item => item.sceneNodeData.id === id)
    if (index > -1) {
        const node = defaultPerspInfo.value.nodeList[index]
        const isCustomNode = node.sceneNodeData.isCustomNode
        if (isCustomNode) {
            const customNodeCategory = node.sceneNodeData.customNodeInfo.customNodeCategory
            if (customNodeCategory === 'GUI') {
                await modelViewRef.value.deleteGUINode(id)
            } else {
                await modelViewRef.value.deleteNode(id, false)
            }
        } else {
            await modelViewRef.value.deleteNode(id, false)
        }
        defaultPerspInfo.value.nodeList.splice(index, 1)
    }
}

/**
 * 添加视角
 */
function createPerspectiveHandle(evt: { name: string; id: string }) {
    const { name, id } = evt
    const cameraData = modelViewRef.value.createCamera(name, id) as PerspectiveDataType
    const perspData = cloneDeep(perspectiveData.value)
    perspData.list.push({
        id: id,
        isMainPersp: false,
        perspectiveData: cameraData,
        codeStr: {
            enterCodeStr: '',
            exitCodeStr: ''
        }, // 编码器的字符串
        nodeList: cloneDeep(defaultPerspInfo.value.nodeList),
        eventList: []
    })
    perspectiveData.value = perspData
    nextTick(() => {
        modelPerspectiveRef.value.selectPerspective(id)
    })
}

/**
 * 应用视角
 */
function applyPerspectiveHandle(data: any) {
    modelViewRef.value.applyCameraView(data)
    curPerspId.value = data.id
}

/**
 * 生成不重复的复制名称
 * @param originalName 原始名称
 * @param nameList 已存在的名称列表
 * @returns 新的不重复名称
 */
function generateCopyName(originalName: string, nameList: string[]): string {
    let baseName = originalName
    let newName = ''
    let copyCount = 1

    // 检查原名称是否已经包含(copy)或(copy数字)
    const copyRegex = /\(copy(\d*)\)$/
    const match = baseName.match(copyRegex)

    if (match) {
        // 如果原名称已经包含(copy)或(copy数字)
        // 提取基础名称（不包含copy部分）
        baseName = baseName.replace(copyRegex, '')

        // 如果有数字，则从该数字开始递增
        if (match[1]) {
            copyCount = parseInt(match[1]) + 1
        }
    }

    // 生成新名称
    newName = `${baseName}(copy${copyCount > 1 ? copyCount : ''})`

    // 检查是否已存在相同名称
    while (nameList.includes(newName)) {
        copyCount++
        newName = `${baseName}(copy${copyCount})`
    }

    return newName
}

/**
 * 复制视角
 * @param id
 */
function copyPerspectiveHandle(id: string) {
    const perspData = cloneDeep(perspectiveData.value)
    const persp = perspData.list.find(item => item.id === id)
    if (!persp) return

    const newId = uuidv4()

    // 获取所有现有视角名称
    const existingNames = perspData.list.map(item => item.perspectiveData.name)
    // 生成新的不重复名称
    const newName = generateCopyName(persp.perspectiveData.name, existingNames)

    perspData.list.push({
        id: newId,
        isMainPersp: false,
        perspectiveData: { ...cloneDeep(persp.perspectiveData), name: newName, id: newId },
        nodeList: cloneDeep(persp.nodeList),
        codeStr: {
            enterCodeStr: '',
            exitCodeStr: ''
        }, // 编码器的字符串
        eventList: cloneDeep(persp.eventList)
    })
    perspectiveData.value = perspData

    nextTick(() => {
        modelPerspectiveRef.value.selectPerspective(newId)
    })
}

/**
 * 删除视角
 * @param id
 */
function deletePerspectiveHandle(id: string) {
    const perspData = cloneDeep(perspectiveData.value)
    const index = perspData.list.findIndex(item => item.id === id)
    if (index !== -1) {
        perspData.list.splice(index, 1)
        perspectiveData.value = perspData
    }
}

/**
 * 操作类型切换 模型编辑 / 视角切换
 */
function operationTypeChangeHandle(e) {
    // 切换的时候清空所有的边框效果
    if (e === 'edit') {
        // 如果是编辑模式 那么 切换到 默认视角
        modelViewRef.value.applyCameraView({
            perpData: cloneDeep(modelPerspectiveRef.value.curPerspDataCopy),
            curData: cloneDeep(defaultPerspInfo.value)
        })
        modelViewRef.value.makeAllMeshesSelectable()
    } else {
        modelViewRef.value.closeMeshSelectable()
        const carmerId = defaultPerspInfo.value.perspectiveData.id
        // 保存默认视角的视角信息
        const cameraInfo = modelViewRef.value.getActiveCameraInfo()
        cameraInfo.id = carmerId
        defaultPerspInfo.value.perspectiveData = cameraInfo
        nextTick(() => {
            modelPerspectiveRef.value.curPerspDataCopy = {
                perspectiveData: cloneDeep(defaultPerspInfo.value.perspectiveData),
                codeStr: cloneDeep(defaultPerspInfo.value.codeStr) // 编码器的字符串
            }
        })
    }
}

function updatePerspectiveHandle(data: any) {
    const { attr, val, id } = data
    const perspData = cloneDeep(perspectiveData.value)
    const persp = perspData.list.find(item => item.id === id)
    if (!persp) return
    persp.perspectiveData[attr] = val

    switch (attr) {
        case 'name':
            modelViewRef.value.updateNodeName(id, val)
            break
        case 'minZ':
            modelViewRef.value.setCameraMinZ(id, val)
            break
        case 'maxZ':
            modelViewRef.value.setCameraMaxZ(id, val)
            break
        case 'autoRotateData':
            modelViewRef.value.setCameraAutoRotate(id, val)
            break
        case 'target':
            modelViewRef.value.setCameraTarget(id, val)
            break
        case 'position':
            modelViewRef.value.setCameraPosition(id, val)
            break
        case 'angularSensibility':
            modelViewRef.value.setCameraAngularSensibility(id, val)
            break
        case 'betaLimit':
            modelViewRef.value.setCameraBetaLimit(id, val)
            break
        case 'alphaLimit':
            modelViewRef.value.setCameraAlphaLimit(id, val)
            break
        case 'radiusLimit':
            // modelViewRef.value.setCameraRadiusLimit(id, val)
            break
        case 'lowerTargetYLimit':
            // modelViewRef.value.setCameraLowerTargetYLimit(id, val)
            break
        case 'panningSensibility':
            modelViewRef.value.setCameraPanningSensibility(id, val)
            break
        case 'wheelPrecision':
            modelViewRef.value.setCameraWheelPrecision(id, val)
            break
        default:
            break
    }
    perspectiveData.value = perspData
}

function updateMainPerspHandle(data: { id: string; val: boolean }) {
    const { val, id } = data
    const perspData = cloneDeep(perspectiveData.value)
    perspData.list.forEach(item => {
        if (item.id === id) {
            item.isMainPersp = val
        } else {
            item.isMainPersp = false
        }
    })
    perspectiveData.value = perspData
}

/**
 * 更新视角节点信息
 */
function updatePerspNodeInfoHandle(data) {
    const { id, attr, val, prespId } = data
    const perspData = cloneDeep(perspectiveData.value)
    const persp = perspData.list.find(item => item.id === prespId)
    if (!persp) return
    const list = cloneDeep(persp.nodeList)
    const node = list.find(item => item.sceneNodeData.id === id)
    if (!node) return
    node.sceneNodeData[attr] = val
    updateNodehandle({ attr, id, value: val }, list)
    persp.nodeList = list
    perspectiveData.value = perspData
}

function getActiveCameraPositionAndTargetHandel(data: { id: string; cb: Function }) {
    const { id, cb } = data
    const cameraData = modelViewRef.value.getActiveCameraPositionAndTarget()
    const { position, target } = cameraData
    const perspData = cloneDeep(perspectiveData.value)
    const persp = perspData.list.find(item => item.id === id)
    if (!persp) return
    persp.perspectiveData.position = {
        x: position.x,
        y: position.y,
        z: position.z
    }
    persp.perspectiveData.target = {
        x: target.x,
        y: target.y,
        z: target.z
    }
    cb(cameraData)
    perspectiveData.value = perspData
}

function updatePerspGroupHandle(groupData: any) {
    const perspData = cloneDeep(perspectiveData.value)
    perspData.group = groupData
    perspectiveData.value = perspData
}

/**
 * 更新平面标签信息
 */
function updatePlaneLabelInfoHandle(infoData: any) {
    modelViewRef.value.updatePlan(
        infoData.nodeId,
        infoData.contentDataList,
        infoData.contentOptions,
        infoData.nodeSceneInfo
    )
}

/**
 * 更新视角的事件列表
 */
function updateEventListHandle(data) {
    const perspData = cloneDeep(perspectiveData.value)
    const persp = perspData.list.find(item => item.id === data.id)
    persp.eventList = data.eventList
    perspectiveData.value = perspData
}

/**
 * 创建默认的视角
 */
function createDefaultPerspectiveHandle(evt: {
    cameraInfo: PerspectiveDataType
    rootNode: Node[]
    codeStr: CodeStrType
}) {
    const { cameraInfo, rootNode } = evt
    const nodeTree = parseNodeTree(rootNode, '0')
    defaultPerspInfo.value.perspectiveData = cameraInfo
    defaultPerspInfo.value.nodeList = treeToList(cloneDeep(nodeTree))
    defaultPerspInfo.value.codeStr = evt.codeStr
}

/**
 * 更新指定视角 的 节点列表
 * 将 id 对应的 视角 的 节点列表 和 默认视角的节点列表 做对比
 * 将 默认视角节点列表中 有 而 该视角节点列表中没有的节点 添加到该视角节点列表中
 * 删除 该视角节点列表中 有而 默认视角节点列表中没有的节点
 */
function refreshNodeListHandle(id: string) {
    const perspData = cloneDeep(perspectiveData.value)
    const persp = perspData.list.find(item => item.id === id)
    if (!persp) return

    // 默认视角节点列表
    const defaultList = defaultPerspInfo.value.nodeList
    // 当前视角节点列表
    const curList = persp.nodeList

    // 以 id 为主键做对比
    const defaultIds = defaultList.map(item => item.sceneNodeData.id)
    const curIds = curList.map(item => item.sceneNodeData.id)

    // 需要添加的节点（在默认视角有但当前没有）
    // 这里对每个节点做深拷贝，避免引用同一对象
    const toAdd = defaultList
        .filter(item => !curIds.includes(item.sceneNodeData.id))
        .map(item => cloneDeep(item))
    // 需要删除的节点（在当前有但默认没有）
    const toRemoveIds = curIds.filter(id => !defaultIds.includes(id))

    // 添加
    persp.nodeList.push(...toAdd)
    // 删除
    persp.nodeList = persp.nodeList.filter(item => !toRemoveIds.includes(item.sceneNodeData.id))

    // 我需要将默认视角里面节点的 sceneNodeData.name sceneNode.desc sceneNodeData.tag sceneNodeData.parentId 同步到当前视角
    // 遍历当前视角节点列表
    persp.nodeList.forEach(item => {
        // 找到默认视角节点列表中对应的节点
        const defaultNode = defaultList.find(
            node => node.sceneNodeData.id === item.sceneNodeData.id
        )
        if (defaultNode) {
            // 更新当前视角节点的 name desc tag parentId
            item.sceneNodeData.name = defaultNode.sceneNodeData.name
            item.sceneNodeData.category = defaultNode.sceneNodeData.category
            item.sceneNodeData.desc = defaultNode.sceneNodeData.desc
            item.sceneNodeData.tag = defaultNode.sceneNodeData.tag
            item.sceneNodeData.parentId = defaultNode.sceneNodeData.parentId
            item.sceneNodeData.position = defaultNode.sceneNodeData.position
            item.sceneNodeData.rotation = defaultNode.sceneNodeData.rotation
            item.sceneNodeData.scaling = defaultNode.sceneNodeData.scaling
            item.sceneNodeData.customNodeInfo = defaultNode.sceneNodeData.customNodeInfo
        }
    })

    // 更新数据
    perspectiveData.value = perspData
    // 更新完之后 重新 渲染一下 模型
    // modelViewRef.value.initNodeInfo(persp.nodeList)
    nextTick(() => {
        modelPerspectiveRef.value.selectPerspective(id)
    })
}

/**
 * 更新事件Map 的方法
 */
function updateEventMapHandle(e: { id: string; eventList: EventItem[] }) {
    const { id, eventList } = e
    eventListMap.set(id, eventList)
}

/**
 * 打开代码编辑器
 * @param code // 代码字符串
 * @param id // 视角id
 */
function openCodeEditorHandle(evt: { name: string; id?: string }) {
    const { name, id = '' } = evt
    let perspData = null
    if (id) {
        // 如果传入id了 那么 就表示 有置顶视角
        perspData = perspectiveData.value.list.find(item => item.id === id)
    } else {
        // 如果没有传入id 那么 就表示 打开的是 默认视角的 编码器
        perspData = defaultPerspInfo.value
    }
    if (!perspData) return
    codeEditorRef.value.openDialog({
        codeStr: perspData.codeStr,
        title: name,
        okCb: (codeStr: CodeStrType) => {
            if (codeStr.enterCodeStr) {
                // 执行外部方法 执行 代码字符串 里面的 方法 并 传递参数
                modelViewRef.value.executeExternalMethod(codeStr.enterCodeStr)
            }
            perspData.codeStr = codeStr
        },
        cancelCb: () => {}
    })
}

defineExpose({
    onSave
})
</script>
<style lang="scss">
.operation-type-segmented {
    background: rgba(255, 255, 255, 0.5);
    border-radius: 8px;
    backdrop-filter: blur(10px);
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);

    .el-segmented__item-label {
        font-family: AlibabaPuHuiTi_2_55_Regular;
        font-size: 12px;
        color: #ffffff;
    }
}

.placement-tip {
    width: 306px;
    height: 74px;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 14px;
    border: 1px solid rgba(255, 255, 255, 0.7);
    backdrop-filter: blur(10px);

    font-family: AlibabaPuHuiTi_2_55_Regular;
    font-size: 26px;
    color: #ffffff;
    line-height: 37px;
    text-shadow: 0px 1px 3px rgba(0, 0, 0, 0.5);
    text-align: center;
    font-style: normal;
    line-height: 74px;
}
</style>
