<template>
    <el-form class="global-form form-panel" :model="formData">
        <el-form-item :label="$t('borderStyle')" prop="borderStyle">
            <el-select
                :placeholder="$t('borderStyle')"
                v-model="formData.borderStyle"
                popper-class="grid-style-sider-select-popper"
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
                    v-model="formData.borderWidth"
                    :min="0"
                    :max="20"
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
                    v-model="formData.borderRadius"
                    :min="0"
                    :max="20"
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
        <el-form-item :label="$t('backgroundColor')" prop="backgroundColor">
            <div class="box-flex">
                <color-picker v-model="formData.backgroundColor" @change="emitConfig" />
                <div class="color-list">
                    <template v-for="v in BACKGROUND_COLOR_LIST" :key="v">
                        <div
                            class="color-el"
                            :class="{ 'is-transparent': !v }"
                            :style="{ backgroundColor: v || 'transparent' }"
                            @click="updateDefaultGridItemColor('backgroundColor', v)"
                        />
                    </template>
                </div>
            </div>
        </el-form-item>
        <el-form-item :label="$t('borderColor')" prop="borderColor">
            <div class="box-flex">
                <color-picker v-model="formData.borderColor" @change="emitConfig" />
                <div class="color-list">
                    <template v-for="v in BORDER_COLOR_LIST" :key="v">
                        <div
                            class="color-el"
                            :class="{ 'is-transparent': !v }"
                            :style="{ backgroundColor: v || 'transparent' }"
                            @click="updateDefaultGridItemColor('borderColor', v)"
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
                            @click="updateDefaultGridItemColor('titleBarColor', v)"
                        />
                    </template>
                </div>
            </div>
        </el-form-item>
        <el-form-item :label="$t('titleColor')" prop="titleColor">
            <div class="box-flex">
                <color-picker v-model="formData.titleColor" @change="emitConfig" />
                <div class="color-list">
                    <template v-for="v in TITLE_COLOR_LIST" :key="v">
                        <div
                            class="color-el"
                            :class="{ 'is-transparent': !v }"
                            :style="{ backgroundColor: v || 'transparent' }"
                            @click="updateDefaultGridItemColor('titleColor', v)"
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
                            @click="updateDefaultGridItemColor('contentColor', v)"
                        />
                    </template>
                </div>
            </div>
        </el-form-item>
        <el-form-item :label="$t('panelStyle')" prop="name">
            <el-radio-group v-model="formData.disableScrollBars" @change="emitConfig">
                <el-radio :value="false" size="large"> {{ $t('canScroll') }}</el-radio>
                <el-radio :value="true" size="large">{{ $t('notScrollable') }}</el-radio>
            </el-radio-group>
        </el-form-item>
        <el-form-item :label="$t('panelSize')" prop="width">
            <div class="box-flex">
                <el-input-number
                    v-model="formData.width"
                    :min="minW"
                    :max="9999"
                    :precision="0"
                    style="width: 100px"
                    controls-position="right"
                    @change="emitSizeInfo"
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
                <span style="margin: 0 10px">:</span>
                <el-input-number
                    v-model="formData.height"
                    :min="minH"
                    :precision="0"
                    style="width: 100px"
                    controls-position="right"
                    @change="emitSizeInfo"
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
            </div>
        </el-form-item>
        <el-button block @click="onRestore">{{ $t('restoreDefaultStyle') }}</el-button>
    </el-form>
</template>

<script lang="ts" setup>
import { ArrowDown, ArrowUp } from '@element-plus/icons-vue'
import {
    ElButton,
    ElForm,
    ElFormItem,
    ElInputNumber,
    ElSelect,
    ElOption,
    ElRadioGroup,
    ElRadio,
    ElIcon
} from 'element-plus'
import { PropType, reactive, watch, nextTick, computed } from 'vue'
import { GlobalConfigType, SizeInfoType } from '../helpers/types'
import { ConfigType } from '@/types'
import {
    BACKGROUND_COLOR_LIST,
    BORDER_COLOR_LIST,
    borderStyleOptions,
    CONTENT_COLOR_LIST,
    DEFAULT_GLOBAL_CONFIG,
    TITLE_COLOR_LIST
} from '../helpers/contents'
import useTranslate from '@/hook/useTranslate'
import { cloneDeep } from 'lodash'
import ColorPicker from './colorPicker.vue'

const { $t } = useTranslate()
const emit = defineEmits(['update:modelValue', 'restore', 'update:sizeInfo'])
const props = defineProps({
    modelValue: {
        type: Object as PropType<GlobalConfigType | null>,
        default: null
    },
    sizeInfo: {
        type: Object as PropType<SizeInfoType | null>,
        default: null
    },
    // 面板配置列表
    panelConfigList: {
        type: Array as PropType<ConfigType[]>,
        default: () => []
    }
})

const formData = reactive({
    ...DEFAULT_GLOBAL_CONFIG()
})

watch(
    () => props.sizeInfo,
    val => {
        const defaultGlobalConfig = DEFAULT_GLOBAL_CONFIG()
        if (val === null) {
            const { width, height } = defaultGlobalConfig
            formData.width = width
            formData.height = height
        } else {
            Object.assign(formData, {
                width: val.width || defaultGlobalConfig.width,
                height: val.height || defaultGlobalConfig.height
            })
        }
    },
    { deep: true, immediate: true }
)

watch(
    () => props.modelValue,
    val => {
        const { width: _w, height: _h, ...defaultRest } = DEFAULT_GLOBAL_CONFIG()
        if (val === null) {
            Object.assign(formData, { ...defaultRest })
        } else {
            const { width: _w, height: _h, ...rest } = val
            Object.assign(formData, {
                ...defaultRest,
                ...rest,
                borderColor: val.borderColor || 'rgba(0, 0, 0, 0)',
                backgroundColor: val.backgroundColor || 'rgba(0, 0, 0, 0)',
                titleColor: val.titleColor || 'rgba(0, 0, 0, 1)',
                titleBarColor: val.titleBarColor || 'rgba(0, 0, 0, 0)',
                contentColor: val.contentColor || 'rgba(0, 0, 0, 0)'
            })
        }
    },
    { deep: true, immediate: true }
)

// 因为需要对比是否有变化，所以需要深拷贝一份
const cloneFormData = computed(() => cloneDeep(formData))
const maxInfo = computed(() => {
    let width = 10
    let height = 10
    for (let i = 0; i < props.panelConfigList.length; i++) {
        const item = props.panelConfigList[i]
        width = Math.max(width, (item?.grid?.x || 0) + (item?.grid?.w || 0))
        height = Math.max(height, (item?.grid?.y || 0) + (item?.grid?.h || 0))
    }
    width = Math.ceil(width)
    height = Math.ceil(height)
    return { width, height }
})
const minW = computed(() => maxInfo.value.width || 10)
const minH = computed(() => maxInfo.value.height || 10)

// 修改Color
function updateDefaultGridItemColor(attr: string, color: string) {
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
    Object.assign(formData, { ...DEFAULT_GLOBAL_CONFIG() })
    nextTick(() => {
        emit('restore')
    })
}
// 提交修改配置
function emitConfig() {
    const { width: _w, height: _h, ...rest } = cloneFormData.value
    emit('update:modelValue', rest)
}
// 提交修改尺寸
function emitSizeInfo() {
    const { width, height } = cloneFormData.value
    emit('update:sizeInfo', { width, height })
}
</script>
