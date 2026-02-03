<template>
    <div class="persp-list">
        <el-segmented class="w-100% info-group" block v-model="opType" :options="PerspeTypeOptions">
            <template #default="scope">
                {{ t(scope.item['label']) }}
            </template>
        </el-segmented>
        <!-- 列表内容 操作区域 -->
        <div class="list-content" v-show="opType === 'list'">
            <VueDraggable
                class="draggable-list"
                ref="el"
                v-model="perspectiveList"
                :animation="150"
                ghostClass="ghost"
            >
                <div
                    v-for="item in perspectiveList"
                    :key="item.id"
                    class="persp-list-item"
                    :class="{
                        'select-item': currentPerspective && currentPerspective.id === item.id
                    }"
                    @click="selectPerspective(item.id)"
                >
                    <div>{{ item.perspectiveData.name }}</div>
                    <div class="list-item-operate">
                        <i
                            v-if="item.isMainPersp"
                            class="iconfont icon-zhushijiao color-#4166FF"
                        ></i>
                        <a-popover
                            placement="rightTop"
                            overlayClassName="persp-popover"
                            :overlayInnerStyle="{ padding: '5px' }"
                            trigger="hover"
                        >
                            <template #content>
                                <div class="node-menu">
                                    <div class="menu-item" @click="deletePersp($event, item.id)">
                                        <div class="menu-font">
                                            {{ t('delete', true) }}
                                        </div>
                                    </div>
                                    <div class="menu-item" @click="copyPersp($event, item.id)">
                                        <div class="menu-font">
                                            {{ t('copy', true) }}
                                        </div>
                                    </div>
                                    <div class="menu-item" @click="setMainPersp($event, item.id)">
                                        <div class="menu-font">
                                            <span v-if="!item.isMainPersp">{{
                                                t('setAsTheMainPerspective', true)
                                            }}</span>
                                            <span v-else>{{
                                                t('cancelTheMainPerspective', true)
                                            }}</span>
                                        </div>
                                    </div>

                                    <div
                                        class="menu-item"
                                        @click="openCodeEditorHandle($event, item)"
                                    >
                                        <div class="menu-font">
                                            {{ t('encoder', true) }}
                                        </div>
                                    </div>
                                </div>
                            </template>
                            <i class="iconfont icon-gengduo"></i>
                        </a-popover>
                    </div>
                </div>
            </VueDraggable>
            <a-button class="add-persp-btn" type="dashed" @click="addPerspective">
                <template #icon>
                    <PlusOutlined />
                </template>
                {{ t('addPerspective') }}
            </a-button>
        </div>
        <!-- 视角组 操作区域 -->
        <div class="group-content" v-show="opType === 'group'">
            <div class="group-list">
                <div class="mb-10px" v-for="(group, index) in perspectiveGroup" :key="group.id">
                    <div class="w-100% flex justify-between pl-8px pr-8px mb-5px">
                        <div
                            class="group-name"
                            v-if="!group.isEditing"
                            @click="startEditGroupName(group)"
                        >
                            {{ group.name }}
                        </div>
                        <input
                            v-else
                            ref="groupNameInput"
                            v-model="group.name"
                            class="group-name-input"
                            @blur="finishEditGroupName(group)"
                            @keyup.enter="finishEditGroupName(group)"
                        />
                        <div class="group-item-operate">
                            <i
                                v-if="group.isMainPerspGroup"
                                class="iconfont icon-zhushijiao flex items-center color-#4166FF cursor-pointer"
                            ></i>
                            <!-- <i class="iconfont icon-shijiaozushezhi cursor-pointer"></i> -->
                            <a-popover
                                placement="rightTop"
                                overlayClassName="persp-popover"
                                :overlayInnerStyle="{ padding: '5px' }"
                                trigger="hover"
                            >
                                <template #content>
                                    <div class="node-menu" @click="startEditGroupName(group)">
                                        <div class="menu-item">
                                            <div class="menu-font">
                                                {{ t('editName', true) }}
                                            </div>
                                        </div>
                                        <div
                                            class="menu-item"
                                            @click="removeGroup($event, group.id)"
                                        >
                                            <div class="menu-font">
                                                {{ t('delete', true) }}
                                            </div>
                                        </div>
                                        <div
                                            class="menu-item"
                                            @click="setMainPerspGroup($event, group.id)"
                                        >
                                            <div class="menu-font">
                                                <span v-if="!group.isMainPerspGroup">{{
                                                    t('setAsTheMainPerspective', true)
                                                }}</span>
                                                <span v-else>{{
                                                    t('cancelTheMainPerspective', true)
                                                }}</span>
                                            </div>
                                        </div>
                                    </div>
                                </template>
                                <i class="iconfont icon-gengduo cursor-pointer"></i>
                            </a-popover>
                        </div>
                    </div>
                    <div class="persp-group-tree">
                        <el-tree
                            :ref="el => (treeRefs[index] = el)"
                            :key="`treeRef${group.id}`"
                            style="max-width: 600px"
                            :data="group.groupData"
                            :props="defaultProps"
                            :highlight-current="true"
                            draggable
                            default-expand-all
                            node-key="id"
                            :expand-on-click-node="false"
                            @node-drop="nodeDropGropHandle"
                            @node-click="selectGroupOfPerspective($event, index)"
                        >
                            <template #default="{ data }">
                                <div class="custom-tree-node">
                                    <div class="tree-cus-node-label">
                                        {{ getCurPerspName(data.id) }}
                                    </div>
                                    <div class="flex gap-8px">
                                        <i
                                            class="iconfont icon-tianjia cursor-pointer"
                                            @click="addChildPerspOfGroup($event, data)"
                                        ></i>
                                        <i
                                            class="iconfont icon-shanchu cursor-pointer"
                                            @click="removePerspOfGroup($event, data.id)"
                                        ></i>
                                    </div>
                                </div>
                            </template>
                        </el-tree>
                    </div>
                </div>
            </div>
            <a-button class="add-persp-group-btn" type="dashed" @click="addPerspectiveGroup">
                <template #icon>
                    <PlusOutlined />
                </template>
                {{ t('addPerspectiveGroup') }}
            </a-button>
        </div>
    </div>
    <div v-if="currentPerspective?.id" class="cur-persp">
        <el-segmented class="w-100% info-group" block v-model="editType" :options="editTypeOptions">
            <template #default="scope">
                {{ t(scope.item['label']) }}
            </template>
        </el-segmented>
        <!-- 视角信息 -->
        <div v-show="editType === 'perspInfo'" class="flex-auto overflow-overlay">
            <PerspInfo
                ref="perspInfoRef"
                :curPersp="currentPerspective"
                @changePerspInfo="updateCurInfoHandle"
                @getCurPositionAndTarget="getCurPositionAndTargetHandle"
            />
        </div>
        <!-- 模型管理 -->
        <div v-show="editType === 'modelManagement'">
            <PerspNodeInfo
                ref="perspNodeInfoRef"
                :nodeList="currentPerspective.nodeList"
                @updateNodeInfo="updatePerspNodeInfoHandle"
                @refreshNodeList="refreshNodeListHandle"
            />
        </div>

        <div v-show="editType === 'event'" class="flex-auto overflow-overlay">
            <ModelEvent
                :curPersp="currentPerspective"
                :panelId="panelId"
                @update-event-list="updateEventHandle"
            />
        </div>
    </div>

    <!-- 添加视角组弹窗 -->
    <AddPerspGroupDialog ref="addPerspGroupDialogRef" />

    <!-- 添加视角弹窗 -->
    <AddPerspDialog ref="addPerspDialogRef" />
</template>

<script setup lang="ts">
import { useI18n } from '@/toolkit/translate'
import {
    CodeStrType,
    EventItem,
    PerspectiveDataType,
    PerspectiveGroup,
    PerspectiveList,
    PerspGroup
} from './modelTypes'
import { v4 as uuidv4 } from 'uuid'
import { PlusOutlined } from '@ant-design/icons-vue'
import { VueDraggable } from 'vue-draggable-plus'
import { cloneDeep } from 'lodash'
import PerspInfo from './PerspInfo.vue'
import PerspNodeInfo from './PerspNodeInfo.vue'
import { getNodeInfoByIdToList } from './utils'
import AddPerspGroupDialog from './AddPerspGroupDialog.vue'
import AddPerspDialog from './AddPerspDialog.vue'
import ModelEvent from './ModelPerspEvent.vue'

const props = defineProps<{
    perspConfig: {
        list: PerspectiveList[]
        group: any[]
    }
    panelId: string
}>()

const emit = defineEmits<{
    (e: 'createPersp', evt: { name: string; id: string }): void
    (
        e: 'applyPersp',
        evt: {
            curData: PerspectiveList
            prepData: {
                perspectiveData: PerspectiveDataType
                codeStr: CodeStrType // 编码器的字符串
            }
        }
    ): void
    (e: 'copyPersp', id: string): void // 复制视角
    (e: 'deletePersp', id: string): void // 删除视角
    (e: 'updatePersp', data: { attr: string; val: any; id: string }): void
    (e: 'updateMainPersp', data: { id: string; val: boolean })
    (e: 'updatePerspNodeInfo', data: { attr: string; val: any; id: string; prespId: string }): void
    (e: 'getActiveCameraPositionAndTarget', data: { id: string; cb: Function }): void
    (e: 'updatePerspGroup', group: any[]): void
    (e: 'updateEventList', data: { id: string; eventList: EventItem[] }): void
    (e: 'refreshNodeList', perspId: string): void
    (e: 'openCodeEditor', evt: { id: string; name: string })
}>()

const { t } = useI18n()
const perspNodeInfoRef = ref()

const defaultProps = {
    children: 'children',
    label: 'name'
}

// 新增视角组 弹窗 实例
const addPerspGroupDialogRef = ref()

// 添加视角 弹窗 实例
const addPerspDialogRef = ref()

const PerspeTypeOptions = [
    {
        value: 'list',
        label: 'perspectiveList'
    },
    {
        value: 'group',
        label: 'perspectiveGroup'
    }
]

const editTypeOptions = reactive([
    {
        value: 'perspInfo',
        label: 'perspectiveInfo'
    },
    {
        value: 'modelManagement',
        label: 'modelManagement'
    },
    {
        value: 'event',
        label: 'eventManagement'
    }
])
const editType = ref('perspInfo')

// 视角类型 / 列表 / 分组
const opType = ref('list')

// 视角列表
const perspectiveList = ref<PerspectiveList[]>([])

// 视角组
const perspectiveGroup = ref<PerspectiveGroup[]>([])

// 当前选中的视角
const currentPerspective = ref<PerspectiveList>()
// 当前视角的数据 用作内部外部 使用 编码器,不影响实际其他数据
const curPerspDataCopy = ref<{
    perspectiveData: PerspectiveDataType
    codeStr: CodeStrType // 编码器的字符串
}>()
// 树节点的ref
const treeRefs = ref([])
watch(
    () => props.perspConfig,
    newVal => {
        // 初始化视角列表
        perspectiveList.value = cloneDeep(newVal.list)
        perspectiveGroup.value = cloneDeep(newVal.group)
    },
    {
        immediate: true
    }
)
/**
 * 添加视角
 */
function addPerspective() {
    emit('createPersp', {
        name: `${t('perspective')}${perspectiveList.value.length + 1}`,
        id: uuidv4()
    })
}

/**
 * 选中视角 并且还原该视角
 */
function selectPerspective(id: string) {
    // 存储上一个视角
    const prepData = cloneDeep(curPerspDataCopy.value)
    const item = perspectiveList.value.find(item => item.id === id)
    if (item) {
        currentPerspective.value = item
        curPerspDataCopy.value = {
            perspectiveData: cloneDeep(item.perspectiveData),
            codeStr: cloneDeep(item.codeStr)
        }
        // 应用该视角
        emit('applyPersp', { curData: item, prepData })
    }
    nextTick(() => {
        // 这里可以添加高亮逻辑，例如滚动到该节点或设置当前选中节点
        const element = document.querySelector('.list-content .select-item')
        if (element) {
            element.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            })
        }
    })
    perspNodeInfoRef.value?.resetTreeSelection()
}

/**
 * 选中视角 并且还原该视角
 */
function selectGroupOfPerspective(evt: any, treeRefIndex: number) {
    const prepData = cloneDeep(curPerspDataCopy.value)
    const item = perspectiveList.value.find(item => item.id === evt.id)
    if (item) {
        currentPerspective.value = item
        curPerspDataCopy.value = {
            perspectiveData: cloneDeep(item.perspectiveData),
            codeStr: cloneDeep(item.codeStr)
        }
        // 应用该视角
        emit('applyPersp', { curData: item, prepData })
    }
    nextTick(() => {
        // 这里可以添加高亮逻辑，例如滚动到该节点或设置当前选中节点
        const element = document.querySelector('.list-content .select-item')
        if (element) {
            element.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            })
        }
    })
    perspNodeInfoRef.value?.resetTreeSelection()

    // 设置其他树的选中状态为null
    treeRefs.value.forEach((item, index) => {
        if (index !== treeRefIndex) {
            item.setCurrentKey(null)
        }
    })
}

/**
 * 复制视角
 * @param id
 */
function copyPersp(event: any, id: string) {
    // 阻止事件冒泡
    event.stopPropagation()
    emit('copyPersp', id)
}

/**
 * 删除视角
 * @param id
 */
function deletePersp(event: any, id: string) {
    // 阻止事件冒泡
    event.stopPropagation()
    emit('deletePersp', id)
}

function openCodeEditorHandle(event: any, perspData: PerspectiveList) {
    event.stopPropagation()
    const id = perspData.id
    const name = perspData.perspectiveData.name
    emit('openCodeEditor', {
        id,
        name
    })
}

/**
 * 更新当前视角信息
 */
function updateCurInfoHandle(data: { attr: string; val: any; id: string }) {
    emit('updatePersp', data)
}

/**
 * 设置为主视角
 */
function setMainPersp(event: any, id: string) {
    // 阻止事件冒泡
    event.stopPropagation()
    const curPersp = perspectiveList.value.find(item => item.id === id)
    if (curPersp) {
        emit('updateMainPersp', { id, val: !curPersp.isMainPersp })
    }
}

/**
 * 更新当前视角的 当前选中的 节点的 信息
 */
function updatePerspNodeInfoHandle(data: { attr: string; val: any; id: string }) {
    const { id, attr, val } = data
    const list = cloneDeep(currentPerspective.value.nodeList)
    const node = getNodeInfoByIdToList(list, id)
    if (node?.sceneNodeData) {
        node.sceneNodeData[attr] = val
    }
    currentPerspective.value.nodeList = list
    emit('updatePerspNodeInfo', { prespId: currentPerspective.value.id, attr, val, id })
}

/**
 * 判断节点能否被拖拽
 */
// function allowDrop() {}

/**
 * 判断节点能否放置到某个位置
 */
// function allowDrag() {}

/**
 * 添加视角组
 */
function addPerspectiveGroup() {
    addPerspGroupDialogRef.value?.openDialog({
        sourceData: perspectiveList.value,
        okCb: (data: any) => {
            // 处理添加视角组的逻辑
            perspectiveGroup.value.push({
                id: uuidv4(),
                name: data.name,
                isMainPerspGroup: false,
                groupData: [
                    {
                        id: data.perspId,
                        parentId: '',
                        children: []
                    }
                ]
            })
            emit('updatePerspGroup', cloneDeep(perspectiveGroup.value))
        }
    })
}

/**
 * 添加视角到视角组
 */
function addChildPerspOfGroup(event: any, persNode: PerspGroup) {
    // 阻止事件冒泡
    event.stopPropagation()
    addPerspDialogRef.value?.openDialog({
        sourceData: perspectiveList.value.filter(item => item.id !== persNode.id),
        okCb: (data: any) => {
            const childs = data.map(item => {
                return {
                    id: item.id,
                    parentId: persNode.id,
                    children: []
                }
            })
            persNode.children.push(...childs)
            emit('updatePerspGroup', cloneDeep(perspectiveGroup.value))
        }
    })
}

/**
 * 从视角组中删除视角
 * @param event 事件对象
 * @param id 要删除的视角ID
 */
function removePerspOfGroup(event: any, id: string) {
    // 阻止事件冒泡
    event.stopPropagation()

    // 遍历所有视角组
    for (const group of perspectiveGroup.value) {
        // 递归查找并删除指定ID的节点
        const removeNodeById = (nodes: PerspGroup[]): boolean => {
            for (let i = 0; i < nodes.length; i++) {
                if (nodes[i].id === id) {
                    // 找到匹配的节点，从数组中删除
                    nodes.splice(i, 1)
                    return true
                }

                // 递归检查子节点
                if (nodes[i].children && nodes[i].children.length > 0) {
                    if (removeNodeById(nodes[i].children)) {
                        return true
                    }
                }
            }
            return false
        }

        // 对当前组的数据执行删除操作
        if (removeNodeById(group.groupData)) {
            // 如果组内没有节点了，可以选择删除整个组
            if (group.groupData.length === 0) {
                const index = perspectiveGroup.value.findIndex(g => g.id === group.id)
                if (index !== -1) {
                    perspectiveGroup.value.splice(index, 1)
                }
            }
            break
        }
    }
    emit('updatePerspGroup', cloneDeep(perspectiveGroup.value))
}

/**
 * 获取当前视角的当前选中的节点的位置和目标位置
 */
function getCurPositionAndTargetHandle(data: any) {
    emit('getActiveCameraPositionAndTarget', data)
}

function removeGroup(event: any, id: string) {
    // 阻止事件冒泡
    event.stopPropagation()
    const index = perspectiveGroup.value.findIndex(item => item.id === id)
    if (index !== -1) {
        perspectiveGroup.value.splice(index, 1)
    }
    emit('updatePerspGroup', cloneDeep(perspectiveGroup.value))
}

/**
 * 获取当前视角的名称
 */
function getCurPerspName(id: string) {
    let name = ''
    const perspInfo = perspectiveList.value.find(persp => persp.id === id)
    if (perspInfo?.perspectiveData?.name) {
        name = perspInfo.perspectiveData.name
    }
    return name
}

/**
 * 拖拽结束时 更新视角组
 */
function nodeDropGropHandle(_event: any) {
    emit('updatePerspGroup', cloneDeep(perspectiveGroup.value))
}

function setMainPerspGroup(event: any, id: string) {
    // 阻止事件冒泡
    event.stopPropagation()
    const curPerspGroup = perspectiveGroup.value.find(item => item.id === id)
    if (curPerspGroup) {
        curPerspGroup.isMainPerspGroup = !curPerspGroup.isMainPerspGroup
        emit('updatePerspGroup', cloneDeep(perspectiveGroup.value))
    }
}

/**
 * 开始编辑视角组名称
 * @param group 视角组对象
 */
function startEditGroupName(group) {
    // 为所有组设置 isEditing 为 false，确保一次只能编辑一个
    perspectiveGroup.value.forEach(g => {
        g.isEditing = false
    })

    // 设置当前组为编辑状态
    group.isEditing = true

    // 使用 nextTick 确保 DOM 更新后再聚焦
    nextTick(() => {
        // 找到当前正在编辑的输入框并聚焦
        const inputElements = document.querySelectorAll('.group-name-input')
        inputElements.forEach(input => {
            if (input instanceof HTMLInputElement) {
                input.focus()
                input.select() // 选中所有文本，方便用户直接替换
            }
        })
    })
}

/**
 * 完成编辑视角组名称
 * @param group 视角组对象
 */
function finishEditGroupName(group) {
    // 结束编辑状态
    group.isEditing = false

    // 更新视角组数据
    emit('updatePerspGroup', cloneDeep(perspectiveGroup.value))
}

/**
 * 更新视角的列表
 */
function updateEventHandle(data: any) {
    emit('updateEventList', data)
}

/**
 * 更新 当前节点列表
 */
function refreshNodeListHandle() {
    emit('refreshNodeList', currentPerspective.value.id)
}
defineExpose({
    selectPerspective,
    curPerspDataCopy
})
</script>
<style scoped lang="scss">
.persp-list {
    position: absolute;
    left: 23px;
    top: 108px;
    width: 306px;
    overflow: hidden;
    transition: all 0.3s ease;
    opacity: 1;
    height: calc(100% - 300px);
    padding: 18px;
    background: rgba(255, 255, 255, 0.3);
    border-radius: 14px;
    border: 1px solid rgba(255, 255, 255, 0.7);
    backdrop-filter: blur(20px);
    display: flex;
    flex-direction: column;

    .list-content {
        flex: auto;
        display: flex;
        flex-direction: column;
        margin-top: 22px;
        overflow: hidden;
        .draggable-list {
            flex: auto;
            overflow: auto;
        }
        .add-persp-btn {
            width: 100%;
            background: transparent;
            color: #000;
        }

        .persp-list-item {
            width: 100%;
            height: 26px;
            cursor: pointer;
            border-radius: 4px;
            margin-bottom: 4px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 8px;
            &.select-item {
                background: #ededed;
            }
            .list-item-operate {
                display: flex;
                gap: 6px;
            }
        }
    }
}

.cur-persp {
    position: absolute;
    right: 30px;
    top: 16px;
    padding: 15px;
    width: 400px;
    background: rgba(255, 255, 255, 0.3);
    border-radius: 14px;
    border: 1px solid rgba(255, 255, 255, 0.71);
    backdrop-filter: blur(20px);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    height: calc(100% - 32px); /* 减去顶部间距、底部控制面板高度和额外的20px间距 */
}

.persp-popover {
    .menu-item {
        /* width: 104px; */
        height: 24px;
        border-radius: 4px;
        display: flex;
        align-items: center;
        padding: 5px 12px;
        margin: 5px;
    }

    .menu-item:hover {
        background-color: #f6f6f6;
        cursor: pointer;
        display: flex;
        align-items: center;
    }

    .node-menu {
        width: 100%;
        height: 100%;
    }

    .menu-font {
        font-family:
            PingFangSC,
            PingFang SC,
            AlibabaPuHuiTi_2_55_Regular;
        font-weight: 400;
        font-size: 12px;
        color: #1b1d1f;
        line-height: 17px;
        text-align: left;
        font-style: normal;
    }
}

.group-content {
    flex: auto;
    display: flex;
    flex-direction: column;
    margin-top: 22px;
    overflow: hidden;
    .group-list {
        flex: auto;
        overflow: auto;
        .group-name {
            font-size: 12px;
            font-family: AlibabaPuHuiTi_2_55_Regular;
            font-weight: 400;
            color: #1b1d1f;
            line-height: 17px;
            cursor: pointer;
            line-height: 24px; /* 增加行高 */
            height: 24px; /* 设置固定高度 */
            display: flex;
            align-items: center; /* 垂直居中 */
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .group-name-input {
            background: transparent;
            border: 1px solid rgba(255, 255, 255, 0.5);
            border-radius: 4px;
            padding: 0 8px; /* 增加内边距 */
            color: inherit;
            font-size: inherit;
            width: 70%;
            outline: none;
            height: 24px; /* 设置固定高度 */
            line-height: 24px; /* 增加行高 */
        }

        .group-item-operate {
            display: flex;
            align-items: center; /* 垂直居中 */
            height: 24px; /* 与名称保持一致的高度 */
            gap: 8px;
        }
    }
    .add-persp-group-btn {
        width: 100%;
        background: transparent;
        color: #000;
    }
}

.persp-group-tree {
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
.persp-popover {
    &.ant-popover .ant-popover-arrow {
        display: none;
    }
}

.persp-group-tree {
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
