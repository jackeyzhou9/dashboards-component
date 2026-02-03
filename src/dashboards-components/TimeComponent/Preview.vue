<template>
    <div
        class="time-component-preview"
        :class="{ 'is-dragging': isDragging, 'is-resizing': isResizing }"
    >
        <div class="body--time-box" :class="bodyClass" ref="bodyRef">
            <CycleComp
                v-if="config?.mode === TimeModeEnum.Cycle"
                v-model="state.selectTime"
                :wrapWidth="state.wrapWidth"
                :config="config"
                :zoom="zoom"
                @change="changeTime"
            />
            <ListComp
                v-else
                v-model="state.selectId"
                v-model:dateRange="state.dateRange"
                :config="config"
                :zoom="zoom"
                :wrapWidth="state.wrapWidth"
                @change="changeTime"
            />
        </div>
    </div>
</template>

<script setup lang="ts">
import {
    TimeComponentOptionsType,
    TimeCycleEnum,
    TimeModeEnum,
    TimeRelativeEnum,
    TimeUnitEnum
} from './helpers/types'
import { PropType } from 'vue'
import CycleComp from './timeComp/CycleComp.vue'
import ListComp from './timeComp/ListComp.vue'
import { useResizeObserver } from '@vueuse/core'
import { useDashboardStore as useDashboardsStore } from '@/composables/useDashboardStore'
import dayjs from 'dayjs'
import { relativeUnitMap } from './helpers/contents'
import { useEmitter } from '@/grid-layout/helpers/emitter'

const dashboardsStore = useDashboardsStore()

const weekArr = [7, 1, 2, 3, 4, 5, 6]
type RelativeDateType = { count: number; unit: TimeUnitEnum }
const props = defineProps({
    config: {
        type: Object as PropType<TimeComponentOptionsType>,
        default: null
    },
    panelId: {
        type: String,
        default: ''
    },
    isDragging: {
        type: Boolean,
        default: false
    },
    isResizing: {
        type: Boolean,
        default: false
    },
    zoom: {
        type: Number,
        default: 1
    }
})

const [emitCloseMenu] = useEmitter('closeMenu', { subId: props.panelId })

const bodyRef = ref<HTMLDivElement>()
const state = reactive({
    year: null as string | null,
    selectTime: null as string | null,
    selectId: null as string | null,
    dateRange: null as string[] | null,
    wrapWidth: 0,
    wrapHeight: 0
})

const bodyClass = computed(() => {
    return [
        ...(props.config?.verticalAlign ? [`tab--vertical-${props.config?.verticalAlign}`] : []),
        ...(props.config?.horizontalAlign
            ? [`tab--horizontal-${props.config?.horizontalAlign}`]
            : [])
    ]
})
const currentData = computed(() => {
    if (props.config?.mode === TimeModeEnum.Cycle) {
        return formatDateRange(state.selectTime, props?.config?.type)
    }
    const listConfig = props.config?.listConfig || []
    const item = listConfig.find(v => v.id === state.selectId)
    // 如果是年月，则返回年月
    if ([TimeCycleEnum.Year, TimeCycleEnum.Month].includes(item?.cycle)) {
        return formatDateRange(item?.date, item?.cycle, item?.completionCycle)
    }
    // 如果是日期，则返回日期
    if (item?.cycle === TimeCycleEnum.Date) {
        return formatDateRange(item?.dateRange, item?.cycle, item?.completionCycle)
    }
    // 如果是相对时间，则返回相对时间
    if (item?.cycle === TimeCycleEnum.Relative) {
        return formatDateRange(
            { count: item?.count, unit: item?.unit },
            item?.cycle,
            item?.completionCycle
        )
    }
    return state.dateRange || null
})

useResizeObserver(bodyRef, () => {
    state.wrapWidth = Math.ceil(bodyRef.value?.offsetWidth || 0)
    state.wrapHeight = Math.ceil(bodyRef.value?.offsetHeight || 0)
})

watch(
    () => props.config,
    () => {
        if (props.config?.mode === TimeModeEnum.Cycle && !state.selectTime) {
            state.selectTime = props.config?.isDefaultSelect
                ? props.config?.defaultDate || null
                : null
        } else if (props.config?.mode === TimeModeEnum.List) {
            const item = props.config?.listConfig.find(v => state.selectId === v.id)
            if (item) return
            state.selectId = props.config?.defaultTab || null
        }
    },
    { deep: true, immediate: true }
)

watch(
    () => currentData.value,
    () => {
        dashboardsStore.setPanelTimeConfig(props.panelId, currentData.value)
    },
    { deep: true, immediate: true }
)

function formatDateRange(
    date: string | string[] | RelativeDateType,
    type: TimeRelativeEnum | TimeCycleEnum,
    completionCycle = false
) {
    if (!date) return null
    if (Array.isArray(date)) return date
    // 如果是年
    if ([TimeRelativeEnum.Year, TimeCycleEnum.Year].includes(type)) {
        const start = dayjs(`${date}`).startOf('year').format('YYYY-MM-DD HH:mm')
        const end = dayjs(`${date}`).endOf('year').format('YYYY-MM-DD HH:mm')
        return [start, end]
    }
    // 如果是月
    if ([TimeRelativeEnum.Month, TimeCycleEnum.Month].includes(type)) {
        const start = dayjs(`${date}`).startOf('month').format('YYYY-MM-DD HH:mm')
        const end = dayjs(`${date}`).endOf('month').format('YYYY-MM-DD HH:mm')
        return [start, end]
    }
    // 如果是季度
    if ([TimeRelativeEnum.Quarter].includes(type as TimeRelativeEnum)) {
        const arr = (date as string)?.split('-')
        const year = arr?.[0]
        const quarter = arr?.[1]
        const mStart = Number(quarter) * 3 - 2
        const mEnd = Number(quarter) * 3
        const start = dayjs(`${year}-${mStart}`).startOf('month').format('YYYY-MM-DD HH:mm')
        const end = dayjs(`${year}-${mEnd}`).endOf('month').format('YYYY-MM-DD HH:mm')
        return [start, end]
    }
    // 如果是日
    if (type === TimeCycleEnum.Relative) {
        const count = (date as RelativeDateType)?.count
        const unit = (date as RelativeDateType)?.unit
        const curUnit = relativeUnitMap[unit] as any
        const curDate = dayjs()
        // 拿到当前时间作为结束时间
        let end = curDate.format('YYYY-MM-DD HH:mm')
        //
        let start = curDate
            .subtract(count - 1, curUnit)
            .startOf(curUnit)
            .format('YYYY-MM-DD HH:mm')
        // 如果需要补全周期
        if (completionCycle) {
            const curWeek = curDate.day()
            // 判断当前年是否结束
            const isYearEnd = curDate.isSame(curDate.endOf('year'), 'year')
            const isMonthEnd = curDate.isSame(curDate.endOf('month'), 'month')
            const isWeekEnd = curDate.isSame(curDate.endOf('week'), 'week')
            const isDayEnd = curDate.isSame(curDate.endOf('date'), 'date')
            // 如果当前年还没结束，则取上一年
            if (unit === TimeUnitEnum.Year && isYearEnd) {
                end = curDate.subtract(1, 'year').endOf('year').format('YYYY-MM-DD HH:mm')
                start = dayjs(end)
                    .subtract(count - 1, 'year')
                    .startOf('year')
                    .format('YYYY-MM-DD HH:mm')
            }
            // 如果当前月还没结束，则取上个月
            else if (unit === TimeUnitEnum.Month && isMonthEnd) {
                end = curDate.subtract(1, 'month').endOf('month').format('YYYY-MM-DD HH:mm')
                start = dayjs(end)
                    .subtract(count - 1, 'month')
                    .startOf('month')
                    .format('YYYY-MM-DD HH:mm')
            }
            // 如果当前周还没结束，则取上周
            else if (unit === TimeUnitEnum.Week && isWeekEnd) {
                const diffDay = weekArr[curWeek % 7]
                end = curDate.subtract(diffDay, 'day').endOf('week').format('YYYY-MM-DD HH:mm')
                start = dayjs(end)
                    .subtract(count - 1, 'week')
                    .startOf('week')
                    .format('YYYY-MM-DD HH:mm')
            }
            // 如果当前天还没结束，则取昨天
            else if (unit === TimeUnitEnum.Day && isDayEnd) {
                end = curDate.subtract(1, 'day').endOf('day').format('YYYY-MM-DD HH:mm')
                start = dayjs(end)
                    .subtract(count - 1, 'day')
                    .startOf('day')
                    .format('YYYY-MM-DD HH:mm')
            }
        }
        return [start, end]
    }
}
function changeTime() {
    emitCloseMenu()
}
</script>

<style scoped lang="scss">
.time-component-preview {
    width: 100%;
    height: 100%;
    .body--time-box {
        height: 100%;
        overflow: hidden;
        display: flex;
        &.tab--vertical-top {
            align-items: flex-start;
        }
        &.tab--vertical-center {
            align-items: center;
        }
        &.tab--vertical-bottom {
            align-items: flex-end;
        }
        &.tab--horizontal-left {
            justify-content: flex-start;
        }
        &.tab--horizontal-center {
            justify-content: center;
        }
        &.tab--horizontal-right {
            justify-content: flex-end;
        }
    }
    // 处理拖动或缩放时，ink-bar 到处跑
    &.is-dragging,
    &.is-resizing {
        .body--tab-box {
            :deep(.tab-comp) {
                .ant-tabs {
                    .ant-tabs-ink-bar {
                        transition: none;
                    }
                }
            }
        }
    }
}
</style>
