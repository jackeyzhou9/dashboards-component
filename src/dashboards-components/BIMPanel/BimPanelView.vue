<template>
    <div class="w-100% h-100%">
        <ModelView ref="modelViewRef" :sourceConfig="config" :isEdit="isEdit" @isLoaded="initPerspHandle"
            @triggerEvent="triggerEventListHandle" />

        <!-- 楼层导航悬浮组件 -->
        <!-- <div class="persp-group-navigator" v-if="curentGroup">
            <div class="current-persp">
                <div>{{ curentGroup.name }}</div>
            </div>
            <div class="current-list-navigator" v-if="curentGroup.children.length">
                <div class="persp-list">
                    <div
                        v-for="perspItem in curentGroup.children"
                        :key="perspItem.id"
                        class="persp-item"
                        @click="selectPersp(perspItem, curentGroup)"
                    >
                        <span>{{ perspItem.name }}</span>
                    </div>
                </div>
                <div class="persp-controls" v-if="prePersp">
                    <div class="control-item home" @click="backHonePersp()">
                        <i class="iconfont icon-shouye"></i>
                    </div>
                    <div class="control-item back" @click="backPersp()">
                        <i class="iconfont icon-fanhui"></i>
                    </div>
                </div>
            </div>
            <div class="persp-controls-2" v-if="prePersp && !curentGroup.children.length">
                <div class="control-item home" @click="backHonePersp()">
                    <i class="iconfont icon-shouye"></i>
                </div>
                <div class="control-item back" @click="backPersp()">
                    <i class="iconfont icon-fanhui"></i>
                </div>
            </div>
        </div> -->

        <!-- 楼层导航悬浮 组件  放在底部  -->
        <div class="floor-navigator" v-if="curentGroup">
            <div class="current-floor">
                <div>{{ curentGroup.name }}</div>
            </div>
            <div class="floor-list-content" v-if="curentGroup.children.length">
                <el-scrollbar class="floor-scrollbar">
                    <div class="floor-list">
                        <div v-for="perspItem in curentGroup.children" :key="perspItem.id" class="floor-item"
                            :class="{ active: perspItem.id === curentGroup.id }"
                            @click="selectPersp(perspItem, curentGroup)">
                            {{ perspItem.name }}
                        </div>
                    </div>
                </el-scrollbar>
                <div class="floor-controls" v-if="prePersp">
                    <div class="control-item home" @click="backHomePersp()">
                        <i class="iconfont icon-shouye"></i>
                    </div>
                    <div class="control-item back" @click="backPersp()">
                        <i class="iconfont icon-fanhui"></i>
                    </div>
                </div>
            </div>
            <div class="floor-controls-bottom-2" v-if="prePersp && !curentGroup.children.length">
                <div class="control-item home" @click="backHomePersp()">
                    <i class="iconfont icon-shouye"></i>
                </div>
                <div class="control-item back" @click="backPersp()">
                    <i class="iconfont icon-fanhui"></i>
                </div>
            </div>
            <div class="floor-controls-bottom-2" v-if="!isInPerspGroup">
                <div class="control-item home" @click="backDefaultPersp()">
                    <i class="iconfont icon-shouye"></i>
                </div>
            </div>
        </div>
    </div>
</template>
<script lang="ts" setup>
import { PropType } from 'vue'
import { BIMPlanOptionsType, PerspectiveConfig } from '@plugin/types'
import ModelView from './helper/ModelDisplay.vue'
import { cloneDeep } from 'lodash'
import {
    PerspectiveGroup,
    PerspectiveList,
    PerspGroup,
    EventItem,
    PerspectiveDataType,
    CodeStrType
} from './helper/modelTypes'
import { findParentNode } from './helper/utils'
import { useDashboardStore as useDashboardsStore } from '@/composables/useDashboardStore'
import { ElScrollbar } from 'element-plus'
import { useDeviceData } from '@/components/common/custom-device-select-modal/useDeviceData'
const dashboardsStore = useDashboardsStore()
const { getRemoteDeviceList, deviceData } = useDeviceData()
const modelViewRef = ref()

let oldHidePanel = []

interface CurPerspConfig {
    id: string
    name: string
    children: any[]
}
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
    }
})

// 视角配置数据
const perspectiveData = ref<PerspectiveConfig>({
    list: [],
    group: []
})

/**
 * 上一个视角
 */
const prePersp = ref<any>()

// 当前主视角组的全部内容
const mainGroup = ref<PerspectiveGroup>()
// 当前视角组
const curentGroup = ref<CurPerspConfig>()

// 默认视角
const defaultPersp = ref()

// 当前视角信息 主要用来保存当前视角的编码信息
const curPerspInfo = ref<{
    perspectiveData: PerspectiveDataType
    codeStr: CodeStrType
}>()

/**
 * 节点 的 事件 Map
 */
let eventListMap = new Map<string, EventItem[]>()
/**
 * 节点 的 状态 Map
 */
// let statusListMap = new Map<string, any>()

// 当前是否是在视角组里
const isInPerspGroup = ref(false)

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
        if (newVal?.defaultPerspConfig) {
            defaultPersp.value = cloneDeep(newVal.defaultPerspConfig) as PerspectiveList
        }
        // if (newVal?.statusListMap) {
        //     statusListMap = Object.entries(newVal.statusListMap).reduce((map, [key, value]) => {
        //         map.set(key, cloneDeep(value))
        //         return map
        //     }, new Map())
        // }
    },
    {
        immediate: true
    }
)

// 初始化的时候 进入当前视角或视角组
function initPerspHandle() {
    const perspList = perspectiveData.value.list
    const perspGroup = perspectiveData.value.group
    const mainPersp = perspList.find(item => item.isMainPersp)
    mainGroup.value = perspGroup.find(item => item.isMainPerspGroup)
    if (mainGroup.value) {
        const onePersp = mainGroup.value.groupData[0]
        switchPersp(onePersp)
        isInPerspGroup.value = true
    } else if (mainPersp) {
        nextTick(() => {
            modelViewRef.value.applyCameraView({
                curData: mainPersp,
                prepData: {
                    codeStr: null
                }
            })
            curPerspInfo.value = {
                perspectiveData: mainPersp.perspectiveData,
                codeStr: mainPersp.codeStr
            }
            togglePanel(mainPersp)
        })
        isInPerspGroup.value = false
    } else {
        // 如果既没有主视角组 也没有设置主视角 那么 显示 默认视角
        if (defaultPersp.value) {
            nextTick(() => {
                modelViewRef.value.applyCameraView({
                    curData: defaultPersp.value,
                    prepData: {
                        codeStr: null
                    }
                })
                curPerspInfo.value = {
                    perspectiveData: defaultPersp.value.perspectiveData,
                    codeStr: defaultPersp.value.codeStr
                }
            })
            isInPerspGroup.value = false
        }
    }
}

/**
 * 获取当前视角
 * @param perspItem
 */
function getCurentPersp(perspItem: PerspGroup) {
    const list = perspItem.children.map(item => {
        const persp = perspectiveData.value.list.find(persp => persp.id === item.id)
        return {
            id: item.id,
            name: persp.perspectiveData.name,
            children: item.children
        }
    })
    const parentPersp = perspectiveData.value.list.find(persp => persp.id === perspItem.id)
    if (parentPersp) {
        curentGroup.value = {
            id: perspItem.id,
            name: parentPersp.perspectiveData.name,
            children: list
        }
    }
}

/**
 * 选择当前的视角
 * @param id
 */
function selectPersp(perspItem, perspData) {
    switchPersp(perspItem)
    prePersp.value = perspData
}

/**
 * 切换视角
 * @param perspItem
 */
function switchPersp(perspItem: any) {
    const perspList = perspectiveData.value.list
    const mainGroup = perspList.find(item => item.id === perspItem.id)
    if (mainGroup) {
        togglePanel(mainGroup)
        getCurentPersp(perspItem)
        const oldInfo = cloneDeep(curPerspInfo.value)
        nextTick(() => {
            modelViewRef.value.applyCameraView({
                curData: mainGroup,
                prepData: oldInfo
            })
            curPerspInfo.value = {
                perspectiveData: mainGroup.perspectiveData,
                codeStr: mainGroup.codeStr
            }
        })
    }
}

/**
 * 返回上一个视角的时候 需要获取他的父节点
 */
function backPersp() {
    if (!prePersp.value) return
    switchPersp(prePersp.value)
    const parentNode = findParentNode(mainGroup.value.groupData, prePersp.value.id)
    prePersp.value = parentNode || null
}

/**
 * 返回最上层的视角
 */
function backHomePersp() {
    if (!mainGroup.value) return
    switchPersp(mainGroup.value.groupData[0])
    prePersp.value = null
}

/**
 * 切换视角的时候 更新各个面板的状态
 */
function togglePanel(curPersp: PerspectiveList) {
    const { eventList = [] } = curPersp
    if (eventList.length) {
        eventList.forEach(eventItem => {
            if (eventItem.eventType === 'panel') {
                setPanelStatus(eventItem)
            }
        })
    }
}

function setPanelStatus(eventItem: EventItem) {
    const { showPanelList = [], hidePanelList = [] } = eventItem
    dashboardsStore.setPanelStatus(oldHidePanel, [], 'show')
    dashboardsStore.setPanelStatus(hidePanelList, [], 'hide')
    dashboardsStore.setPanelStatus(showPanelList, [], 'show')
    oldHidePanel = hidePanelList
}

/**
 * 触发事件列表 从 节点触发的
 * @param evt
 */
function triggerEventListHandle(id: string) {
    const eventList = eventListMap.get(id) || []
    if (eventList.length) {
        eventList.forEach(eventItem => {
            if (eventItem.eventType === 'panel') {
                setPanelStatus(eventItem)
            } else if (eventItem.eventType === 'perspective') {
                // switchPersp({ id: eventItem.perspectiveId, children: [] })
                const perspList = perspectiveData.value.list
                const persp = perspList.find(item => item.id === eventItem.perspectiveId)
                if (persp) {
                    nextTick(() => {
                        const oldInfo = cloneDeep(curPerspInfo.value)
                        modelViewRef.value.applyCameraView({ curData: persp, prepData: oldInfo })
                        curPerspInfo.value = {
                            perspectiveData: persp.perspectiveData,
                            codeStr: persp.codeStr
                        }
                    })
                    curentGroup.value = {
                        id: persp.perspectiveData.id,
                        name: persp.perspectiveData.name,
                        children: []
                    }
                    // 设置上一个视角
                    const parentNode = findParentNode(
                        mainGroup.value.groupData,
                        persp.perspectiveData.id
                    )
                    prePersp.value = parentNode || null
                }
            }
        })
    }
}

/**
 * 返回默认视角
 */
function backDefaultPersp() {
    // 如果既没有主视角组 也没有设置主视角 那么 显示 默认视角
    nextTick(() => {
        const oldInfo = cloneDeep(curPerspInfo.value)
        modelViewRef.value.applyCameraView({ curData: defaultPersp.value, prepData: oldInfo })
        curPerspInfo.value = {
            perspectiveData: defaultPersp.value.perspectiveData,
            codeStr: defaultPersp.value.codeStr
        }
    })
    isInPerspGroup.value = false
}
onMounted(() => {
    // 初始化设备列表
    if (!deviceData.value?.deviceList?.length) {
        getRemoteDeviceList()
    }
})
</script>
<style lang="scss" scoped>
.persp-group-navigator {
    position: fixed;
    z-index: 1000;
    right: 20px;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    max-height: 100%;
    /* 使用100%而不是vh单位 */
    overflow: hidden;
    /* 隐藏溢出内容 */

    /* 为列表添加滚动功能 */
    .current-list-navigator {
        background-color: rgba(70, 70, 70, 0.8);
        border-radius: 16px;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 10px 0;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
        width: 126px;
        /* 增加宽度，防止文本超出 */
        max-height: calc(36px * 8.5 + 17px * 2);
        /* 8.5个项目高度 + 上下padding */
        min-height: calc(36px * 1.5 + 17px * 2);
        height: auto;
        overflow: hidden;

        .persp-list {
            width: 100%;
            padding: 0 7px;
            /* 添加固定高度，控制显示的项目数量 */
            flex: auto;
            overflow-y: auto;
            /* 允许垂直滚动 */
            scrollbar-width: thin;
            /* 细滚动条 */
        }
    }

    /* 自定义滚动条样式 */
    .current-list-navigator::-webkit-scrollbar {
        width: 4px;
    }

    .current-list-navigator::-webkit-scrollbar-track {
        background: rgba(0, 0, 0, 0.1);
        border-radius: 2px;
    }

    .current-list-navigator::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.3);
        border-radius: 2px;
    }

    .current-persp {
        width: 100%;
        height: 44px;
        background-color: rgba(70, 70, 70, 0.8);
        border-radius: 22px;
        color: white;
        font-size: 14px;
        display: flex;
        justify-content: center;
        align-items: center;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);

        &>div {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            width: 100%;
            text-align: center;
            max-width: 100px;
            /* 确保最大宽度固定 */
            padding: 0 10px;
            /* 增加内边距 */
        }
    }

    .persp-item {
        width: 100px;
        /* 增加宽度 */
        height: 36px;
        /* 调整高度 */
        display: flex;
        justify-content: center;
        align-items: center;
        margin: 5px 0;
        border-radius: 18px;
        /* 更圆润的边角 */
        cursor: pointer;
        font-size: 14px;
        color: white;
        transition: all 0.2s;

        padding: 0 10px;
        /* 增加内边距 */
        max-width: 100px;
        /* 确保最大宽度固定 */
    }

    /* 添加一个内部容器来处理文本溢出 */
    .persp-item span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        width: 100%;
        text-align: center;
    }

    .persp-item:hover {
        background-color: rgba(255, 255, 255, 0.2);
    }

    .persp-item.active {
        background-color: #4166ff;
        color: white;
    }

    .persp-controls {
        margin-top: 10px;
        width: 100%;
        display: flex;
        align-items: center;
        border-top: 1px solid rgba(255, 255, 255, 0.1);
        padding-top: 10px;
    }

    .persp-controls-2 {
        width: 126px;
        height: 44px;
        background-color: rgba(70, 70, 70, 0.8);
        border-radius: 22px;
        color: white;
        font-size: 14px;
        display: flex;
        justify-content: center;
        align-items: center;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
    }

    .control-item {
        width: 50%;
        display: flex;
        justify-content: center;
        align-items: center;
        margin: 4px 0;
        cursor: pointer;
        color: white;
    }

    .control-item:hover {
        color: #4166ff;
    }
}

.floor-navigator {
    position: fixed;
    z-index: 1000;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    justify-content: center;
    max-width: 60%;

    .current-floor {
        height: 44px;
        background-color: rgba(24, 24, 24, 0.48);
        border-radius: 22px;
        color: white;
        font-size: 14px;
        display: flex;
        justify-content: center;
        align-items: center;
        margin-right: 10px;
        padding: 0 5px;

        &>div {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            text-align: center;
            padding: 0 10px;
            min-width: 80px;
            max-width: 120px;
        }
    }

    .floor-list-content {
        max-width: 100%;
        display: flex;
        background-color: rgba(24, 24, 24, 0.48);
        border-radius: 22px;
        padding: 0 5px;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
        overflow: hidden;
    }

    .floor-scrollbar {
        flex: auto;
        max-width: 100%;
        height: 44px;
    }

    .floor-list {
        display: flex;
        align-items: center;
        padding: 5px 0;
        height: 44px;
    }

    .floor-item {
        min-width: 80px;
        // width: 120px;
        height: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        border-radius: 18px;
        cursor: pointer;
        font-size: 14px;
        color: white;
        padding: 0 10px;
        transition: all 0.2s;
        text-overflow: ellipsis;
        white-space: nowrap;
        overflow: hidden;

        &:hover {
            background-color: rgba(24, 24, 24, 0.48);
        }

        &.active {
            background-color: #4166ff;
            color: white;
        }
    }

    .floor-controls {
        display: flex;
        align-items: center;
        border-left: 1px solid rgba(255, 255, 255, 0.1);
        margin-left: 5px;
        padding-left: 5px;
    }

    .floor-controls-bottom-2 {
        height: 44px;
        background-color: rgba(24, 24, 24, 0.48);
        display: flex;
        align-items: center;
        border-radius: 22px;
        padding: 0 5px;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
        margin-left: 5px;
        padding-left: 5px;
    }

    .control-item {
        width: 36px;
        height: 36px;
        display: flex;
        justify-content: center;
        align-items: center;
        margin: 0 5px;
        cursor: pointer;
        color: white;

        &:hover {
            color: #4166ff;
        }
    }
}
</style>
