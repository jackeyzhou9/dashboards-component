<template>
    <el-form class="panel-form form-panel" :model="formData">
        <el-form-item :label="$t('title')" prop="name">
            <el-input
                v-model="formData.name"
                :placeholder="$t('title')"
                :maxlength="30"
                @change="emitBaseInfo"
            />
        </el-form-item>
        <el-form-item :label="$t('describe')" prop="desc">
            <el-input
                v-model="formData.describe"
                :placeholder="$t('describe')"
                @change="emitBaseInfo"
            />
        </el-form-item>
        <el-form-item :label="$t('titleStatus')" prop="name">
            <el-radio-group v-model="formData.titleStyleVisible" @change="emitConfig">
                <el-radio :value="false" size="large">{{ $t('hidden') }}</el-radio>
                <el-radio :value="true" size="large">{{ $t('show') }}</el-radio>
            </el-radio-group>
        </el-form-item>
        <el-form-item :label="$t('borderStyle')" prop="borderStyle">
            <el-select
                :placeholder="$t('borderStyle')"
                v-model="formData.borderStyle"
                @change="emitConfig"
            >
                <el-option
                    v-for="item in borderStyleOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                />
            </el-select>
        </el-form-item>
        <div class="box-flex">
            <el-form-item :label="$t('borderWidth')" prop="borderWidth">
                <el-input-number
                    :placeholder="$t('borderWidth')"
                    class="ctr-number"
                    v-model="formData.borderWidth"
                    :min="0"
                    :max="20"
                    :precision="0"
                    controls-position="right"
                    @change="emitConfig"
                >
                    <template #decrease-icon>
                        <el-icon>
                            <ArrowDown />
                        </el-icon>
                    </template>
                    <template #increase-icon>
                        <el-icon>
                            <ArrowUp />
                        </el-icon>
                    </template>
                </el-input-number>
            </el-form-item>
            <el-form-item :label="$t('borderRadius')" prop="borderRadius">
                <el-input-number
                    :placeholder="$t('borderRadius')"
                    class="ctr-number"
                    v-model="formData.borderRadius"
                    :min="0"
                    :max="20"
                    :precision="0"
                    controls-position="right"
                    @change="emitConfig"
                >
                    <template #decrease-icon>
                        <el-icon>
                            <ArrowDown />
                        </el-icon>
                    </template>
                    <template #increase-icon>
                        <el-icon>
                            <ArrowUp />
                        </el-icon>
                    </template>
                </el-input-number>
            </el-form-item>
        </div>

        <el-form-item :label="$t('borderColor')" prop="borderColor">
            <div class="box-flex">
                <color-picker v-model="formData.borderColor" @change="emitConfig" />
                <div class="color-list">
                    <template v-for="v in BORDER_COLOR_LIST" :key="v">
                        <div
                            class="color-el"
                            :class="{ 'is-transparent': !v }"
                            :style="{ backgroundColor: v || 'transparent' }"
                            @click="updateActiveGridItemColor('borderColor', v)"
                        />
                    </template>
                </div>
            </div>
        </el-form-item>
        <el-form-item :label="$t('contentColor')" prop="contentColor">
            <div class="box-flex">
                <color-picker v-model="formData.contentColor" @change="emitConfig" />
                <div class="color-list">
                    <template v-for="v in CONTENT_COLOR_LIST" :key="v">
                        <div
                            class="color-el"
                            :class="{ 'is-transparent': !v }"
                            :style="{ backgroundColor: v || 'transparent' }"
                            @click="updateActiveGridItemColor('contentColor', v)"
                        />
                    </template>
                </div>
            </div>
        </el-form-item>
        <el-form-item :label="$t('titleBarColor')" prop="titleBarColor">
            <div class="box-flex">
                <color-picker v-model="formData.titleBarColor" @change="emitConfig" />
                <div class="color-list">
                    <template v-for="v in TITLE_COLOR_LIST" :key="v">
                        <div
                            class="color-el"
                            :class="{ 'is-transparent': !v }"
                            :style="{ backgroundColor: v || 'transparent' }"
                            @click="updateActiveGridItemColor('titleBarColor', v)"
                        />
                    </template>
                </div>
            </div>
        </el-form-item>
        <el-form-item :label="$t('titleColor')" prop="titleColor">
            <div class="box-flex">
                <el-color-picker v-model="formData.titleColor" @change="emitConfig" />
                <div class="color-list">
                    <template v-for="v in TITLE_COLOR_LIST" :key="v">
                        <div
                            class="color-el"
                            :class="{ 'is-transparent': !v }"
                            :style="{ backgroundColor: v || 'transparent' }"
                            @click="updateActiveGridItemColor('titleColor', v)"
                        />
                    </template>
                </div>
            </div>
        </el-form-item>
        <div class="box-flex">
            <el-form-item :label="$t('titleTextSize')" prop="titleTextSize">
                <el-input-number
                    :placeholder="$t('titleTextSize')"
                    class="ctr-number"
                    v-model="formData.titleTextSize"
                    :min="0"
                    :max="40"
                    :precision="0"
                    controls-position="right"
                    @change="emitConfig"
                >
                    <template #decrease-icon>
                        <el-icon>
                            <ArrowDown />
                        </el-icon>
                    </template>
                    <template #increase-icon>
                        <el-icon>
                            <ArrowUp />
                        </el-icon>
                    </template>
                </el-input-number>
            </el-form-item>
            <!-- 是否加粗 -->
            <el-form-item :label="$t('isBold')" prop="titleIsBold">
                <el-segmented
                    v-model="formData.titleIsBold"
                    :options="yesNoOptions"
                    @change="emitConfig"
                />
            </el-form-item>
        </div>

        <div class="box-flex">
            <el-form-item label="X" prop="x">
                <el-input-number
                    :placeholder="$t('xCoordinate')"
                    class="ctr-number"
                    v-model="formData.x"
                    :min="0"
                    :max="maxX"
                    :precision="0"
                    controls-position="right"
                    @change="emitPosition"
                >
                    <template #decrease-icon>
                        <el-icon>
                            <ArrowDown />
                        </el-icon>
                    </template>
                    <template #increase-icon>
                        <el-icon>
                            <ArrowUp />
                        </el-icon>
                    </template>
                </el-input-number>
            </el-form-item>
            <el-form-item label="Y" prop="y">
                <el-input-number
                    :placeholder="$t('yCoordinate')"
                    class="ctr-number"
                    v-model="formData.y"
                    :min="0"
                    :max="maxY"
                    :precision="0"
                    controls-position="right"
                    @change="emitPosition"
                >
                    <template #decrease-icon>
                        <el-icon>
                            <ArrowDown />
                        </el-icon>
                    </template>
                    <template #increase-icon>
                        <el-icon>
                            <ArrowUp />
                        </el-icon>
                    </template>
                </el-input-number>
            </el-form-item>
        </div>
        <div class="box-flex">
            <el-form-item :label="$t('width')" prop="w">
                <el-input-number
                    :placeholder="$t('width')"
                    class="ctr-number"
                    v-model="formData.w"
                    :min="1"
                    :max="maxW"
                    :precision="0"
                    controls-position="right"
                    @change="emitPosition"
                >
                    <template #decrease-icon>
                        <el-icon>
                            <ArrowDown />
                        </el-icon>
                    </template>
                    <template #increase-icon>
                        <el-icon>
                            <ArrowUp />
                        </el-icon>
                    </template>
                </el-input-number>
            </el-form-item>
            <el-form-item :label="$t('height')" prop="h">
                <el-input-number
                    :placeholder="$t('height')"
                    class="ctr-number"
                    v-model="formData.h"
                    :min="1"
                    :max="maxH"
                    :precision="0"
                    controls-position="right"
                    @change="emitPosition"
                >
                    <template #decrease-icon>
                        <el-icon>
                            <ArrowDown />
                        </el-icon>
                    </template>
                    <template #increase-icon>
                        <el-icon>
                            <ArrowUp />
                        </el-icon>
                    </template>
                </el-input-number>
            </el-form-item>
        </div>
        <el-button block @click="onRestore">{{ $t('restoreGlobalStyle') }}</el-button>
    </el-form>
</template>

<script lang="ts" setup>
import {
    ElButton,
    ElForm,
    ElFormItem,
    ElColorPicker,
    ElInputNumber,
    ElInput,
    ElSelect,
    ElOption,
    ElRadioGroup,
    ElRadio,
    ElIcon
} from 'element-plus'
import { ArrowDown, ArrowUp } from '@element-plus/icons-vue'
import { PropType, computed, nextTick, reactive, watch } from 'vue'
import {
    PanelConfigType,
    GlobalConfigType,
    PanelBaseInfoType,
    SizeInfoType,
    PositionInfoType
} from '../helpers/types'
import {
    BORDER_COLOR_LIST,
    borderStyleOptions,
    CONTENT_COLOR_LIST,
    DEFAULT_PANEL_CONFIG,
    TITLE_COLOR_LIST
} from '../helpers/contents'
import { cloneDeep } from 'lodash'
import useTranslate from '@/hook/useTranslate'
import ColorPicker from './colorPicker.vue'

const { $t } = useTranslate()
const emit = defineEmits([
    'update:modelValue',
    'update:panelBaseInfo',
    'restore',
    'update:position'
])
const props = defineProps({
    // 全局配置
    globalConfig: {
        type: Object as PropType<GlobalConfigType | null>,
        default: () => null
    },
    // 面板基本信息
    panelBaseInfo: {
        type: Object as PropType<PanelBaseInfoType | null>,
        default: () => null
    },
    modelValue: {
        type: Object as PropType<Omit<PanelConfigType, 'x' | 'y' | 'w' | 'h'> | null>,
        default: () => null
    },
    position: {
        type: Object as PropType<PositionInfoType | null>,
        default: () => null
    },
    sizeInfo: {
        type: Object as PropType<SizeInfoType | null>,
        default: () => null
    },
    panelId: {
        type: String,
        default: ''
    }
})

const formData = reactive({
    ...DEFAULT_PANEL_CONFIG()
})

const panelBaseInfoKeys = computed(() => Object.keys(props.panelBaseInfo ?? {}))
const positionKeys = computed(() => Object.keys(props.position ?? {}))
const yesNoOptions = computed(() => [
    { label: $t('yes'), value: true },
    { label: $t('no'), value: false }
])

watch(
    () => props.panelBaseInfo,
    val => {
        const defaultPanelConfig = DEFAULT_PANEL_CONFIG()
        if (val === null) {
            panelBaseInfoKeys.value.forEach(key => {
                (formData as any)[key] = (defaultPanelConfig as any)[key]
            })
            // const { name, describe } = defaultPanelConfig
            // formData.name = name
            // formData.describe = describe
        } else {
            Object.assign(formData, { ...val })
        }
    },
    { deep: true, immediate: true }
)
watch(
    () => props.position,
    val => {
        const defaultPanelConfig = DEFAULT_PANEL_CONFIG()
        if (val === null) {
            positionKeys.value.forEach(key => {
                (formData as any)[key] = (defaultPanelConfig as any)[key]
            })
        } else {
            Object.assign(formData, { ...val })
        }
    },
    { deep: true, immediate: true }
)
watch(
    () => props.modelValue,
    val => {
        const defaultPanelConfig = DEFAULT_PANEL_CONFIG()
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { name, describe, x, y, w, h, ...rest } = defaultPanelConfig
        if (val === null) {
            Object.keys(formData).forEach(key => {
                if (panelBaseInfoKeys.value.includes(key)) return
                (formData as any)[key] = (props.globalConfig as any)?.[key] ?? (rest as any)[key] ?? (formData as any)[key]
            })
        } else {
            Object.assign(formData, {
                ...rest,
                ...val,
                borderColor: val.borderColor ?? props.globalConfig?.borderColor ?? rest.borderColor,
                titleColor: val.titleColor ?? props.globalConfig?.titleColor ?? rest.titleColor,
                titleBarColor:
                    val.titleBarColor ?? props.globalConfig?.titleBarColor ?? rest.titleBarColor,
                contentColor:
                    val.contentColor ?? props.globalConfig?.contentColor ?? rest.contentColor
            })
        }
    },
    { deep: true, immediate: true }
)

// 因为需要对比是否有变化，所以需要深拷贝一份
const cloneFormData = computed(() => cloneDeep(formData))
const maxX = computed(() => (props.sizeInfo?.width || 0) - (formData.x || 0))
const maxY = computed(() => (props.sizeInfo?.height || 0) - (formData.y || 0))
const maxW = computed(() => (props.sizeInfo?.width || 0) - (formData.x || 0))
const maxH = computed(() => (props.sizeInfo?.height || 0) - (formData.y || 0))

// 修改Color
function updateActiveGridItemColor(attr: string, color: string) {
    color = color || 'rgba(0, 0, 0, 0)'
    ;(formData as any)[attr] = color
    if (color && attr === 'borderColor') {
        if (!formData.borderStyle) formData.borderStyle = 'solid'
        if (formData.borderWidth <= 0) formData.borderWidth = 1
    }
    emitConfig()
}
// 恢复默认
function onRestore() {
    const defaultPanelConfig = DEFAULT_PANEL_CONFIG()
    Object.keys(formData).forEach(key => {
        if (panelBaseInfoKeys.value.includes(key)) return
        (formData as any)[key] = (props.globalConfig as any)?.[key] ?? (defaultPanelConfig as any)[key as any] ?? (formData as any)[key]
    })
    nextTick(() => {
        emit('restore')
    })
}
// 提交修改配置
function emitConfig() {
    const {
        name: _name,
        describe: _describe,
        x: _x,
        y: _y,
        w: _w,
        h: _h,
        ...rest
    } = cloneFormData.value
    emit('update:modelValue', rest)
}
// 提交修改位置
function emitPosition() {
    const { x, y, w, h } = cloneFormData.value
    emit('update:position', { x, y, w, h })
}
// 提交修改基本信息
function emitBaseInfo() {
    const { name, describe } = cloneFormData.value
    console.log(name, describe, 'name, describe')
    emit('update:panelBaseInfo', { name, describe })
}
</script>
