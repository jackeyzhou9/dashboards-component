<!-- 当前选中的节点的信息 -->
<template>
    <div class="w-100% h-100% pt-20px info-from">
        <a-form
            layout="horizontal"
            :colon="false"
            :model="curInfo"
            labelAlign="left"
            :labelCol="{ span: 6 }"
        >
            <a-form-item :label="t('name')">
                <a-input v-model:value="curInfo.name" @blur="changeNodeInfoHandle('name')" />
            </a-form-item>
            <a-form-item :label="t('description')">
                <a-input v-model:value="curInfo.desc" @blur="changeNodeInfoHandle('desc')" />
            </a-form-item>
            <a-form-item :label="t('tag')">
                <a-input v-model:value="curInfo.tag" @blur="changeNodeInfoHandle('tag')" />
            </a-form-item>
            <a-form-item :label="t('parentNode')">
                <a-tree-select
                    v-model:value="curInfo.parentId"
                    :key="treeSelectKey"
                    show-search
                    style="width: 100%"
                    allow-clear
                    tree-default-expand-all
                    :tree-data="nodeList"
                    tree-node-filter-prop="label"
                    @change="changeNodeInfoHandle('parentId')"
                >
                </a-tree-select>
            </a-form-item>
            <a-form-item :label="t('nodeType')">
                <a-input v-model:value="curInfo.category" disabled></a-input>
            </a-form-item>
            <template v-if="curInfo.isCustomNode || lightCategory.includes(curInfo.category)">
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
                <template v-if="!lightCategory.includes(curInfo.category)">
                    <a-divider style="background: #e7e7e7" />

                    <div class="phys-info">
                        <div class="material-label">
                            <div>{{ t('position') }}</div>
                            <div
                                class="phys-info-btn"
                                :class="{ 'btn-active': posControl }"
                                @click="openControl('position')"
                            >
                                <i class="iconfont icon-a-3d-xuanzeweizhi"></i>
                            </div>
                        </div>
                        <div class="flex justify-between">
                            <a-form-item label="positionX" :labelCol="{ span: 24 }">
                                <a-input-number
                                    class="phys-ipt-num"
                                    v-model:value="curInfo.position.x"
                                    :step="0.001"
                                    @change="changeNodeInfoHandle('position')"
                                ></a-input-number>
                            </a-form-item>
                            <a-form-item label="positionY" :labelCol="{ span: 24 }">
                                <a-input-number
                                    class="phys-ipt-num"
                                    v-model:value="curInfo.position.y"
                                    :step="0.001"
                                    @change="changeNodeInfoHandle('position')"
                                ></a-input-number>
                            </a-form-item>
                            <a-form-item label="positionZ" :labelCol="{ span: 24 }">
                                <a-input-number
                                    class="phys-ipt-num"
                                    v-model:value="curInfo.position.z"
                                    :step="0.001"
                                    @change="changeNodeInfoHandle('position')"
                                ></a-input-number>
                            </a-form-item>
                        </div>
                    </div>

                    <template v-if="curInfo.customNodeInfo.customNodeCategory !== 'GUI'">
                        <div class="phys-info">
                            <div class="material-label">
                                <div>{{ t('angle') }}</div>
                                <div
                                    class="phys-info-btn"
                                    :class="{ 'btn-active': rotControl }"
                                    @click="openControl('rotation')"
                                >
                                    <i class="iconfont icon-a-3d-xuanzeweizhi"></i>
                                </div>
                            </div>
                            <div class="flex justify-between">
                                <a-form-item label="rotationX" :labelCol="{ span: 24 }">
                                    <a-input-number
                                        class="phys-ipt-num"
                                        v-model:value="curInfo.rotation.x"
                                        :step="0.01"
                                        @change="changeNodeInfoHandle('rotation')"
                                    ></a-input-number>
                                </a-form-item>
                                <a-form-item label="rotationY" :labelCol="{ span: 24 }">
                                    <a-input-number
                                        class="phys-ipt-num"
                                        v-model:value="curInfo.rotation.y"
                                        :step="0.01"
                                        @change="changeNodeInfoHandle('rotation')"
                                    ></a-input-number>
                                </a-form-item>
                                <a-form-item label="rotationZ" :labelCol="{ span: 24 }">
                                    <a-input-number
                                        class="phys-ipt-num"
                                        v-model:value="curInfo.rotation.z"
                                        :step="0.01"
                                        @change="changeNodeInfoHandle('rotation')"
                                    ></a-input-number>
                                </a-form-item>
                            </div>
                        </div>
                        <div class="phys-info">
                            <div class="material-label">
                                <div>{{ t('scale') }}</div>
                                <div
                                    class="phys-info-btn"
                                    :class="{ 'btn-active': scaleControl }"
                                    @click="openControl('scaling')"
                                >
                                    <i class="iconfont icon-a-3d-xuanzeweizhi"></i>
                                </div>
                            </div>
                            <div class="flex justify-between">
                                <a-form-item label="scalingX" :labelCol="{ span: 24 }">
                                    <a-input-number
                                        class="phys-ipt-num"
                                        v-model:value="curInfo.scaling.x"
                                        :step="0.001"
                                        :min="0"
                                        @change="changeNodeInfoHandle('scaling')"
                                    ></a-input-number>
                                </a-form-item>
                                <a-form-item label="scalingY" :labelCol="{ span: 24 }">
                                    <a-input-number
                                        class="phys-ipt-num"
                                        v-model:value="curInfo.scaling.y"
                                        :step="0.001"
                                        :min="0"
                                        @change="changeNodeInfoHandle('scaling')"
                                    ></a-input-number>
                                </a-form-item>
                                <a-form-item label="scalingZ" :labelCol="{ span: 24 }">
                                    <a-input-number
                                        class="phys-ipt-num"
                                        v-model:value="curInfo.scaling.z"
                                        :step="0.001"
                                        :min="0"
                                        @change="changeNodeInfoHandle('scaling')"
                                    ></a-input-number>
                                </a-form-item>
                            </div>
                        </div>
                    </template>
                </template>
            </template>

            <template v-else>
                <template v-if="meshCategory.includes(curInfo.category)">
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

                    <a-divider style="background: #e7e7e7" />
                    <div class="phys-info">
                        <div class="material-label">
                            <div>{{ t('position') }}</div>
                            <div
                                class="phys-info-btn"
                                :class="{ 'btn-active': posControl }"
                                @click="openControl('position')"
                            >
                                <i class="iconfont icon-a-3d-xuanzeweizhi"></i>
                            </div>
                        </div>
                        <div class="flex justify-between">
                            <a-form-item label="positionX" :labelCol="{ span: 24 }">
                                <a-input-number
                                    class="phys-ipt-num"
                                    v-model:value="curInfo.position.x"
                                    :step="0.001"
                                    @change="changeNodeInfoHandle('position')"
                                ></a-input-number>
                            </a-form-item>
                            <a-form-item label="positionY" :labelCol="{ span: 24 }">
                                <a-input-number
                                    class="phys-ipt-num"
                                    v-model:value="curInfo.position.y"
                                    :step="0.001"
                                    @change="changeNodeInfoHandle('position')"
                                ></a-input-number>
                            </a-form-item>
                            <a-form-item label="positionZ" :labelCol="{ span: 24 }">
                                <a-input-number
                                    class="phys-ipt-num"
                                    v-model:value="curInfo.position.z"
                                    :step="0.001"
                                    @change="changeNodeInfoHandle('position')"
                                ></a-input-number>
                            </a-form-item>
                        </div>
                    </div>
                    <div class="phys-info">
                        <div class="material-label">
                            <div>{{ t('angle') }}</div>
                            <div
                                class="phys-info-btn"
                                :class="{ 'btn-active': rotControl }"
                                @click="openControl('rotation')"
                            >
                                <i class="iconfont icon-a-3d-xuanzeweizhi"></i>
                            </div>
                        </div>
                        <div class="flex justify-between">
                            <a-form-item label="rotationX" :labelCol="{ span: 24 }">
                                <a-input-number
                                    class="phys-ipt-num"
                                    v-model:value="curInfo.rotation.x"
                                    :step="0.01"
                                    @change="changeNodeInfoHandle('rotation')"
                                ></a-input-number>
                            </a-form-item>
                            <a-form-item label="rotationY" :labelCol="{ span: 24 }">
                                <a-input-number
                                    class="phys-ipt-num"
                                    v-model:value="curInfo.rotation.y"
                                    :step="0.01"
                                    @change="changeNodeInfoHandle('rotation')"
                                ></a-input-number>
                            </a-form-item>
                            <a-form-item label="rotationZ" :labelCol="{ span: 24 }">
                                <a-input-number
                                    class="phys-ipt-num"
                                    v-model:value="curInfo.rotation.z"
                                    :step="0.01"
                                    @change="changeNodeInfoHandle('rotation')"
                                ></a-input-number>
                            </a-form-item>
                        </div>
                    </div>
                    <div class="phys-info">
                        <div class="material-label">
                            <div>{{ t('scale') }}</div>
                            <div
                                class="phys-info-btn"
                                :class="{ 'btn-active': scaleControl }"
                                @click="openControl('scaling')"
                            >
                                <i class="iconfont icon-a-3d-xuanzeweizhi"></i>
                            </div>
                        </div>
                        <div class="flex justify-between">
                            <a-form-item label="scalingX" :labelCol="{ span: 24 }">
                                <a-input-number
                                    class="phys-ipt-num"
                                    v-model:value="curInfo.scaling.x"
                                    :step="0.001"
                                    :min="0"
                                    @change="changeNodeInfoHandle('scaling')"
                                ></a-input-number>
                            </a-form-item>
                            <a-form-item label="scalingY" :labelCol="{ span: 24 }">
                                <a-input-number
                                    class="phys-ipt-num"
                                    v-model:value="curInfo.scaling.y"
                                    :step="0.001"
                                    :min="0"
                                    @change="changeNodeInfoHandle('scaling')"
                                ></a-input-number>
                            </a-form-item>
                            <a-form-item label="scalingZ" :labelCol="{ span: 24 }">
                                <a-input-number
                                    class="phys-ipt-num"
                                    v-model:value="curInfo.scaling.z"
                                    :step="0.001"
                                    :min="0"
                                    @change="changeNodeInfoHandle('scaling')"
                                ></a-input-number>
                            </a-form-item>
                        </div>
                    </div>
                </template>
            </template>
        </a-form>
    </div>
</template>

<script lang="ts" setup>
import { NodeinfoType, meshCategory, lightCategory } from './modelTypes'
import { useI18n } from '@/toolkit/translate'
import { cloneDeep } from 'lodash'
import { roundToDecimals, setNodeDisabled } from './utils'
import UploadCom from './UploadCom.vue'
import ColorPicker from './ColorPicker.vue'
const { t } = useI18n()

const emit = defineEmits<{
    (e: 'changeNodeInfo', evt: { info: any; changeAttr: string }): void
    (e: 'openCurControl', evt: { attr: string; status: boolean; id: string }): void
}>()

const posControl = ref(false)
const rotControl = ref(false)
const scaleControl = ref(false)

const props = defineProps({
    nodeInfo: {
        type: Object,
        default: () => {}
    },
    treeData: {
        type: Array,
        default: () => []
    }
})

const curInfo = reactive<NodeinfoType>({
    id: '',
    category: '',
    name: '',
    desc: '',
    tag: '',
    parentId: 0,
    nodeType: '',
    isEnabled: true,
    visibility: 1,
    texture: '',
    color: '',
    position: {
        x: 0,
        y: 0,
        z: 0
    },
    rotation: {
        x: 0,
        y: 0,
        z: 0
    },
    scaling: {
        x: 1,
        y: 1,
        z: 1
    },
    isCustomNode: false,
    customNodeInfo: null
})
const treeSelectKey = ref(0)
const nodeList = computed(() => {
    const list = cloneDeep(props.treeData)
    let tree
    if (curInfo.id) {
        tree = setNodeDisabled(list, curInfo.id)
    } else {
        tree = list
    }
    return tree
})

watch(nodeList, () => {
    treeSelectKey.value++
})
watch(
    () => props.nodeInfo,
    newVal => {
        if (!newVal) {
            return
        }
        if (curInfo.id !== newVal.sceneNodeData.id) {
            posControl.value = false
            emit('openCurControl', { attr: 'position', status: posControl.value, id: curInfo.id })
            rotControl.value = false
            emit('openCurControl', { attr: 'rotation', status: rotControl.value, id: curInfo.id })
            scaleControl.value = false
            emit('openCurControl', { attr: 'scaling', status: scaleControl.value, id: curInfo.id })
        }
        const sceneNodeData = newVal.sceneNodeData
        curInfo.id = sceneNodeData.id || 0
        curInfo.category = sceneNodeData.category || ''
        curInfo.name = sceneNodeData.name || ''
        curInfo.desc = sceneNodeData.desc || ''
        curInfo.tag = sceneNodeData.tag || ''
        curInfo.parentId = sceneNodeData.parentId || 0
        curInfo.nodeType = sceneNodeData.nodeType || ''
        curInfo.isEnabled = sceneNodeData.isEnabled
        if (sceneNodeData.customNodeInfo) {
            curInfo.customNodeInfo = sceneNodeData.customNodeInfo
        }
        curInfo.isCustomNode = sceneNodeData.isCustomNode

        curInfo.isEnabled = sceneNodeData.isEnabled
        curInfo.visibility = sceneNodeData.visibility || 1
        curInfo.texture = sceneNodeData.texture || ''
        curInfo.color = sceneNodeData.color || ''
        if (sceneNodeData.position) {
            curInfo.position = {
                x: roundToDecimals(sceneNodeData.position.x, 3) || 0,
                y: roundToDecimals(sceneNodeData.position.y, 3) || 0,
                z: roundToDecimals(sceneNodeData.position.z, 3) || 0
            }
        }
        if (sceneNodeData?.rotation) {
            curInfo.rotation = {
                x: roundToDecimals(sceneNodeData.rotation.x, 3) || 0,
                y: roundToDecimals(sceneNodeData.rotation.y, 3) || 0,
                z: roundToDecimals(sceneNodeData.rotation.z, 3) || 0
            }
        }
        if (sceneNodeData.scaling) {
            curInfo.scaling = {
                x: roundToDecimals(sceneNodeData.scaling.x, 3) || 1,
                y: roundToDecimals(sceneNodeData.scaling.y, 3) || 1,
                z: roundToDecimals(sceneNodeData.scaling.z, 3) || 1
            }
        }
        // const list = cloneDeep(nodeList.value)
        // if (curInfo.id) {
        //     nodeList.value = setNodeDisabled(list, curInfo.id)
        // } else {
        //     nodeList.value = list
        // }
    },
    { deep: true, immediate: true }
)

/**
 * 上传材质图片
 */
function uploadTextureImgHandle(imgUrl: string) {
    curInfo.texture = imgUrl
    changeNodeInfoHandle('texture')
}

/**
 * 修改节点信息
 * @param attr 操作属性
 */
function changeNodeInfoHandle(attr: string) {
    emit('changeNodeInfo', { info: cloneDeep(curInfo), changeAttr: attr })
}

/**
 * 打开/关闭控制
 * @param attr 操作属性
 * @param isOpen 是否打开
 * */
function openControl(attr: string) {
    let isOpen = false
    if (attr === 'position') {
        posControl.value = !posControl.value
        isOpen = posControl.value
    } else if (attr === 'rotation') {
        rotControl.value = !rotControl.value
        isOpen = rotControl.value
    } else if (attr === 'scaling') {
        scaleControl.value = !scaleControl.value
        isOpen = scaleControl.value
    }
    emit('openCurControl', { attr, status: isOpen, id: curInfo.id })
}
</script>

<style lang="scss" scoped>
.material-label {
    font-family: AlibabaPuHuiTi_2_65_Medium;
    font-size: 12px;
    color: #1b1d1f;
    font-style: normal;
    display: flex;
    align-items: center;
    justify-content: space-between;
}
.phys-ipt-num {
    width: calc((400px - 22px - 20px * 2) / 3);
}
.phys-info-btn {
    cursor: pointer;
    padding: 5px;

    &.btn-active {
        color: #4166ff;
    }
}
</style>

<style lang="scss">
.info-from {
    .ant-form-item {
        margin-bottom: 12px;
    }
    .ant-input {
        background: rgba(255, 255, 255, 0.8);
        font-family: AlibabaPuHuiTi_2_55_Regular;
        font-size: 12px;
        color: #1b1d1f;
        font-style: normal;
    }
    .ant-input-number .ant-input-number-input {
        background-color: rgba(255, 255, 255, 0.8);
    }
}
.phys-info {
    .ant-row {
        flex-direction: column;
    }
    .ant-form-item {
        height: 60px;
        .ant-form-item-label {
            padding: 0;
        }
    }
}

.opacity-slider {
    .ant-slider .ant-slider-track {
        background-color: #4166ff;
    }
    .ant-slider .ant-slider-rail {
        background-color: #d4d4d4;
    }
}

.info-color-picker {
    .el-color-picker__trigger {
        padding: 0;
        border: none;
        border-radius: 4px;
        width: 24px;
        height: 24px;
        .el-color-picker__color {
            background: transparent;

            .el-color-picker__color-inner {
                border-radius: 4px;
            }
            .el-color-picker__icon {
                display: none;
            }
        }
    }
    &.info-color-icon {
        .el-color-picker__color {
            border: none;
        }
    }
}
</style>
