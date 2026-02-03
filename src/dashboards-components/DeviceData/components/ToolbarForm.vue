<template>
    <div class="toolbar-form">
        <div class="flex-cs">
            <div class="w-[260px]">
                <a-select
                    v-model:value="state.type"
                    :options="chartModeOptionsFormat"
                    allowClear
                    @change="onChange('type')"
                    class="w-full"
                />
            </div>
            <div class="w-[146px] ml-[14px]" v-if="!state.useCustomTime">
                <a-select
                    v-model:value="state.lastTime"
                    :placeholder="t('pleaseSelectAPastTime', true)"
                    class="w-full"
                    :allowClear="false"
                    :options="lastTimeOptionsFormat"
                    @change="onChange('timeChange')"
                />
            </div>
            <div class="w-[320px] ml-[14px]" v-else>
                <DateRangePicker
                    format="YYYY-MM-DD HH:mm:ss"
                    class="w-full"
                    :placeholder="[t('startTime', true), t('endTime', true)]"
                    v-model:value="state.timeRange"
                    :maxRange="[1, 'year']"
                    @change="onChange('timeChange')"
                />
            </div>
            <div class="ml-[10px]">
                <a-checkbox v-model:checked="state.useCustomTime" @change="onCustomChange">{{
                    t('custom', true)
                }}</a-checkbox>
            </div>
        </div>
        <div class="flex-cs gap-[12px] toolbar-right">
            <a-button type="primary" class="!w-[32px] flex-c" @click="onSave">
                <ButtonSave />
            </a-button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { useI18n } from '@/toolkit/translate'
import DateRangePicker from '@/components/common/DateRangePicker.vue'
import ButtonSave from '@/components/icon/ButtonSave.vue'
import { chartModeOptions, getDefaultHistoryItem, lastTimeOptions } from '../helper/contents'
import { InfluxTimeInterval, InfluxTimeIntervalMap } from '../helper/types'
import { useDeviceContext } from '../helper/useDeviceContext'
import dayjs from 'dayjs'

const { t } = useI18n()
const emit = defineEmits(['save', 'timeChange'])

const defaultValue = getDefaultHistoryItem()
const { currentItem, setCurrentItem } = useDeviceContext()
const state = reactive({
    type: defaultValue.chartType,
    timeRange: [...defaultValue.timeRange],
    lastTime: defaultValue.lastTime,
    useCustomTime: defaultValue.useCustomTime
})

const lastTimeOptionsFormat = computed(() =>
    lastTimeOptions.map(item => ({ ...item, label: t(item.label, true) }))
)
const chartModeOptionsFormat = computed(() =>
    chartModeOptions.map(item => ({ ...item, label: t(item.label, true) }))
)

watch(
    () => currentItem.value,
    val => {
        state.type = val?.chartType || defaultValue.chartType
        state.lastTime = val?.lastTime || defaultValue.lastTime
        // @ts-ignore
        state.timeRange = (val?.timeRange || [...defaultValue.timeRange]).map(v => dayjs(v))
        state.useCustomTime = val?.useCustomTime || defaultValue.useCustomTime
    },
    { immediate: true }
)
// 自定义时间变更
function onCustomChange() {
    if (state.useCustomTime) {
        // 获取时间间隔
        const getDate = InfluxTimeIntervalMap[state.lastTime]
        // 转换为时间区间
        state.timeRange = getDate() as any[] as string[]
    } else {
        // 获取时间间隔
        const start = state.timeRange[0]
        const end = state.timeRange[1]
        const diffMinute = dayjs(end).diff(dayjs(start), 'minute')
        const diffHour = dayjs(end).diff(dayjs(start), 'hours')
        const diffDay = dayjs(end).diff(dayjs(start), 'day')
        // 获取时间间隔
        let diffInfluxTimeInterval = state.lastTime
        if (diffDay > 0) {
            diffInfluxTimeInterval = `${diffDay}d` as InfluxTimeInterval
        } else if (diffHour > 0) {
            diffInfluxTimeInterval = `${diffHour}h` as InfluxTimeInterval
        } else if (diffMinute > 0) {
            diffInfluxTimeInterval = `${diffMinute}m` as InfluxTimeInterval
        }
        // 判断时间间隔是否可用，可用则填充
        state.lastTime = InfluxTimeIntervalMap[diffInfluxTimeInterval]
            ? (diffInfluxTimeInterval as InfluxTimeInterval)
            : state.lastTime
    }
    onChange('timeChange')
}
// 变更
function onChange(type) {
    if (!currentItem.value?.id) return

    setCurrentItem({
        ...currentItem.value,
        chartType: state.type,
        // @ts-ignore
        timeRange: state.timeRange.map(v => v.toISOString()),
        lastTime: state.lastTime,
        useCustomTime: state.useCustomTime
    })
    type === 'timeChange' && emit('timeChange')
}
// 保存
function onSave() {
    emit('save')
}
</script>

<style scoped lang="scss">
.toolbar-form {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0;
    gap: 12px;
    .toolbar-right {
        .ant-btn {
            width: 76px;
            height: 32px;
            border-radius: 6px;
            font-weight: 400;
            font-size: 12px;
            color: #ffffff;
        }
    }
}
</style>
