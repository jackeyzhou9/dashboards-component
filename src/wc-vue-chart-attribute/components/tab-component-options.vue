<template>
    <div class="tab-component-options" ref="rootElement">
        <el-form ref="formRef" :model="configObj" class="form-wrap" label-position="top">
            <el-collapse v-model="activeName">
                <el-collapse-item name="tabStyle" :title="$t('tabBarStyle')">
                    <el-form-item label="" prop="tabStyle" class="!mb-[22px]">
                        <a-radio-group
                            v-model:value="configObj.tabStyle"
                            class="tab-style--group"
                            @change="onTabStyleChange"
                        >
                            <a-radio
                                v-for="v in tabStyleOptions"
                                :key="v.tabStyle"
                                :value="v.tabStyle"
                                class="tab-style--item"
                            >
                                <div class="tab-style--box">
                                    <TabComp preview :config="v" v-model="currentTab" />
                                </div>
                            </a-radio>
                        </a-radio-group>
                    </el-form-item>
                </el-collapse-item>
                <el-collapse-item name="styleConfig" :title="$t('styleConfig')">
                    <div class="px-[10px]">
                        <el-form-item prop="direction" :label="$t('layout', true)">
                            <div class="flex-cs gap-[20px]">
                                <div class="flex-none">
                                    <el-segmented
                                        v-model="configObj.direction"
                                        :options="directionOptions"
                                        @change="emitConfigChange"
                                    />
                                </div>
                                <div class="flex-none">
                                    <el-checkbox
                                        v-model="configObj.autoLayout"
                                        :label="$t('autoLayout', true)"
                                        @change="emitConfigChange"
                                    />
                                </div>
                            </div>
                        </el-form-item>
                        <el-form-item
                            prop="tabCount"
                            :label="$t('maxDisplayTabCount', true)"
                            v-if="configObj.autoLayout"
                        >
                            <div class="flex-cs gap-[20px]">
                                <div class="flex-none">
                                    <InputNumber
                                        v-model="configObj.tabCount"
                                        :min="1"
                                        :step="1"
                                        :precision="0"
                                        :disabled="configObj.isAdaptive"
                                        @change="emitConfigChange"
                                    />
                                </div>
                                <div class="flex-1">
                                    <el-checkbox
                                        v-model="configObj.isAdaptive"
                                        :label="$t('adaptive', true)"
                                        @change="onAdaptiveChange"
                                    />
                                </div>
                                <div class="flex-1">
                                    <el-checkbox
                                        v-model="configObj.isFull"
                                        :label="$t('stretchFull', true)"
                                        :disabled="!configObj.isAdaptive"
                                        @change="emitConfigChange"
                                    />
                                </div>
                            </div>
                        </el-form-item>
                        <div class="flex-cs gap-[20px]" v-else>
                            <div class="flex-none">
                                <el-form-item prop="width" :label="$t('breadth', true)">
                                    <InputNumber
                                        v-model="configObj.width"
                                        :min="1"
                                        :max="999"
                                        :step="1"
                                        :precision="0"
                                        @change="emitConfigChange"
                                    />
                                </el-form-item>
                            </div>
                            <div class="flex-none">
                                <el-form-item prop="height" :label="$t('highDegree', true)">
                                    <InputNumber
                                        v-model="configObj.height"
                                        :min="1"
                                        :max="999"
                                        :step="1"
                                        :precision="0"
                                        @change="emitConfigChange"
                                    />
                                </el-form-item>
                            </div>
                        </div>
                        <div
                            class="flex-cs gap-[20px]"
                            v-if="
                                configObj.direction === TabDirection.Vertical &&
                                configObj.autoLayout
                            "
                        >
                            <div class="flex-none">
                                <el-form-item prop="width" :label="$t('breadth', true)">
                                    <InputNumber
                                        v-model="configObj.width"
                                        :min="1"
                                        :max="999"
                                        :step="1"
                                        :precision="0"
                                        @change="emitConfigChange"
                                    />
                                </el-form-item>
                            </div>
                        </div>
                        <el-form-item
                            prop="horizontalAlign"
                            :label="$t('horizontalAlignMethod', true)"
                        >
                            <el-segmented
                                v-model="configObj.horizontalAlign"
                                :options="horizontalAlignOptions"
                                @change="emitConfigChange"
                            >
                                <template #default="scope">
                                    <i class="iconfont" :class="scope.item.icon"></i>
                                </template>
                            </el-segmented>
                        </el-form-item>
                        <el-form-item prop="verticalAlign" :label="$t('verticalAlignMethod', true)">
                            <el-segmented
                                v-model="configObj.verticalAlign"
                                :options="verticalAlignOptions"
                                @change="emitConfigChange"
                            >
                                <template #default="scope">
                                    <i class="iconfont" :class="scope.item.icon"></i>
                                </template>
                            </el-segmented>
                        </el-form-item>
                        <el-form-item prop="textAlign" :label="$t('textAlignMethod', true)">
                            <el-segmented
                                v-model="configObj.textAlign"
                                :options="horizontalAlignOptions"
                                @change="emitConfigChange"
                            >
                                <template #default="scope">
                                    <i class="iconfont" :class="scope.item.icon"></i>
                                </template>
                            </el-segmented>
                        </el-form-item>
                        <el-form-item prop="textWidth" :label="$t('textWidth', true)">
                            <div class="flex-cs gap-[20px]">
                                <div class="flex-1">
                                    <InputNumber
                                        v-model="configObj.textWidth"
                                        :min="0"
                                        :max="999"
                                        :step="1"
                                        :precision="0"
                                        :disabled="configObj.textWidthAuto"
                                        @change="emitConfigChange"
                                    />
                                </div>
                                <div class="flex-none">
                                    <el-checkbox
                                        v-model="configObj.textWidthAuto"
                                        :label="$t('adaptive', true)"
                                        @change="emitConfigChange"
                                    />
                                </div>
                            </div>
                        </el-form-item>
                        <div class="flex-cs gap-[20px]">
                            <div class="flex-none">
                                <el-form-item prop="textSize" :label="$t('characters', true)">
                                    <InputNumber
                                        v-model="configObj.textSize"
                                        :min="1"
                                        :step="1"
                                        :precision="0"
                                        @change="emitConfigChange"
                                    />
                                </el-form-item>
                            </div>
                            <div class="flex-none">
                                <el-form-item
                                    prop="textSelectedColor"
                                    :label="$t('selectTextConfiguration', true)"
                                >
                                    <div class="flex-cs gap-[4px]">
                                        <ColorPicker
                                            v-model="configObj.textSelectedColor"
                                            @change="emitConfigChange"
                                        />
                                        <el-check-tag
                                            v-model:checked="configObj.textSelectedBold"
                                            @change="emitConfigChange"
                                            >B</el-check-tag
                                        >
                                    </div>
                                </el-form-item>
                            </div>
                            <div class="flex-none">
                                <el-form-item
                                    prop="textColor"
                                    :label="$t('unselectTextConfiguration', true)"
                                >
                                    <div class="flex-cs gap-[4px]">
                                        <ColorPicker
                                            v-model="configObj.textColor"
                                            @change="emitConfigChange"
                                        />
                                        <el-check-tag
                                            v-model:checked="configObj.textBold"
                                            @change="emitConfigChange"
                                            >B</el-check-tag
                                        >
                                    </div>
                                </el-form-item>
                            </div>
                        </div>
                        <div class="flex-cs gap-[20px]">
                            <div class="flex-none">
                                <el-form-item prop="iconSize" :label="$t('iconSize', true)">
                                    <InputNumber
                                        v-model="configObj.iconSize"
                                        :min="0"
                                        :step="1"
                                        :precision="0"
                                        @change="emitConfigChange"
                                    />
                                </el-form-item>
                            </div>
                            <div class="flex-none">
                                <el-form-item prop="iconPosition" :label="$t('iconPosition', true)">
                                    <el-select
                                        v-model="configObj.iconPosition"
                                        @change="emitConfigChange"
                                        :placeholder="$t('pleaseSelect', true)"
                                        filterable
                                        popper-class="theme-select-popper"
                                    >
                                        <el-option
                                            v-for="v in iconPositionOptions"
                                            :value="v.value"
                                            :label="v.label"
                                            :key="v.value"
                                        />
                                    </el-select>
                                </el-form-item>
                            </div>
                        </div>
                        <div class="divider-line mt-[14px] mb-[10px]"></div>
                        <div
                            class="flex-cs gap-[20px]"
                            v-if="configObj.tabStyle === TabStyleEnum.Line"
                        >
                            <div class="flex-none">
                                <el-form-item
                                    prop="lineWidth"
                                    :label="$t('selectedLineWidth', true)"
                                >
                                    <InputNumber
                                        v-model="configObj.lineTabConfig.lineWidth"
                                        :min="1"
                                        :step="1"
                                        :precision="0"
                                        @change="emitConfigChange"
                                    />
                                </el-form-item>
                            </div>
                            <div class="flex-none">
                                <el-form-item
                                    prop="lineColor"
                                    :label="$t('selectedLineColor', true)"
                                >
                                    <ColorPicker
                                        v-model="configObj.lineTabConfig.lineColor"
                                        @change="emitConfigChange"
                                    />
                                </el-form-item>
                            </div>
                        </div>
                        <template v-if="configObj.tabStyle === TabStyleEnum.Group">
                            <div class="flex-cs gap-[20px]">
                                <div class="flex-none">
                                    <el-form-item
                                        prop="borderWidth"
                                        :label="$t('borderThickness', true)"
                                    >
                                        <InputNumber
                                            v-model="configObj.groupTabConfig.borderWidth"
                                            :min="1"
                                            :step="1"
                                            :precision="0"
                                            @change="emitConfigChange"
                                        />
                                    </el-form-item>
                                </div>
                                <div class="flex-none">
                                    <el-form-item
                                        prop="borderSelectedColor"
                                        :label="$t('selectedBorderColor', true)"
                                    >
                                        <ColorPicker
                                            v-model="configObj.groupTabConfig.borderSelectedColor"
                                            @change="emitConfigChange"
                                        />
                                    </el-form-item>
                                </div>
                                <div class="flex-none">
                                    <el-form-item
                                        prop="borderColor"
                                        :label="$t('unselectedBorderColor', true)"
                                    >
                                        <ColorPicker
                                            v-model="configObj.groupTabConfig.borderColor"
                                            @change="emitConfigChange"
                                        />
                                    </el-form-item>
                                </div>
                            </div>
                            <div class="flex-cs gap-[20px]">
                                <div class="flex-none">
                                    <el-form-item
                                        prop="bgSelectedColor"
                                        :label="$t('selectedBackgroundColor', true)"
                                    >
                                        <ColorPicker
                                            v-model="configObj.groupTabConfig.bgSelectedColor"
                                            @change="emitConfigChange"
                                        />
                                    </el-form-item>
                                </div>
                                <div class="flex-none">
                                    <el-form-item
                                        prop="bgColor"
                                        :label="$t('unselectedBackgroundColor', true)"
                                    >
                                        <ColorPicker
                                            v-model="configObj.groupTabConfig.bgColor"
                                            @change="emitConfigChange"
                                        />
                                    </el-form-item>
                                </div>
                            </div>
                            <el-form-item prop="borderRadius" :label="$t('borderRadius', true)">
                                <div class="flex-cs gap-[20px]">
                                    <div class="flex-none">
                                        <el-slider
                                            v-model="configObj.groupTabConfig.borderRadius"
                                            :min="0"
                                            :max="maxBorderRadius"
                                            :step="1"
                                            @change="emitConfigChange"
                                        />
                                    </div>
                                    <div class="flex-none">
                                        <InputNumber
                                            v-model="configObj.groupTabConfig.borderRadius"
                                            :min="0"
                                            :max="maxBorderRadius"
                                            :step="1"
                                            :precision="0"
                                            @change="emitConfigChange"
                                        />
                                    </div>
                                    <div class="flex-none">
                                        <el-checkbox
                                            v-model="configObj.groupTabConfig.fullBorderRadius"
                                            :label="$t('pureBorderRadius', true)"
                                            @change="emitConfigChange"
                                        />
                                    </div>
                                </div>
                            </el-form-item>
                        </template>
                        <template v-if="configObj.tabStyle === TabStyleEnum.Segmented">
                            <el-form-item prop="borderRadius" :label="$t('borderRadius', true)">
                                <div class="flex-cs gap-[20px]">
                                    <div class="flex-none">
                                        <el-slider
                                            v-model="configObj.segmentedTabConfig.borderRadius"
                                            :min="0"
                                            :max="maxBorderRadius"
                                            :step="1"
                                            @change="emitConfigChange"
                                        />
                                    </div>
                                    <div class="flex-none">
                                        <InputNumber
                                            v-model="configObj.segmentedTabConfig.borderRadius"
                                            :min="0"
                                            :max="maxBorderRadius"
                                            :step="1"
                                            :precision="0"
                                            @change="emitConfigChange"
                                        />
                                    </div>
                                    <div class="flex-none">
                                        <el-checkbox
                                            v-model="configObj.segmentedTabConfig.fullBorderRadius"
                                            :label="$t('pureBorderRadius', true)"
                                            @change="emitConfigChange"
                                        />
                                    </div>
                                </div>
                            </el-form-item>
                            <div class="flex-cs gap-[20px]">
                                <div class="flex-none">
                                    <el-form-item
                                        prop="bgSelectedColor"
                                        :label="$t('selectedBackgroundColor', true)"
                                    >
                                        <ColorPicker
                                            v-model="configObj.segmentedTabConfig.bgSelectedColor"
                                            @change="emitConfigChange"
                                        />
                                    </el-form-item>
                                </div>
                                <div class="flex-none">
                                    <el-form-item
                                        prop="bgColor"
                                        :label="$t('unselectedBackgroundColor', true)"
                                    >
                                        <ColorPicker
                                            v-model="configObj.segmentedTabConfig.bgColor"
                                            @change="emitConfigChange"
                                        />
                                    </el-form-item>
                                </div>
                            </div>
                        </template>
                    </div>
                </el-collapse-item>
            </el-collapse>
        </el-form>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, nextTick } from 'vue'
import {
    TabDirection,
    TabItemType,
    TabStyleEnum,
    TabComponentOptionsType
} from './tab-component-types'
import {
    getDefaultModel,
    getDefaultTabItem
} from './tab-component-contents'
import useTranslate from '@/hook/useTranslate'
import { ElForm, ElFormItem, FormInstance } from 'element-plus'
import TabComp from '@/dashboards-components/TabComponent/TabComp.vue'
import InputNumber from './common/input-number.vue'
import ColorPicker from './common/colorPicker.vue'
import { cloneDeep } from 'lodash'

const { $t } = useTranslate()

const emit = defineEmits<{
    (e: 'configChange', value: TabComponentOptionsType | null): void
}>()
const prop = defineProps({
    config: {
        type: String,
        default: ''
    }
})

const iconConfig = {
    showIcon: false,
    selectedIcon: 'iconfont icon-tabtubiao',
    unselectedIcon: 'iconfont icon-tabtubiao'
}
const previewTabList: TabItemType[] = [
    { ...getDefaultTabItem(), title: 'Tab 1', ...iconConfig },
    { ...getDefaultTabItem(), title: 'Tab 2', ...iconConfig },
    { ...getDefaultTabItem(), title: 'Tab 3', ...iconConfig },
    { ...getDefaultTabItem(), title: 'Tab 4', ...iconConfig },
    { ...getDefaultTabItem(), title: 'Tab 5', ...iconConfig },
    { ...getDefaultTabItem(), title: 'Tab 6', ...iconConfig },
    { ...getDefaultTabItem(), title: 'Tab 7', ...iconConfig },
    { ...getDefaultTabItem(), title: 'Tab 8', ...iconConfig },
    { ...getDefaultTabItem(), title: 'Tab 9', ...iconConfig },
    { ...getDefaultTabItem(), title: 'Tab 10', ...iconConfig }
]

const formRef = ref<FormInstance>()
const rootElement = ref()
const activeName = ref(['tabStyle', 'styleConfig'])
const currentTab = ref(previewTabList[0].id)
const configObj = ref({ ...getDefaultModel() })

const directionOptions = computed(() => [
    { label: $t('horizontalArrangement', true), value: TabDirection.Horizontal },
    { label: $t('verticalArrangement', true), value: TabDirection.Vertical }
])
const horizontalAlignOptions = computed(() => [
    { icon: 'icon-kaozuo', label: $t('left', true), value: 'left' },
    { icon: 'icon-a-bianzu8beifen', label: $t('center', true), value: 'center' },
    { icon: 'icon-a-bianzu12', label: $t('right', true), value: 'right' }
])
const verticalAlignOptions = computed(() => [
    { icon: 'icon-kaoshang', label: $t('top', true), value: 'top' },
    { icon: 'icon-a-bianzu8beifen', label: $t('center', true), value: 'center' },
    { icon: 'icon-kaoxia', label: $t('bottom', true), value: 'bottom' }
])
const tabStyleOptions = computed(
    () =>
        [
            {
                tabStyle: TabStyleEnum.Line,
                defaultSelectTab: previewTabList[0].id,
                direction: TabDirection.Horizontal,
                iconPosition: 'left',
                tabList: previewTabList.slice(0, 4)
            },
            {
                tabStyle: TabStyleEnum.Group,
                defaultSelectTab: previewTabList[0].id,
                direction: TabDirection.Horizontal,
                iconPosition: 'left',
                tabList: previewTabList.slice(0, 4).map(v => ({ id: v.id, title: v.title }))
            },
            {
                tabStyle: TabStyleEnum.Segmented,
                defaultSelectTab: previewTabList[0].id,
                direction: TabDirection.Horizontal,
                iconPosition: 'left',
                tabList: previewTabList.slice(0, 4).map(v => ({ id: v.id, title: v.title })),
                textColor: '#868b91',
                textSelectedColor: '#fff'
            }
        ] as TabComponentOptionsType[]
)
const iconPositionOptions = computed(() => [
    { label: $t('left', true), value: 'left' },
    { label: $t('right', true), value: 'right' },
    { label: $t('top', true), value: 'top' },
    { label: $t('bottom', true), value: 'bottom' }
])
const maxBorderRadius = computed(() => {
    if (!configObj.value.autoLayout) {
        return configObj.value.height / 2
    }
    const textHeight = configObj.value.textSize * 1.5
    const iconSize = configObj.value.iconSize
    let padding = 7 * 2
    // 如果 tabStyle 为 Segmented，则 padding 需要加上上下边距
    if (configObj.value.tabStyle === TabStyleEnum.Segmented) {
        padding = padding + 4
    }
    // 如果 tabStyle 为 Group，则 padding 需要加上上下边距 和 上下边框
    else if (configObj.value.tabStyle === TabStyleEnum.Group) {
        padding = padding + 2 + configObj.value.groupTabConfig.borderWidth * 2
    }
    if (configObj.value.iconPosition === 'top' || configObj.value.iconPosition === 'bottom') {
        const baseHeight = textHeight + iconSize + padding + 4
        return Math.ceil(baseHeight / 2)
    }
    const maxSize = Math.max(textHeight, iconSize)
    const baseHeight = maxSize + padding
    return Math.ceil(baseHeight / 2)
    // return 9999
})

// 切换 tabStyle 时，重置配置
function onTabStyleChange() {
    if (configObj.value?.tabStyle === TabStyleEnum.Segmented) {
        configObj.value.textSelectedColor = '#fff'
        configObj.value.textColor = '#1B1D1F'
    } else {
        configObj.value.textSelectedColor = '#4166FF'
        configObj.value.textColor = '#1B1D1F'
    }
    emitConfigChange()
}
// 自适应
function onAdaptiveChange() {
    // 取消自适应时，强制设置为铺满
    if (!configObj.value.isAdaptive) {
        configObj.value.isFull = true
    }
    emitConfigChange()
}
// 发布配置变化
function emitConfigChange() {
    nextTick(() => {
        let params: TabComponentOptionsType | null = null
        if (configObj.value) {
            const options: TabComponentOptionsType = JSON.parse(prop.config || '{}')
            params = {
                ...options,
                ...cloneDeep(configObj.value)
            }
        }
        emit('configChange', params)
    })
}
// 设置配置对象
function setConfigObj() {
    const options: TabComponentOptionsType = JSON.parse(prop.config || 'null')
    configObj.value = {
        ...getDefaultModel(),
        ...options
    }
    console.log(configObj.value, options, 'configObj.value')
    if (!prop.config) {
        emitConfigChange()
    }
}
// 校验表单
async function validate() {
    let valid = false
    try {
        await formRef.value?.validate()
        valid = true
    } catch (_error) {
        valid = false
    }
    return valid
}

watch(
    () => prop.config,
    () => {
        setConfigObj()
    },
    { immediate: true, deep: true }
)

defineExpose({ validate })
</script>

<style scoped lang="scss">
.tab-component-options {
    .form-wrap {
        margin-top: 10px;
    }
    .divider-line {
        height: 1px;
        background: #e2e4f0;
        margin-left: -10px;
        margin-right: -10px;
    }
    :deep(.el-form-item) {
        margin-bottom: 10px;
        .el-form-item__label {
            font-weight: 400;
            font-size: 12px;
            color: #1b1d1f;
            line-height: 18px;
            margin-bottom: 8px;
        }
    }
    :deep(.el-segmented) {
        user-select: none;
    }
    :deep(.el-collapse-item) {
        .el-collapse-item__header {
            display: flex;
            justify-content: space-between;
            padding-right: 4px;
        }
        .el-collapse-item__wrap {
            margin-top: 10px;
        }
        .el-collapse-item__content {
            padding: 0;
        }
    }
    :deep(.tab-style--group) {
        display: block;
        flex: 1;
        overflow: hidden;
        .tab-style--item {
            display: block;
            padding: 6px 10px;
            margin: 0;
            box-sizing: border-box;
            border: 1px solid transparent;
            line-height: 1;
            border-radius: 4px;
            .ant-radio {
                visibility: hidden;
                position: absolute;
                width: 0;
                height: 0;
                left: -999px;
                top: -999px;
                overflow: hidden;
                & + * {
                    padding: 0;
                    line-height: 1;
                    display: block;
                }
            }
            & + .tab-style--item {
                margin-top: 10px;
            }
            &.ant-radio-wrapper-checked {
                border: 1px solid #4166ff;
            }
            &::after {
                display: none;
            }
            .tab-style--box {
                width: 100%;
                height: 100%;
            }
        }
    }
    :deep(.el-checkbox) {
        display: flex;
        align-items: center;
    }
    :deep(.el-color-picker) {
        .el-color-picker__trigger {
            padding: 4px;
            width: 32px;
            height: 32px;
            border-radius: 6px;
            .el-color-picker__color {
                border-radius: 3px;
                border: 1px solid #e2e4f0;
            }
        }
        .el-icon {
            display: none;
        }
    }
    :deep(.el-check-tag) {
        width: 32px;
        height: 32px;
        border-radius: 6px;
        border: 1px solid #e2e4f0;
        background: #fff;
        color: #1b1d1f;
        font-size: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 400;
        &.is-checked {
            background: #4166ff;
            color: #fff;
        }
    }
    :deep(.el-select) {
        width: 114px;
        .el-select__input {
            box-shadow: none;
        }
    }
    :deep(.el-slider) {
        width: 210px;
        height: 24px;
        .el-slider__runway {
            height: 4px;
            background: #e2e4f0;
            border-radius: 2px;
            opacity: 0.8;
        }
        .el-slider__button-wrapper {
            width: 24px;
            height: 24px;
            top: -10px;
            .el-slider__button {
                width: 16px;
                height: 16px;
                background: #ffffff;
                box-shadow: 0px 0px 2px 0px rgba(173, 173, 173, 0.5);
                border: none;
            }
        }
    }
}
</style>
