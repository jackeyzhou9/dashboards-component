<template>
    <div class="w-100% h-100% content-main-container" v-if="baseConfig">
        <div class="config-container">
            <div class="config-row">
                <div class="base-config-item">
                    <div class="label">{{ t('distanceUp') }}</div>
                    <a-input-number
                        :min="0"
                        class="input-control"
                        v-model:value="baseConfig.padding.top"
                        @blur="updateCustomLabelPlan"
                    ></a-input-number>
                </div>
                <div class="base-config-item">
                    <div class="label">{{ t('distanceBottom') }}</div>
                    <a-input-number
                        :min="0"
                        class="input-control"
                        v-model:value="baseConfig.padding.bottom"
                        @blur="updateCustomLabelPlan"
                    ></a-input-number>
                </div>
            </div>

            <div class="config-row">
                <div class="base-config-item">
                    <div class="label">{{ t('distanceLeft') }}</div>
                    <a-input-number
                        :min="0"
                        class="input-control"
                        v-model:value="baseConfig.padding.left"
                        @blur="updateCustomLabelPlan"
                    ></a-input-number>
                </div>
                <div class="base-config-item">
                    <div class="label">{{ t('distanceRight') }}</div>
                    <a-input-number
                        :min="0"
                        class="input-control"
                        v-model:value="baseConfig.padding.right"
                        @blur="updateCustomLabelPlan"
                    ></a-input-number>
                </div>
            </div>

            <div class="config-row">
                <div class="base-config-item">
                    <div class="label">{{ t('bubbleWidth') }}</div>
                    <a-input-number
                        :min="0"
                        class="input-control"
                        v-model:value="baseConfig.bubbleWidth"
                        @blur="updateCustomLabelPlan"
                    ></a-input-number>
                </div>
                <div class="base-config-item">
                    <div class="label">{{ t('bubbleHeight') }}</div>
                    <a-input-number
                        :min="0"
                        class="input-control"
                        v-model:value="baseConfig.bubbleHeight"
                        @blur="updateCustomLabelPlan"
                    ></a-input-number>
                </div>
            </div>

            <div class="config-row">
                <div class="base-config-item">
                    <div class="label">{{ t('bubbleBorderColor') }}</div>
                    <ColorPicker
                        :showAlpha="true"
                        @change="updateCustomLabelPlan"
                        class="color-control"
                        :class="{ 'info-color-icon': baseConfig.bubbleBorderColor }"
                        v-model="baseConfig.bubbleBorderColor"
                    />
                </div>
                <div class="base-config-item">
                    <div class="label">{{ t('bubbleFillColor') }}</div>
                    <ColorPicker
                        :showAlpha="true"
                        @change="updateCustomLabelPlan"
                        class="color-control"
                        :class="{ 'info-color-icon': baseConfig.bubbleBackgroundColor }"
                        v-model="baseConfig.bubbleBackgroundColor"
                    />
                </div>
            </div>

            <div class="config-row">
                <div class="base-config-item">
                    <div class="label">{{ t('lineLength') }}</div>
                    <a-input-number
                        :min="0"
                        class="input-control"
                        v-model:value="baseConfig.lineLength"
                        @blur="updateCustomLabelPlan"
                    ></a-input-number>
                </div>
                <div class="base-config-item">
                    <div class="label">{{ t('lineColor') }}</div>
                    <ColorPicker
                        :showAlpha="true"
                        @change="updateCustomLabelPlan"
                        class="color-control"
                        :class="{ 'info-color-icon': baseConfig.lineColor }"
                        v-model="baseConfig.lineColor"
                    />
                </div>
            </div>

            <div class="config-row">
                <div class="base-config-item">
                    <div class="label">{{ t('dotBorderColor') }}</div>
                    <ColorPicker
                        :showAlpha="true"
                        @change="updateCustomLabelPlan"
                        class="color-control"
                        :class="{ 'info-color-icon': baseConfig.dotOuterColor }"
                        v-model="baseConfig.dotOuterColor"
                    />
                </div>
                <div class="base-config-item">
                    <div class="label">{{ t('dotFillColor') }}</div>
                    <ColorPicker
                        :showAlpha="true"
                        @change="updateCustomLabelPlan"
                        class="color-control"
                        :class="{ 'info-color-icon': baseConfig.dotInnerColor }"
                        v-model="baseConfig.dotInnerColor"
                    />
                </div>
            </div>

            <div class="config-row">
                <div class="base-config-item">
                    <div class="label">{{ t('dotRadius') }}</div>
                    <a-input-number
                        :min="0"
                        class="input-control"
                        v-model:value="baseConfig.dotRadius"
                        @blur="updateCustomLabelPlan"
                    ></a-input-number>
                </div>
                <div class="base-config-item"></div>
            </div>
        </div>

        <!-- 内容列表区域 - 添加滚动容器 -->
        <div class="content-list-container">
            <VueDraggable
                class="draggable-list"
                ref="el"
                :animation="150"
                :scroll="true"
                :scrollSensitivity="100"
                v-model="contentDataList"
                ghostClass="ghost"
                handle=".handle"
                @update="onUpdate"
            >
                <template v-for="(contentItem, index) in contentDataList" :key="contentItem.id">
                    <div class="content-style-container">
                        <div class="content-header handle cursor-move">
                            <span></span>
                            <div class="flex gap-10px">
                                <i
                                    @click="removeContentItem(contentItem.id)"
                                    class="iconfont icon-shanchu cursor-pointer"
                                ></i>
                            </div>
                        </div>
                        <div class="config-row">
                            <div class="base-config-item">
                                <div class="label">{{ t('contentType') }}</div>
                                <a-select
                                    class="input-control"
                                    v-model:value="contentItem.dataType"
                                >
                                    <a-select-option value="device">{{
                                        t('deviceData')
                                    }}</a-select-option>
                                    <a-select-option value="text">{{
                                        t('textData')
                                    }}</a-select-option>
                                </a-select>
                            </div>
                        </div>

                        <template v-if="contentItem.dataType === 'text'">
                            <div class="config-row">
                                <div class="base-config-item">
                                    <div class="label">{{ t('content') }}</div>
                                    <a-input
                                        class="input-control"
                                        v-model:value="contentItem.content"
                                        @blur="updateCustomLabelPlan"
                                    />
                                </div>
                            </div>

                            <div class="config-row">
                                <div class="base-config-item">
                                    <div class="label">{{ t('fontSize') }}</div>
                                    <a-input-number
                                        :min="0"
                                        class="input-control"
                                        v-model:value="contentItem.fontSize"
                                        @blur="updateCustomLabelPlan"
                                    />
                                </div>
                                <div class="base-config-item">
                                    <div class="label">{{ t('fontColor') }}</div>
                                    <ColorPicker
                                        @change="updateCustomLabelPlan"
                                        class="color-control"
                                        v-model="contentItem.contentColor"
                                    />
                                </div>
                            </div>
                        </template>
                        <template v-else>
                            <div class="config-row">
                                <div class="base-config-item">
                                    <div class="label">{{ t('description') }}</div>
                                    <a-input
                                        class="input-control"
                                        v-model:value="contentItem.content"
                                        @blur="updateCustomLabelPlan"
                                    />
                                </div>
                            </div>

                            <div class="config-row">
                                <div class="base-config-item">
                                    <div class="label">{{ t('fontSize') }}</div>
                                    <a-input-number
                                        :min="0"
                                        class="input-control"
                                        v-model:value="contentItem.fontSize"
                                        @blur="updateCustomLabelPlan"
                                    />
                                </div>
                                <div class="base-config-item">
                                    <div class="label">{{ t('fontColor') }}</div>
                                    <ColorPicker
                                        @change="updateCustomLabelPlan"
                                        class="color-control"
                                        v-model="contentItem.contentColor"
                                    />
                                </div>
                            </div>

                            <div class="config-row">
                                <div class="base-config-item">
                                    <div class="label">{{ t('device') }}</div>

                                    <CusSelectDeviceModal
                                        :key="contentItem.id"
                                        :ref="el => (deviceModalRefs[index] = el)"
                                        class="input-control"
                                        :showCount="true"
                                        selectMode="combobox"
                                        v-model="contentItem.deviceInfo.deviceId"
                                        :filtered="false"
                                        @update:model-value="changeDevice(contentItem)"
                                    />
                                </div>
                            </div>
                            <div class="config-row">
                                <div class="base-config-item">
                                    <div class="label">{{ t('instruction') }}</div>
                                    <a-select
                                        allowClear
                                        showSearch
                                        class="input-control"
                                        v-model:value="contentItem.deviceInfo.inst"
                                        @change="changeInst(contentItem)"
                                    >
                                        <a-select-option
                                            v-for="option of getInsOptions(contentItem)"
                                            :key="option.value"
                                            :value="option.value"
                                            >{{ option.label }}</a-select-option
                                        >
                                    </a-select>
                                </div>
                            </div>

                            <div class="config-row">
                                <div class="base-config-item">
                                    <div class="label">{{ t('unit') }}</div>
                                    <a-input
                                        class="input-control"
                                        v-model:value="contentItem.deviceInfo.unit"
                                        @blur="updateCustomLabelPlan"
                                    />
                                </div>
                            </div>

                            <div class="config-row">
                                <div class="base-config-item">
                                    <div class="label">{{ t('fontSize') }}</div>
                                    <a-input-number
                                        :min="0"
                                        class="input-control"
                                        v-model:value="contentItem.deviceInfo.fontSize"
                                        @blur="updateCustomLabelPlan"
                                    />
                                </div>
                                <div class="base-config-item">
                                    <div class="label">{{ t('fontColor') }}</div>
                                    <ColorPicker
                                        @change="updateCustomLabelPlan"
                                        class="color-control"
                                        v-model="contentItem.deviceInfo.valueColor"
                                    />
                                </div>
                            </div>
                        </template>

                        <div class="config-row">
                            <div class="base-config-item">
                                <div class="label">{{ t('layout') }}</div>

                                <el-segmented
                                    v-model="contentItem.textAlign"
                                    :options="textAlignOptions"
                                    @change="updateCustomLabelPlan"
                                >
                                    <template #default="scope">
                                        <div class="flex flex-col items-center gap-2 p-2">
                                            <el-icon size="20">
                                                <i class="iconfont" :class="scope.item.label"></i>
                                            </el-icon>
                                        </div>
                                    </template>
                                </el-segmented>
                            </div>
                        </div>

                        <div class="config-row">
                            <div class="base-config-item">
                                <div class="label">距上</div>
                                <a-input-number
                                    :min="0"
                                    class="input-control"
                                    v-model:value="contentItem.paddingTop"
                                    @blur="updateCustomLabelPlan"
                                />
                            </div>
                            <div class="base-config-item"></div>
                        </div>
                    </div>
                </template>
            </VueDraggable>
        </div>

        <!-- 添加内容按钮 -->
        <div class="add-content-btn">
            <a-button
                ghost
                type="dashed"
                block
                @click="addContentItem"
                style="border-color: rgba(255, 255, 255, 0.7); color: #1b1d1f"
            >
                <template #icon><PlusOutlined /></template>
                {{ t('addContent') }}
            </a-button>
        </div>
    </div>
</template>
<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { LabelPlanBaseConfig, LabelPlanData } from './modelTypes'
import ColorPicker from './ColorPicker.vue'
import { cloneDeep } from 'lodash'
import { PlusOutlined } from '@ant-design/icons-vue'
import { VueDraggable } from 'vue-draggable-plus'
import { v4 as uuidv4 } from 'uuid'
import { useI18n } from '@/toolkit/translate'
import CusSelectDeviceModal from '@/adapters/CusSelectDeviceModal.vue'
import { useDeviceData } from '@/components/common/custom-device-select-modal/useDeviceData'
const deviceModalRefs = ref([])
const { t, locale } = useI18n()

const props = defineProps({
    nodeInfo: {
        type: Object,
        default: () => {}
    }
})

const emit = defineEmits<{
    (e: 'updateCustomLabelPlan', info: any): void
}>()

const { getDeviceProfileData } = useDeviceData()

// 面板的基础配置
const baseConfig = ref<LabelPlanBaseConfig>()
const contentDataList = ref<LabelPlanData[]>([])
const nodeId = ref<string>('')
const nodeSceneInfo = ref()

const textAlignOptions = [
    {
        label: 'icon-kaozuo',
        value: 'left'
    },
    {
        label: 'icon-a-bianzu8beifen',
        value: 'center'
    },
    {
        label: 'icon-a-bianzu12',
        value: 'right'
    }
]

watch(
    () => props.nodeInfo,
    newVal => {
        if (!newVal) {
            return
        }
        const sceneNodeData = newVal.sceneNodeData
        nodeSceneInfo.value = cloneDeep(sceneNodeData)
        if (sceneNodeData && sceneNodeData.customNodeInfo) {
            nodeId.value = sceneNodeData.id
            const { contentData, contentOptions } = sceneNodeData.customNodeInfo
            baseConfig.value = contentOptions
            contentDataList.value = contentData
        }
    },
    { immediate: true }
)

/**
 * 添加新的内容项
 */
function addContentItem() {
    const newItem = {
        id: uuidv4(),
        dataType: 'text',
        content: 'text',
        fontSize: 14,
        contentColor: '#ffffff',
        textAlign: 'left',
        paddingTop: 0,
        deviceInfo: {
            deviceId: '',
            inst: '',
            unit: '',
            fontSize: 14,
            valueColor: '#ffffff'
        }
    }

    contentDataList.value.push(newItem)
    updateCustomLabelPlan()
}

/**
 * 移除内容项
 */
function removeContentItem(id: string) {
    const index = contentDataList.value.findIndex(item => item.id === id)
    if (index !== -1) {
        contentDataList.value.splice(index, 1)
        updateCustomLabelPlan()
    }
}

/**
 * 更新自定义标签的配置信息
 */
function updateCustomLabelPlan() {
    emit('updateCustomLabelPlan', {
        nodeId: nodeId.value,
        contentOptions: cloneDeep(baseConfig.value),
        contentDataList: cloneDeep(contentDataList.value),
        nodeSceneInfo: nodeSceneInfo.value
    })
}

/**
 * 拖拽数据顺序更新的时候
 */
function onUpdate(_e) {
    updateCustomLabelPlan()
}

onMounted(() => {
    const scrollContainer = document.querySelector('.content-list-container')
    if (scrollContainer) {
        scrollContainer.addEventListener('scroll', handleScrollClosePopover)
    }
})

onBeforeUnmount(() => {
    const scrollContainer = document.querySelector('.content-list-container')
    if (scrollContainer) {
        scrollContainer.removeEventListener('scroll', handleScrollClosePopover)
    }
})

function handleScrollClosePopover() {
    deviceModalRefs.value.forEach(refItem => {
        refItem?.closePopover && refItem.closePopover()
    })
}

/**
 * 获取设备的实例选项
 * @param contentItem
 */
function getInsOptions(contentItem: LabelPlanData) {
    const options = []
    const res = getDeviceProfileData(contentItem.deviceInfo.deviceId)
    if (!res) return []
    const statesProfile = res?.statesProfile
    Array.from(statesProfile).forEach(([instName, instData]) => {
        options.push({
            value: instName,
            label: instData.i18n[locale.value]
        })
    })
    return options
}

function changeDevice(contentItem: LabelPlanData) {
    contentItem.deviceInfo.inst = null
}

/**
 * 选择实例的时候更新单位
 * @param contentItem
 */
function changeInst(contentItem: LabelPlanData) {
    const res = getDeviceProfileData(contentItem.deviceInfo.deviceId)
    if (!res) return []
    const statesProfile = res?.statesProfile
    Array.from(statesProfile).find(([instName, instData]) => {
        if (instName === contentItem.deviceInfo.inst) {
            contentItem.deviceInfo.unit = instData.template.unit
            return true
        }
    })
    updateCustomLabelPlan()
}
</script>

<style lang="scss" scoped>
.content-main-container {
    display: flex;
    flex-direction: column;
    height: 100%;
}

.config-container {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 10px;
    margin-bottom: 15px;
}

.content-list-container {
    flex: 1;
    overflow-y: auto;
    padding: 0 5px;
    margin-bottom: 10px;
    .draggable-list {
        width: 100%;
    }
}

.content-style-container {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 10px;
    background: rgba(81, 81, 81, 0.24);
    border-radius: 8px;
    margin-bottom: 15px;
}

.content-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.config-row {
    display: flex;
    justify-content: space-between;
    gap: 15px;
}

.base-config-item {
    display: flex;
    align-items: center;
    flex: 1;
    overflow: hidden;
}

.label {
    width: 100px;
    text-align: left;
    color: #333;
    font-size: 14px;
}

.input-control {
    flex: 1;
    width: 100%;
}

.color-control {
    flex: 1;
    width: 100%;
    height: 32px;
}

.align-buttons {
    display: flex;
    flex: 1;
    gap: 2px;
}

.align-btn {
    flex: 1;

    &.active {
        background-color: #4166ff;
        color: white;
    }
}

.add-content-btn {
    padding: 0 10px 10px;
}

:deep(.ant-input-number),
:deep(.ant-select),
:deep(.ant-input) {
    width: 100%;
}

:deep(.ant-select-selector) {
    height: 32px !important;
}
</style>
