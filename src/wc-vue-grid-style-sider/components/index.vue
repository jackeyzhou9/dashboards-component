<template>
    <!-- 基本信息 -->
    <div class="grid-style-sider">
        <div class="sider-header">
            <img :src="icon" alt="" />
            <div class="sider-header--title">{{ title }}</div>
        </div>
        <div class="sider-content">
            <BaseForm v-model="baseInfoForm" />
            <GlobalForm
                :class="{ 'is-show': mode === 'global' }"
                v-model="globalForm"
                v-model:sizeInfo="sizeInfoForm"
                :panelConfigList="panelConfigList"
                @restore="onRestoreGlobal"
            />
            <PanelForm
                :class="{ 'is-show': mode === 'panel' }"
                v-model="panelForm"
                :panelId="lastPanelId"
                v-model:panelBaseInfo="panelBaseInfoForm"
                v-model:position="panelPositionForm"
                :sizeInfo="sizeInfoForm"
                :global-config="globalConfig"
                @restore="onRestorePanel"
            />
            <DirForm
                :class="{ 'is-show': mode === 'dir' }"
                v-model="dirForm"
                :sizeInfo="sizeInfoForm"
                @restore="onRestorePanel"
            />
        </div>
        <div class="sider-footer" v-if="mode !== 'baseInfo'">
            <el-button @click="onCancel">{{ $t('cancel') }}</el-button>
            <el-button type="primary" @click="onSave()">{{ $t('save') }}</el-button>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { ElButton } from 'element-plus'
import { PropType, computed, ref } from 'vue'
import { titleMap } from '../helpers/contents'
import {
    BaseInfoType,
    GlobalConfigType,
    PanelConfigType,
    PanelBaseInfoType,
    SizeInfoType,
    DirConfigType
} from '../helpers/types'
import { cloneDeep } from 'lodash'
import BaseForm from '../components/baseForm.vue'
import GlobalForm from '../components/globalForm.vue'
import PanelForm from '../components/panelForm.vue'
import DirForm from '../components/dirForm.vue'
import { isEqualObject } from '../helpers/utils'
import useTranslate from '@/hook/useTranslate'
import { ConfigType } from '@/types'
const { $t } = useTranslate()
const emit = defineEmits([
    'update:baseInfo',
    'update:globalConfig',
    'update:sizeInfo',
    'update:panelConfig',
    'update:dirConfig',
    'update:panelBaseInfo',
    'update:mode',
    'save',
    'restoreGlobal',
    'restorePanel',
    'cancel'
])
const props = defineProps({
    // 模式，baseInfo: 基本信息，global: 全局样式，panel: 面板样式
    mode: {
        type: String as PropType<'baseInfo' | 'global' | 'panel' | 'dir'>,
        default: 'baseInfo'
    },
    // 基本信息
    baseInfo: {
        type: Object as PropType<BaseInfoType | null>,
        default: () => null
    },
    // 全局配置
    globalConfig: {
        type: Object as PropType<GlobalConfigType | null>,
        default: () => null
    },
    // 面板配置
    panelConfig: {
        type: Object as PropType<PanelConfigType | null>,
        default: () => null
    },
    // 文件夹配置
    dirConfig: {
        type: Object as PropType<DirConfigType | null>,
        default: () => null
    },
    // 面板基本信息
    panelBaseInfo: {
        type: Object as PropType<PanelBaseInfoType | null>,
        default: () => null
    },
    // 尺寸信息
    sizeInfo: {
        type: Object as PropType<SizeInfoType | null>,
        default: () => null
    },
    // 面板配置列表
    panelConfigList: {
        type: Array as PropType<ConfigType[]>,
        default: () => []
    }
})

const title = computed(() => {
    const item = titleMap[props.mode]
    return $t(item?.key)
})
const icon = computed(() => {
    const item = titleMap[props.mode]
    return item?.icon
})
const baseInfoForm = computed({
    get: () => props.baseInfo,
    set: val => {
        emit('update:baseInfo', val)
    }
})
const globalForm = computed({
    get: () => props.globalConfig,
    set: val => {
        emit('update:globalConfig', val)
    }
})
const sizeInfoForm = computed({
    get: () => props.sizeInfo,
    set: val => {
        emit('update:sizeInfo', val)
    }
})
const panelForm = computed({
    get: () => {
        const { x: _x, y: _y, w: _w, h: _h, ...panelConfigRest } = (props.panelConfig || {}) as any
        return panelConfigRest
    },
    set: val => {
        emit('update:panelConfig', {
            ...panelPositionForm.value,
            ...val
        })
    }
})
const dirForm = computed({
    get: () => {
        return {
            ...(props.dirConfig || null),
            x: (props.dirConfig as any)?.x ?? 0,
            y: (props.dirConfig as any)?.y ?? 0,
            w: (props.dirConfig as any)?.w ?? 0,
            h: (props.dirConfig as any)?.h ?? 0
        }
    },
    set: val => {
        emit('update:dirConfig', {
            ...val,
            x: val?.x,
            y: val?.y
        })
    }
})
const panelBaseInfoForm = computed({
    get: () => props.panelBaseInfo,
    set: val => {
        emit('update:panelBaseInfo', val)
    }
})
const panelPositionForm = computed({
    get: () => {
        return {
            x: (props.panelConfig as any)?.x ?? 0,
            y: (props.panelConfig as any)?.y ?? 0,
            w: (props.panelConfig as any)?.w ?? 0,
            h: (props.panelConfig as any)?.h ?? 0
        }
    },
    set: val => {
        emit('update:panelConfig', {
            ...panelForm.value,
            x: val?.x,
            y: val?.y,
            w: val?.w,
            h: val?.h
        })
    }
})

let lastGlobalConfig: GlobalConfigType | null = null
let lastPanelConfig: PanelConfigType | null = null
let lastPanelBaseInfo: PanelBaseInfoType | null = null
let lastSizeInfo: SizeInfoType | null = null
let lastDirConfig: DirConfigType | null = null
const lastPanelId = ref('')

function updateLastData(data: {
    panelConfig: PanelConfigType
    panelBaseInfo: PanelBaseInfoType
    globalConfig: GlobalConfigType
    sizeInfo: SizeInfoType
    dirConfig: DirConfigType
    panelId: string
}) {
    lastGlobalConfig = data?.globalConfig ? cloneDeep(data.globalConfig) : null
    lastPanelConfig = data?.panelConfig ? cloneDeep(data.panelConfig) : null
    lastPanelBaseInfo = data?.panelBaseInfo ? cloneDeep(data.panelBaseInfo) : null
    lastSizeInfo = data?.sizeInfo ? cloneDeep(data.sizeInfo) : null
    lastDirConfig = data?.dirConfig ? cloneDeep(data.dirConfig) : null
    lastPanelId.value = data?.panelId
}
function onCancel() {
    if (props.mode === 'global') {
        emit('update:globalConfig', lastGlobalConfig)
        emit('update:sizeInfo', lastSizeInfo)
    } else if (props.mode === 'panel') {
        emit('update:panelConfig', lastPanelConfig)
        emit('update:panelBaseInfo', lastPanelBaseInfo)
    } else if (props.mode === 'dir') {
        emit('update:dirConfig', lastDirConfig)
    }
    emit('update:mode', 'baseInfo')
    emit('cancel')
    switch (props.mode) {
        case 'panel':
            return { lastPanelConfig, lastPanelBaseInfo }
        case 'global':
            return { lastGlobalConfig }
        case 'dir':
            return { lastDirConfig }
    }
}
function onSave(id?: string) {
    emit('save', id)
    emit('update:mode', 'baseInfo')
}
// 是否发生改变
function hasChanged(mode: 'global' | 'panel') {
    if (mode === 'global') {
        return (
            !isEqualObject(lastGlobalConfig, props.globalConfig) ||
            !isEqualObject(lastSizeInfo, props.sizeInfo)
        )
    }
    if (mode === 'panel') {
        const { x: _x, y: _y, w: _w, h: _h, ...panelConfigRest } = (props.panelConfig || {}) as any
        const {
            x: _lastX,
            y: _lastY,
            w: _lastW,
            h: _lastH,
            ...lastPanelConfigRest
        } = (lastPanelConfig || {}) as any
        const _lastPanelConfig =
            Object.keys(lastPanelConfigRest).length > 0 ? lastPanelConfigRest : null
        const _panelConfig = Object.keys(panelConfigRest).length > 0 ? panelConfigRest : null

        console.log(
            _lastPanelConfig,
            _panelConfig,
            !isEqualObject(_lastPanelConfig, _panelConfig),
            !isEqualObject(lastPanelBaseInfo, props.panelBaseInfo),
            'lastPanelConfig, panelConfig'
        )
        return (
            !isEqualObject(_lastPanelConfig, _panelConfig) ||
            !isEqualObject(lastPanelBaseInfo, props.panelBaseInfo)
        )
    }
    if (mode === 'dir') {
        return !isEqualObject(lastDirConfig, props.dirConfig)
    }
}
// 恢复默认
function onRestoreGlobal() {
    emit('restoreGlobal')
}
// 恢复默认
function onRestorePanel() {
    emit('restorePanel')
}

defineExpose({
    hasChanged,
    updateLastData,
    onCancel,
    onSave
})
</script>
