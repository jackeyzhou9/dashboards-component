<template>
    <div class="time-component-options" ref="rootElement">
        <el-form ref="formRef" :model="configObj" class="form-wrap" label-position="top">
            <el-collapse v-model="activeName">
                <el-collapse-item name="timeConfig" :title="t('timeComponent')">
                    <el-form-item label="" prop="mode" class="!mb-[22px]">
                        <a-tabs
                            v-model:activeKey="configObj.mode"
                            class="time-mode-tabs"
                            @change="timeModeChange"
                        >
                            <a-tab-pane
                                v-for="v in timeModeOptions"
                                :key="v.value"
                                :tab="v.label"
                            />
                        </a-tabs>
                    </el-form-item>
                    <div class="time-config-box" v-if="configObj.mode === TimeModeEnum.List">
                        <VueDraggable
                            v-model="configObj.listConfig"
                            :animation="150"
                            ghostClass="item-ghost"
                            @end="emitConfigChange"
                            :filter="filterDrag"
                            :preventOnFilter="false"
                        >
                            <a-checkbox-group v-model:value="defaultTab" class="flex">
                                <el-form-item
                                    v-for="(v, i) in configObj.listConfig"
                                    :key="v.id"
                                    label=""
                                    :prop="`listConfig.${i}.title`"
                                    :inline-message="false"
                                    :error="
                                        !hasError(v)
                                            ? t('pleaseCompleteTheConfigurationDataFirst', true)
                                            : ''
                                    "
                                >
                                    <div class="list-config-item">
                                        <div class="item-content">
                                            <div class="flex-cs gap-[10px]">
                                                <a-tooltip :title="t('selectedByDefault', true)">
                                                    <a-checkbox :value="v.id" />
                                                </a-tooltip>
                                                <el-input
                                                    v-model="v.title"
                                                    class="flex-1"
                                                    :class="{ 'is-error': v['__error_title'] }"
                                                    :placeholder="t('pleaseEnter', true)"
                                                    @input="inputChange(i, 'title')"
                                                />
                                                <el-select
                                                    v-model="v.cycle"
                                                    class="flex-none"
                                                    :class="{ 'is-error': v['__error_cycle'] }"
                                                    :placeholder="t('pleaseSelect', true)"
                                                    popper-class="time-component-popper"
                                                    @change="inputChange(i, 'cycle')"
                                                >
                                                    <el-option
                                                        v-for="v in timeCycleOptions"
                                                        :key="v.value"
                                                        :label="v.label"
                                                        :value="v.value"
                                                    />
                                                </el-select>
                                            </div>
                                            <div class="mt-[8px]">
                                                <a-date-picker
                                                    v-if="[TimeCycleEnum.Year].includes(v.cycle)"
                                                    v-model:value="v.date"
                                                    picker="year"
                                                    class="!w-full"
                                                    :class="{ 'is-error': v['__error_date'] }"
                                                    :locale="locale"
                                                    :placeholder="t('pleaseSelect', true)"
                                                    placement="bottomLeft"
                                                    popupClassName="time-component-picker-popup"
                                                    inputReadOnly
                                                    valueFormat="YYYY"
                                                    @change="inputChange(i, 'date')"
                                                />
                                                <a-date-picker
                                                    v-else-if="
                                                        [TimeCycleEnum.Month].includes(v.cycle)
                                                    "
                                                    v-model:value="v.date"
                                                    picker="month"
                                                    class="!w-full"
                                                    :class="{ 'is-error': v['__error_date'] }"
                                                    :locale="locale"
                                                    :placeholder="t('pleaseSelect', true)"
                                                    placement="bottomLeft"
                                                    popupClassName="time-component-picker-popup"
                                                    inputReadOnly
                                                    valueFormat="YYYY-MM"
                                                    @change="inputChange(i, 'date')"
                                                />
                                                <div
                                                    v-else-if="v.cycle === TimeCycleEnum.Relative"
                                                    class="relative-time-input"
                                                >
                                                    <div class="flex-cs gap-[20px]">
                                                        <div class="flex-1">
                                                            <InputNumber
                                                                class="!w-full min-w-[98px]"
                                                                :class="{
                                                                    'is-error': v['__error_count']
                                                                }"
                                                                v-model="v.count"
                                                                :min="1"
                                                                :step="1"
                                                                :precision="0"
                                                                @input="inputChange(i, 'count')"
                                                            />
                                                        </div>
                                                        <div class="flex-none">
                                                            <el-select
                                                                v-model="v.unit"
                                                                class="!max-w-[124px]"
                                                                :class="{
                                                                    'is-error': v['__error_unit']
                                                                }"
                                                                :placeholder="
                                                                    t('pleaseSelect', true)
                                                                "
                                                                @change="inputChange(i, 'unit')"
                                                                popper-class="time-component-popper"
                                                            >
                                                                <el-option
                                                                    v-for="v in timeUnitOptions"
                                                                    :key="v.value"
                                                                    :label="v.label"
                                                                    :value="v.value"
                                                                />
                                                            </el-select>
                                                        </div>
                                                        <div class="flex-none">
                                                            <el-checkbox
                                                                v-model="v.completionCycle"
                                                                :label="t('completionCycle', true)"
                                                                @change="
                                                                    inputChange(
                                                                        i,
                                                                        'completionCycle'
                                                                    )
                                                                "
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                                <a-range-picker
                                                    v-else
                                                    v-model:value="v.dateRange"
                                                    class="!w-full"
                                                    :class="{ 'is-error': v['__error_dateRange'] }"
                                                    :locale="locale"
                                                    show-time
                                                    placement="bottomLeft"
                                                    :start-placeholder="t('startPlaceholder', true)"
                                                    :end-placeholder="t('endPlaceholder', true)"
                                                    inputReadOnly
                                                    @change="inputChange(i, 'dateRange')"
                                                    format="YYYY-MM-DD HH:mm"
                                                    valueFormat="YYYY-MM-DD HH:mm"
                                                />
                                            </div>
                                        </div>
                                        <div class="item-btns">
                                            <a-button
                                                type="text"
                                                class="left-btn"
                                                @click="removeTab(i)"
                                            >
                                                <i class="iconfont icon-a-bianzu4"></i>
                                            </a-button>
                                            <a-button
                                                type="text"
                                                class="left-btn"
                                                @click="addTab"
                                                v-if="i === configObj.listConfig.length - 1"
                                            >
                                                <i class="iconfont icon-tianjia1"></i>
                                            </a-button>
                                        </div>
                                    </div>
                                </el-form-item>
                            </a-checkbox-group>
                        </VueDraggable>
                    </div>
                    <div class="time-config-box" v-else-if="configObj.mode === TimeModeEnum.Cycle">
                        <el-form-item
                            label=""
                            prop="count"
                            :inline-message="false"
                            :error="
                                !configObj.count && configObj.count !== 0
                                    ? t('pleaseCompleteTheConfigurationDataFirst', true)
                                    : ''
                            "
                        >
                            <div class="w-full">
                                <div class="flex-cs gap-[8px] w-full">
                                    <div class="flex-none">{{ t('recent', true) }}</div>
                                    <div class="flex-none">
                                        <InputNumber
                                            class="!w-[90px]"
                                            :class="{
                                                'is-error':
                                                    !configObj.count && configObj.count !== 0
                                            }"
                                            v-model="configObj.count"
                                            :min="1"
                                            :step="1"
                                            :precision="0"
                                            @input="emitConfigChange"
                                        />
                                    </div>
                                    <div class="flex-none">{{ t('year', true) }}</div>
                                    <div class="flex-1">
                                        <el-select
                                            v-model="configObj.type"
                                            class="!w-full min-w-[124px]"
                                            :class="{
                                                'is-error': !configObj.type
                                            }"
                                            :placeholder="t('pleaseSelect', true)"
                                            @change="selectChange"
                                            popper-class="time-component-popper"
                                        >
                                            <el-option
                                                v-for="v in timeRelativeOptions"
                                                :key="v.value"
                                                :label="v.label"
                                                :value="v.value"
                                            />
                                        </el-select>
                                    </div>
                                </div>
                                <div class="mt-[8px]">
                                    <div class="flex-cs gap-[10px]">
                                        <div class="flex-1">
                                            <a-date-picker
                                                v-if="configObj.type === TimeRelativeEnum.Year"
                                                :key="TimeRelativeEnum.Year"
                                                v-model:value="configObj.defaultDate"
                                                picker="year"
                                                class="!w-full"
                                                :locale="locale"
                                                :placeholder="t('pleaseSelect', true)"
                                                placement="bottomLeft"
                                                popupClassName="time-component-picker-popup"
                                                inputReadOnly
                                                valueFormat="YYYY"
                                                @change="emitConfigChange"
                                                :disabled-date="disabledDate"
                                            />
                                            <a-date-picker
                                                v-else-if="
                                                    configObj.type === TimeRelativeEnum.Quarter
                                                "
                                                :key="TimeRelativeEnum.Quarter"
                                                v-model:value="configObj.defaultDate"
                                                picker="quarter"
                                                class="!w-full"
                                                :locale="locale"
                                                popupClassName="time-component-picker-popup"
                                                :placeholder="t('pleaseSelect', true)"
                                                placement="bottomLeft"
                                                inputReadOnly
                                                valueFormat="YYYY-Q"
                                                @change="emitConfigChange"
                                                :disabled="!configObj.isDefaultSelect"
                                                :disabled-date="disabledDate"
                                            />
                                            <a-date-picker
                                                v-else
                                                v-model:value="configObj.defaultDate"
                                                :key="TimeRelativeEnum.Month"
                                                picker="month"
                                                class="!w-full"
                                                :locale="locale"
                                                :placeholder="t('pleaseSelect', true)"
                                                placement="bottomLeft"
                                                popupClassName="time-component-picker-popup"
                                                inputReadOnly
                                                valueFormat="YYYY-MM"
                                                :disabled="!configObj.isDefaultSelect"
                                                @change="emitConfigChange"
                                                :disabled-date="disabledDate"
                                            />
                                        </div>
                                        <div class="flex-none">
                                            <el-checkbox
                                                v-model="configObj.isDefaultSelect"
                                                :label="t('selectedByDefault', true)"
                                                @change="emitConfigChange"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </el-form-item>
                    </div>
                </el-collapse-item>
                <el-collapse-item name="styleConfig" :title="t('styleConfig')">
                    <div class="px-[10px] style-config-box">
                        <el-form-item prop="tabCount" :label="t('maxDisplayTabCount', true)">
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
                                        :label="t('adaptive', true)"
                                        @change="onAdaptiveChange"
                                    />
                                </div>
                                <div class="flex-1">
                                    <el-checkbox
                                        v-model="configObj.isFull"
                                        :label="t('stretchFull', true)"
                                        :disabled="!configObj.isAdaptive"
                                        @change="emitConfigChange"
                                    />
                                </div>
                            </div>
                        </el-form-item>
                        <el-form-item
                            prop="horizontalAlign"
                            :label="t('horizontalAlignMethod', true)"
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
                        <el-form-item prop="verticalAlign" :label="t('verticalAlignMethod', true)">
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
                        <div class="flex-cs gap-[20px]">
                            <div class="flex-none">
                                <el-form-item prop="textSize" :label="t('characters', true)">
                                    <InputNumber
                                        v-model="configObj.textSize"
                                        :min="1"
                                        :max="60"
                                        :step="1"
                                        :precision="0"
                                        @change="emitConfigChange"
                                    />
                                </el-form-item>
                            </div>
                            <div class="flex-none">
                                <el-form-item
                                    prop="textSelectedColor"
                                    :label="t('selectTextConfiguration', true)"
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
                                    :label="t('unselectTextConfiguration', true)"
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
                        <div class="divider-line mt-[14px] mb-[10px]"></div>
                        <div class="flex-cs gap-[20px]">
                            <div class="flex-none">
                                <el-form-item
                                    prop="bgSelectedColor"
                                    :label="t('selectedBackgroundColor', true)"
                                >
                                    <ColorPicker
                                        v-model="configObj.bgSelectedColor"
                                        @change="emitConfigChange"
                                    />
                                </el-form-item>
                            </div>
                            <div class="flex-none">
                                <el-form-item
                                    prop="bgColor"
                                    :label="t('unselectedBackgroundColor', true)"
                                >
                                    <ColorPicker
                                        v-model="configObj.bgColor"
                                        @change="emitConfigChange"
                                    />
                                </el-form-item>
                            </div>
                        </div>
                        <el-form-item prop="borderRadius" :label="t('borderRadius', true)">
                            <div class="flex-cs gap-[20px]">
                                <div class="flex-none">
                                    <el-slider
                                        v-model="configObj.borderRadius"
                                        :min="0"
                                        :max="maxBorderRadius"
                                        :step="1"
                                        @change="emitConfigChange"
                                    />
                                </div>
                                <div class="flex-none">
                                    <InputNumber
                                        v-model="configObj.borderRadius"
                                        :min="0"
                                        :max="maxBorderRadius"
                                        :step="1"
                                        :precision="0"
                                        @change="emitConfigChange"
                                    />
                                </div>
                            </div>
                        </el-form-item>
                        <template v-if="configObj.mode === TimeModeEnum.List">
                            <div class="divider-line mt-[14px] mb-[10px]"></div>
                            <div class="form-item-title">
                                {{ t('pullDownTimeBoxConfiguration', true) }}
                            </div>
                            <div class="flex-cs gap-[20px]">
                                <div class="flex-none">
                                    <el-form-item
                                        prop="inputBgColor"
                                        :label="t('backgroundColor', true)"
                                    >
                                        <ColorPicker
                                            v-model="configObj.inputBgColor"
                                            @change="emitConfigChange"
                                        />
                                    </el-form-item>
                                </div>
                                <div class="flex-none">
                                    <el-form-item
                                        prop="inputTextColor"
                                        :label="t('colorOfText', true)"
                                    >
                                        <ColorPicker
                                            v-model="configObj.inputTextColor"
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
import { computed, nextTick, ref, watch } from 'vue'
import useTranslate from '@/hook/useTranslate'
import { ElForm, ElFormItem, FormInstance } from 'element-plus'
import { cloneDeep } from 'lodash'
import { message } from 'ant-design-vue'
import { Dayjs } from 'dayjs'
import {
    TimeComponentOptionsType,
    TimeCycleEnum,
    TimeListItemType,
    TimeModeEnum,
    TimeRelativeEnum,
    TimeUnitEnum
} from './time-component-types'
import {
    getDefaultListConfig,
    getDefaultModel
} from './time-component-contents'
import InputNumber from './common/input-number.vue'
import ColorPicker from './common/colorPicker.vue'
import zhCN from 'ant-design-vue/es/date-picker/locale/zh_CN'
import zhTW from 'ant-design-vue/es/date-picker/locale/zh_TW'
import enUS from 'ant-design-vue/es/date-picker/locale/en_US'
import dayjs from 'dayjs'
import { VueDraggable } from 'vue-draggable-plus'

const localeMap = {
    'zh-cn': zhCN,
    'zh-tw': zhTW,
    en: enUS
}
const { $t: t, locale: _locale } = useTranslate()

const emit = defineEmits<{
    (e: 'configChange', value: TimeComponentOptionsType | null): void
}>()
const prop = defineProps({
    config: {
        type: String,
        default: ''
    }
})

const activeName = ref(['timeConfig', 'styleConfig'])

const formRef = ref<FormInstance>()
const rootElement = ref()
const configObj = ref({ ...getDefaultModel() })

const locale = computed(() => localeMap[_locale.value] || enUS)
const timeModeOptions = computed(() => [
    { label: t('componentOne', true), value: TimeModeEnum.List },
    { label: t('componentTwo', true), value: TimeModeEnum.Cycle }
])
const timeCycleOptions = computed(() => [
    { label: t('year', true), value: TimeCycleEnum.Year },
    { label: t('month', true), value: TimeCycleEnum.Month },
    { label: t('date', true), value: TimeCycleEnum.Date },
    { label: t('customTime', true), value: TimeCycleEnum.Custom },
    { label: t('relativeTime', true), value: TimeCycleEnum.Relative }
])
const timeUnitOptions = computed(() => [
    { label: t('year', true), value: TimeUnitEnum.Year },
    { label: t('month', true), value: TimeUnitEnum.Month },
    { label: t('week', true), value: TimeUnitEnum.Week },
    { label: t('day', true), value: TimeUnitEnum.Day }
])
const timeRelativeOptions = computed(() => [
    { label: t('year', true), value: TimeRelativeEnum.Year },
    { label: t('quarter', true), value: TimeRelativeEnum.Quarter },
    { label: t('month', true), value: TimeRelativeEnum.Month }
])
const horizontalAlignOptions = computed(() => [
    { icon: 'icon-kaozuo', label: t('left', true), value: 'left' },
    { icon: 'icon-a-bianzu8beifen', label: t('center', true), value: 'center' },
    { icon: 'icon-a-bianzu12', label: t('right', true), value: 'right' }
])
const verticalAlignOptions = computed(() => [
    { icon: 'icon-kaoshang', label: t('top', true), value: 'top' },
    { icon: 'icon-a-bianzu8beifen', label: t('center', true), value: 'center' },
    { icon: 'icon-kaoxia', label: t('bottom', true), value: 'bottom' }
])
const maxBorderRadius = computed(() => {
    const textHeight = configObj.value.textSize * 1.5
    const padding = 7 * 2 + 4 * 2 // 文字上下边距 + 容器上下边距
    const baseHeight = textHeight + padding
    return Math.ceil(baseHeight / 2)
})
const hasError = computed(() => {
    return (item: TimeListItemType) => checkListConfigError(item)
})
const defaultTab = computed({
    get() {
        return configObj.value.defaultTab ? [configObj.value.defaultTab] : []
    },
    set(values: string[]) {
        if (!values.length) {
            configObj.value.defaultTab = null
        } else {
            configObj.value.defaultTab = values[values.length - 1]
        }
        emitConfigChange()
    }
})
const yearList = computed(() => {
    const len = configObj.value?.count || 1
    const year = new Date().getFullYear()
    const list = Array.from({ length: len }, (_, i) => ({
        label: `${year - i}`,
        value: `${year - i}`
    }))
    list.sort((a, b) => Number(a.value) - Number(b.value))
    return list
})
const startTime = computed(() => {
    if (yearList.value.length === 0) return null
    return dayjs(yearList.value[0].value)
})
const endTime = computed(() => {
    if (yearList.value.length === 0) return null
    return dayjs(yearList.value[yearList.value.length - 1].value)
})

// 禁用日期
function disabledDate(current: Dayjs) {
    // 不能选择当前日期之后
    if (!current) return false
    if (yearList.value.length === 0) return false
    if (startTime.value && current.isBefore(startTime.value, 'year')) {
        return true
    }
    if (endTime.value && current.isAfter(endTime.value, 'year')) {
        return true
    }
    return false
}
// 过滤拖拽
function filterDrag(e: DragEvent) {
    const el = e.target as HTMLElement
    if (!el) return false
    let isDrag = false
    let parent = el
    while (parent) {
        if (
            parent.classList.contains('el-input') ||
            parent.classList.contains('el-select') ||
            parent.classList.contains('el-checkbox') ||
            parent.classList.contains('ant-picker') ||
            parent.classList.contains('item-btns')
        ) {
            isDrag = true
            break
        }
        parent = parent?.parentElement
    }
    return isDrag
}
// 初始化列表配置
function initListConfig() {
    if (configObj.value.listConfig.length === 0) {
        configObj.value.listConfig.push({ ...getDefaultListConfig() })
    }
}
// 删除tab
function removeTab(i: number) {
    if (configObj.value.listConfig.length === 1) {
        message.error(t('pleaseAddAtLeastOneConfiguration', true))
        return
    }
    configObj.value.listConfig.splice(i, 1)
    nextTick(() => {
        formRef.value?.scrollToField(`listConfig.${configObj.value.listConfig.length - 1}.title`)
    })
    emitConfigChange()
}
// 添加tab
function addTab() {
    const valid = checkListConfig()
    console.log(valid)
    if (!valid) return
    configObj.value.listConfig.push({ ...getDefaultListConfig() })
    nextTick(() => {
        if (configObj.value?.listConfig?.length > 1) {
            formRef.value?.scrollToField(
                `listConfig.${configObj.value.listConfig.length - 1}.title`
            )
        }
    })
}
// 检测列表配置的错误
function checkListConfigError(item: TimeListItemType) {
    // 如果没有选择周期，检测 标题、周期、日期
    if (!item.cycle) {
        return !item['__error_title'] && !item['__error_cycle'] && !item['__error_date']
    }
    // 如果是年、月，检测 标题、日期
    else if ([TimeCycleEnum.Year, TimeCycleEnum.Month].includes(item.cycle)) {
        return !item['__error_date'] && !item['__error_title']
    }
    // 如果是日期或自定义，检测 标题、日期范围
    else if ([TimeCycleEnum.Date, TimeCycleEnum.Custom].includes(item.cycle)) {
        return !item['__error_title'] && !item['__error_dateRange']
    }
    // 如果是相对时间，检测 标题、数量、单位
    else if (item.cycle === TimeCycleEnum.Relative) {
        return !item['__error_title'] && !item['__error_count'] && !item['__error_unit']
    }
    return false
}
// 检测列表配置
function checkListConfig() {
    let error = false
    if (configObj.value.listConfig.length) {
        for (let i = 0; i < configObj.value.listConfig.length; i++) {
            const item = configObj.value.listConfig[i]
            // 如果没有选择周期，检测 标题、周期、日期
            if (!item.cycle) {
                configObj.value.listConfig[i]['__error_title'] = !item.title
                configObj.value.listConfig[i]['__error_cycle'] = !item.cycle
                configObj.value.listConfig[i]['__error_date'] = !item.date
            }
            // 如果是年、月，检测 标题、日期
            else if ([TimeCycleEnum.Year, TimeCycleEnum.Month].includes(item.cycle)) {
                configObj.value.listConfig[i]['__error_title'] = !item.title
                configObj.value.listConfig[i]['__error_date'] = !item.date
            }
            // 如果是日期或自定义，检测 标题、日期范围
            else if ([TimeCycleEnum.Date, TimeCycleEnum.Custom].includes(item.cycle)) {
                configObj.value.listConfig[i]['__error_title'] = !item.title
                configObj.value.listConfig[i]['__error_dateRange'] = !item.dateRange?.length
            }
            // 如果是相对时间，检测 标题、数量、单位
            else if (item.cycle === TimeCycleEnum.Relative) {
                configObj.value.listConfig[i]['__error_title'] = !item.title
                configObj.value.listConfig[i]['__error_count'] = !item.count && item.count !== 0
                configObj.value.listConfig[i]['__error_unit'] = !item.unit
            }
            if (!checkListConfigError(item)) {
                error = true
            }
        }
        if (error) {
            message.error(t('pleaseCompleteTheConfigurationDataFirst', true))
        }
    }
    return !error
}
// 输入框变化
function inputChange(index: number, key: string) {
    configObj.value.listConfig[index][`__error_${key}`] = false
    // 操作周期的时候，调整时间
    if (key === 'cycle') {
        if (configObj.value.listConfig[index].cycle === TimeCycleEnum.Year) {
            configObj.value.listConfig[index].date = dayjs().format('YYYY')
        } else if (configObj.value.listConfig[index].cycle === TimeCycleEnum.Month) {
            configObj.value.listConfig[index].date = dayjs().format('YYYY-MM')
        } else {
            configObj.value.listConfig[index].date = null
        }
    }
    emitConfigChange()
}
// 选择器变化
function selectChange() {
    if (configObj.value.type === TimeRelativeEnum.Year) {
        configObj.value.defaultDate = dayjs().format('YYYY')
    } else if (configObj.value.type === TimeRelativeEnum.Quarter) {
        configObj.value.defaultDate = dayjs().format('YYYY-Q')
    } else if (configObj.value.type === TimeRelativeEnum.Month) {
        configObj.value.defaultDate = dayjs().format('YYYY-MM')
    } else {
        configObj.value.defaultDate = null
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
// 时间模式变化
function timeModeChange() {
    configObj.value.defaultTab = null
    emitConfigChange()
}
// 发布配置变化
function emitConfigChange() {
    nextTick(() => {
        let params: TimeComponentOptionsType | null = null
        if (configObj.value) {
            const options: TimeComponentOptionsType = JSON.parse(prop.config || 'null')
            const { listConfig, ...config } = cloneDeep(configObj.value)
            params = {
                ...options,
                ...config,
                listConfig: listConfig.map(v => {
                    const {
                        __error_title,
                        __error_cycle,
                        __error_date,
                        __error_dateRange,
                        __error_count,
                        __error_unit,
                        ...item
                    } = v as any
                    return item
                })
            }
        }
        emit('configChange', params)
    })
}
// 设置配置对象
function setConfigObj() {
    const options: TimeComponentOptionsType = JSON.parse(prop.config || '{}')
    configObj.value = {
        ...getDefaultModel(),
        ...options
    }
    if (!prop.config) {
        emitConfigChange()
    }
}
// 校验表单
async function validate() {
    let valid = true
    // try {
    //     await formRef.value?.validate()
    //     valid = true
    // } catch (_error) {
    //     valid = false
    // }
    // 如果模式是列表，则需要校验列表配置
    if (configObj.value.mode === TimeModeEnum.List) {
        valid = checkListConfig()
    }
    return valid
}

watch(
    () => prop.config,
    () => {
        setConfigObj()
        initListConfig()
    },
    { immediate: true, deep: true }
)

defineExpose({ validate })
</script>

<style scoped lang="scss">
.time-component-options {
    --el-border: 1px solid #e2e4f0;
    --el-color-primary: #4166ff;
    .form-wrap {
        margin-top: 10px;
        :deep(.el-segmented) {
            user-select: none;
        }
    }
    .time-config-box {
        background: #ffffff;
        box-shadow: 0px 0px 4px 0px rgba(180, 180, 180, 0.5);
        border-radius: 6px;
        padding: 16px 12px;
        max-height: 500px;
        overflow-y: auto;
        :deep(.el-form-item) {
            margin-bottom: 0px;
            width: 100%;
            & + .el-form-item {
                margin-top: 10px;
            }
            &.is-error {
                margin-bottom: 20px;
                .el-form-item__error {
                    line-height: 20px;
                }
            }
        }
    }
    .list-config-item {
        display: flex;
        align-items: center;
        flex: 1;
        width: 100%;
        .item-content {
            flex: 1;
            background: #f6f6f6;
            border-radius: 6px;
            padding: 12px 10px;
        }
        .item-btns {
            flex: none;
            .ant-btn {
                display: flex;
                align-items: center;
                justify-content: center;
                line-height: 1;
                width: 20px;
                height: 20px;
                padding: 0;
                border: none;
                background: transparent;
                font-size: 16px !important;
                color: #c8cad8;
                margin-left: 4px;
                & + .ant-btn {
                    margin-top: 4px;
                }
                &:hover {
                    color: #4166ff;
                }
            }
        }
    }
    .divider-line {
        height: 1px;
        background: #e2e4f0;
        margin-left: -10px;
        margin-right: -10px;
    }
    .form-item-title {
        font-weight: 500;
        font-size: 12px;
        color: #1b1d1f;
        line-height: 18px;
        margin-bottom: 12px;
    }
    .style-config-box {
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
    }
    :deep(.ant-picker) {
        border-radius: 6px;
        border: 1px solid #e2e4f0;
        padding-right: 6px;
        &:hover {
            border-color: #4166ff;
        }
        &.ant-picker-focused {
            border-color: #4166ff;
        }
        &.is-error {
            border-color: #f5222d;
        }
        .ant-picker-input {
            input {
                font-size: var(--el-font-size-base);
                line-height: var(--el-input-height);
                text-align: center;
                &::placeholder {
                    color: var(--el-text-color-placeholder);
                }
            }
        }
        .ant-picker-suffix {
            font-size: 14px;
            margin: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 22px;
            height: 22px;
        }
        .ant-picker-clear {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 22px;
            height: 22px;
            right: 0;
        }
        &.ant-picker-range {
            .ant-picker-clear {
                right: 6px;
            }
        }
    }
    :deep(.el-collapse-item) {
        margin: 0 -10px;
        .el-collapse-item__header {
            display: flex;
            justify-content: space-between;
            margin: 0 10px;
        }
        .el-collapse-item__wrap {
            padding: 10px;
        }
        .el-collapse-item__content {
            padding: 0;
        }
    }
    :deep(.time-mode-tabs) {
        width: 100%;
        margin: 0;
        .ant-tabs-nav {
            margin: 0;
            &::before {
                display: none;
            }
        }
        .ant-tabs-nav-list {
            width: 100%;
        }
        .ant-tabs-tab {
            padding: 0 0 2px;
            height: 34px;
            user-select: none;
            flex: 1 1 50%;
            margin: 0;
            justify-content: center;
            .ant-tabs-tab-btn {
                font-weight: 400;
                font-size: 12px;
                color: #1b1d1f;
                line-height: 18px;
                text-shadow: none;
            }
        }
        .ant-tabs-content-holder {
            display: none !important;
        }
        .ant-tabs-nav-operations {
            display: none !important;
        }
    }
    :deep(.el-input) {
        --el-input-border-radius: 6px;
        --el-color-danger: #e2e4f0;
        &:hover,
        &:focus {
            --el-color-danger: #4166ff;
        }
        &.is-error {
            --el-color-danger: #f5222d;
        }
    }
    :deep(.el-input-number) {
        .el-input {
            --el-input-border-radius: 6px;
            --el-color-danger: #e2e4f0;
            &:hover,
            &:focus {
                --el-color-danger: #4166ff;
            }
        }
        &.is-error {
            .el-input {
                --el-color-danger: #f5222d;
                &:hover,
                &:focus {
                    --el-color-danger: #f5222d;
                }
            }
        }
    }
    :deep(.el-select) {
        width: 100px;
        --el-color-danger: #e2e4f0;
        &:hover,
        &:focus {
            --el-color-danger: #4166ff;
        }
        &.is-error {
            --el-color-danger: #f5222d;
        }
        .el-select__wrapper {
            border-radius: 6px;
        }
        .el-select__input {
            &:focus {
                box-shadow: none;
            }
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

<style lang="scss">
.time-component-popper {
    --el-border: 1px solid #e2e4f0;
    --el-color-primary: #4166ff;
}
.time-component-picker-popup {
    .ant-picker-body {
        .ant-picker-content {
            .ant-picker-cell-disabled {
                &::before {
                    display: none;
                }
            }
        }
    }
}
</style>
