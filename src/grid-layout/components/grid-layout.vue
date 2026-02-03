<template>
    <div class="vgl-layout">
        <!-- 基础盒子，里面放了标尺和内容，保证内容滚动不会让标尺滚动 -->
        <div
            class="vgl-layout--root"
            ref="rootRef"
            :class="{ 'is-edit': isEdit, 'auto-size': autoSize, 'is-dragging': state.isDragging }"
        >
            <div class="vgl-layout--container" ref="wrapRef">
                <!-- 提供给内容滚动的盒子 -->
                <div class="vgl-layout--scroll" ref="scrollRef" :style="[state.scrollStyle]">
                    <!-- 内容层，需要有个盒子承载，否则不好计算高度 -->
                    <div
                        ref="contentRef"
                        class="vgl-layout--content"
                        :style="[state.contentStyle, contentWarpStyle]"
                    >
                        <div
                            :style="boxStyle"
                            class="z-2 relative vgl-layout--content__box"
                            ref="contentBoxRef"
                        >
                            <slot v-if="$slots.default"></slot>
                            <template v-else>
                                <GridItem
                                    v-for="item in currentLayout"
                                    :key="item.id"
                                    v-bind="item"
                                >
                                    <slot name="item" :item="item"></slot>
                                </GridItem>
                            </template>
                        </div>
                    </div>
                </div>
                <div
                    class="vgl-layout--resize-btn is-bottom"
                    ref="resizeBottomRef"
                    v-if="isEdit"
                ></div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { CSSProperties } from 'vue'
import { ref, reactive, watch, onMounted, onBeforeUnmount, nextTick, computed, unref } from 'vue'
import GridItem from './grid-item.vue'
import {
    bottom,
    getAllCollisions,
    getLayoutItem,
    getMaxBoundary,
    validateLayout
} from '../helpers/common'
import type { LayoutItem, DragEventHandlerParams, ResizeEventHandlerParams } from '../helpers/types'
import { createContext } from '../helpers/useContext'
import { layoutProps } from '../helpers/props'
import { isNull } from '@vexip-ui/utils'
import { useEventListener, useResizeObserver, useThrottleFn } from '@vueuse/core'
import { useSelect } from '../helpers/useSelect'
import { useLine } from '../helpers/useLine'
import { useCanvasGrid } from '../helpers/useCanvasGrid'
import { useCanvasAxis } from '../helpers/useCanvasAxis'
import { useResizeSize } from '../helpers/useResizeSize'
import { useScroll } from '../helpers/useScroll'
import { emitter } from '../helpers/emitter'
import { getBgColor, invertColor } from '../helpers/color'
import scrollIntoView from 'scroll-into-view-if-needed'

const WRAP_MIN_HEIGHT = 100
const emit = defineEmits([
    'update:layout',
    'update:selectedKeys',
    'update:height',
    'update:width',
    'update:ratio'
])
const props = defineProps({
    ...layoutProps
})
const state = reactive({
    wrapWidth: 0, // 容器宽度
    wrapHeight: 0, // 容器高度
    contentWidth: 0, // 内容宽度
    contentHeight: 0, // 内容高度
    isDragging: false, // 是否正在拖拽
    endPoint: { x: 0, y: 0 }, // 结束拖拽的坐标
    scrollStyle: {} as CSSProperties, // 滚动盒子样式
    contentStyle: {} as CSSProperties // 内容样式
})

const currentLayout = ref<LayoutItem[]>([]) // 当前布局

const rootRef = ref<HTMLElement>()
const wrapRef = ref<HTMLElement>()
const scrollRef = ref<HTMLElement>()
const contentRef = ref<HTMLElement>()
const contentBoxRef = ref<HTMLElement>()
const resizeBottomRef = ref<HTMLElement>()

emitter.on('resizeEvent', resizeEventHandler)
emitter.on('dragEvent', dragEventHandler)
emitter.on('selectEvent', selectEventHandler)

const minW = computed(() => {
    const list = props.layout || []
    const _maxW = Math.max(...list.map(item => item.x + item.w))
    return _maxW
})
// 获取宽度比例
const getWidthRatio = computed(() => (props.width ? state.contentWidth / props.width : 1))
const isEdit = computed(() => props.isEdit)
const layoutWidth = computed(() => props.width || state.contentWidth || 0)
const layoutHeight = computed(() => props.height || state.contentHeight || 0)
const boxStyle = computed(() => {
    return {
        width: `${layoutWidth.value}px`,
        height: `${layoutHeight.value}px`,
        // zoom: getWidthRatio.value
        transformOrigin: '0 0',
        transform: `scale(${getWidthRatio.value})`
    }
})

const { updateAxis, updateAxisWidthAndHeight } = useCanvasAxis(rootRef, { enable: isEdit })
const { showGrid, hideGrid } = useCanvasGrid(contentRef, { enable: isEdit })
const { check, uncheck } = useLine(contentRef, { enable: isEdit, widthRatio: getWidthRatio })
const {
    mouseDown: mouseDownY,
    scrollBoxWidth,
    scrollBoxHeight,
    contentBoxHeight,
    contentBoxWidth
} = useResizeSize(scrollRef, resizeBottomRef, {
    enable: isEdit,
    widthRatio: getWidthRatio
})
const { currentKeys, clickSelect } = useSelect(contentBoxRef, currentLayout, {
    enable: isEdit,
    widthRatio: getWidthRatio
})
const { scrollX, scrollY, resetState } = useScroll(contentRef)

// 创建上下文
createContext({
    layoutProps: props,
    layoutState: state,
    layout: currentLayout,
    currentKeys: currentKeys,
    layoutWidth,
    layoutHeight,
    getWidthRatio,
    increaseItem,
    decreaseItem
})

watch(
    () => props.selectedKeys,
    () => {
        currentKeys.value = props.selectedKeys || []
        handleScrollToSelected()
    },
    { immediate: true, deep: true }
)
watch(
    () => currentKeys.value,
    () => {
        emit('update:selectedKeys', currentKeys.value)
    },
    { immediate: true, deep: true }
)
watch(
    () => props.layout,
    () => {
        currentLayout.value = props.layout || []
    },
    { immediate: true, deep: true }
)
watch(
    () => [
        state.wrapWidth,
        state.wrapHeight,
        scrollBoxHeight.value,
        contentBoxHeight.value,
        getWidthRatio.value
    ],
    () => {
        nextTick(() => {
            if (!state.wrapHeight || !state.wrapWidth) return
            updateHeight()
        })
    }
)
watch(
    () => [props.width, props.height, getWidthRatio.value, state.wrapWidth, state.wrapHeight],
    () => {
        nextTick(() => {
            if (!getWidthRatio.value) return
            const { contentHeight, contentWidth } = getContentSizeInfo()
            if (!mouseDownY.value && props.isEdit) {
                contentBoxHeight.value = Math.round(contentHeight)
                scrollBoxHeight.value = Math.min(state.wrapHeight - 20, contentBoxHeight.value)
                contentBoxWidth.value = Math.round(contentWidth)
                scrollBoxWidth.value = state.wrapWidth
            } else if (!props.isEdit) {
                contentBoxHeight.value = Math.round(contentHeight)
                contentBoxWidth.value = Math.round(contentWidth)
                scrollBoxHeight.value = state.wrapHeight
                scrollBoxWidth.value = state.wrapWidth
            }
            updateAxisWidthAndHeight(props.width, props.height, getWidthRatio.value)
        })
    },
    { immediate: true }
)
watch(
    () => contentBoxHeight.value,
    () => {
        if ((contentBoxHeight.value && isNaN(props.height as number)) || mouseDownY.value) {
            const height = Math.max(contentBoxHeight.value / getWidthRatio.value, WRAP_MIN_HEIGHT)
            emit('update:height', Math.round(height))
        }
    }
)
watch(
    () => contentBoxWidth.value,
    () => {
        if (contentBoxWidth.value && isNaN(props.width as number)) {
            const width = Math.max(contentBoxWidth.value, WRAP_MIN_HEIGHT)
            emit('update:width', Math.max(minW.value, Math.round(width)))
        } else if (
            !isNaN(props.width as number) &&
            minW.value > Math.max(props.width, WRAP_MIN_HEIGHT)
        ) {
            emit('update:width', Math.round(minW.value))
        }
    }
)
watch(
    () => getWidthRatio.value,
    () => {
        emit('update:ratio', getWidthRatio.value)
    },
    { immediate: true }
)

onMounted(() => {
    nextTick(() => {
        validateLayout(currentLayout.value)
        updateHeight()
        updateBgColor()
    })
})
onBeforeUnmount(() => {
    emitter.off('resizeEvent', resizeEventHandler)
    emitter.off('dragEvent', dragEventHandler)
    emitter.off('selectEvent', selectEventHandler)
})

const throttledScroll = useThrottleFn(e => updateAxis(e.target.scrollTop || 0), 20, true)
useEventListener(scrollRef, 'scroll', throttledScroll)
useResizeObserver(wrapRef, () => {
    state.wrapWidth = Math.ceil(wrapRef.value?.offsetWidth || 0)
    state.wrapHeight = Math.ceil(wrapRef.value?.offsetHeight || 0)
})

const itemInstances = new Map<string, any>()
// 增加元素
function increaseItem(item: any) {
    itemInstances.set(item.id, item)
}
// 减少元素
function decreaseItem(item: any) {
    itemInstances.delete(item.id)
}
// 获取内容尺寸信息
function getContentSizeInfo() {
    let contentHeight = 0
    if (isNaN(props.height as number) && state.wrapHeight) {
        contentHeight = state.wrapHeight - 20
    } else {
        contentHeight = props.height * getWidthRatio.value
    }
    let contentWidth = 0
    if (isNaN(props.width as number) && state.wrapWidth) {
        contentWidth = state.wrapWidth - 20
    } else {
        contentWidth = props.width * getWidthRatio.value
    }
    return { contentHeight, contentWidth }
}
// 获取元素
function getItem(id: string) {
    return itemInstances.get(id)
}
// 更新背景颜色
function updateBgColor() {
    const bgColor = getBgColor(unref(rootRef) || null)
    if (bgColor) {
        unref(rootRef)?.style.setProperty('--box-bg-color', invertColor(bgColor))
    }
}
// let timer: any = null
// 更新容器高度
function updateHeight() {
    // clearTimeout(timer)
    if (!state.wrapWidth) return
    // timer = setTimeout(() => {
    const paddingRight = isEdit.value ? 20 : 0
    const contentWidth = state.wrapWidth - paddingRight // 滚动内容宽度，取容器宽度减去右侧滚动条宽度
    state.scrollStyle = {
        ...(isEdit.value ? { height: `${scrollBoxHeight.value}px` } : {})
    }
    const contentHeight = Math.max(
        contentBoxHeight.value,
        bottom(currentLayout.value) * getWidthRatio.value
    )
    // console.log(
    //     Math.max(contentBoxHeight.value, bottom(currentLayout.value) * getWidthRatio.value),
    //     Math.max(contentBoxHeight.value, bottom(currentLayout.value)),
    //     contentBoxHeight.value,
    //     bottom(currentLayout.value)
    // )
    state.contentStyle = {
        ...(isEdit.value ? { width: `${contentWidth}px` } : {}),
        height: `${contentHeight}px`
    }
    if (!props.isEdit && props.width && props.height) {
        if (props.autoSize) {
            // const aspectRatio = props.width / props.height
            // 拿到容器的宽高
            const width = wrapRef.value?.offsetWidth || -1
            const height = wrapRef.value?.offsetHeight || -1
            let aspectRatio = 1
            const wRatio = props.width / width
            const hRatio = props.height / height
            if (wRatio > hRatio) {
                aspectRatio = wRatio
            } else {
                aspectRatio = hRatio
            }
            if (width !== -1 && height !== -1) {
                // // 如果宽度大于高度，则以高度为准
                // if (width / height > aspectRatio) {
                //     state.scrollStyle = {
                //         width: `${Math.ceil(height * aspectRatio)}px`,
                //         height: `${height}px`,
                //         overflow: 'hidden',
                //         'scrollbar-gutter': 'auto'
                //     }
                // } else {
                //     state.scrollStyle = {
                //         width: `${width}px`,
                //         height: `${Math.ceil(width / aspectRatio)}px`,
                //         overflow: 'hidden',
                //         'scrollbar-gutter': 'auto'
                //     }
                // }
                state.scrollStyle = {
                    width: `${Math.ceil(props.width / aspectRatio)}px`,
                    height: `${Math.ceil(props.height / aspectRatio)}px`,
                    overflow: 'hidden',
                    'scrollbar-gutter': 'auto'
                }
            }
        }
    }
    nextTick(() => {
        state.contentWidth = Math.ceil(contentRef.value?.offsetWidth || 0)
        state.contentHeight = Math.ceil(contentRef.value?.offsetHeight || 0)
        updateAxis()
    })
    // }, 20)
}
// 更新容器滚动条位置
function updateScroll() {
    if (!scrollRef.value) return
    scrollY(state.endPoint.y)
    scrollX(state.endPoint.x)
}
// 监听拖拽事件
function dragEventHandler(params: DragEventHandlerParams) {
    let item = getLayoutItem(currentLayout.value, params.id)!
    if (isNull(item)) {
        item = { h: 0, w: 0, x: 0, y: 0, z: 1, id: '' }
    }
    nextTick(() => {
        state.isDragging = params.type === 'dragmove' || params.type === 'dragstart'
    })
    item.x = params.x
    item.y = params.y
    if (!isNaN(params.diffX as number) && !isNaN(params.diffY as number) && params.event) {
        state.endPoint = { x: params.event.clientX, y: params.event.clientY }
        if (currentKeys.value.includes(params.id)) {
            const { maxL, maxT, maxR, maxB } = getMaxBoundaryPrevious(params.id)
            getItem(params.id)?.setMaxInfo({ maxL, maxT, maxR, maxB })
            for (let i = 0; i < currentKeys.value.length; i++) {
                if (currentKeys.value[i] === params.id) continue
                const selectItem = getItem(currentKeys.value[i])
                if (!selectItem) continue
                selectItem.setDragging(params.type, { x: params.diffX, y: params.diffY })
            }
        }
    }
    updateScroll()
    checkLine(item)
    showGrid()
    if (params.type === 'dragend') {
        uncheck()
        hideGrid()
        resetState()
    }
    emit('update:layout', currentLayout.value)
}
// 监听缩放事件
function resizeEventHandler(params: ResizeEventHandlerParams) {
    let item = getLayoutItem(currentLayout.value, params.id)!
    if (isNull(item)) {
        item = { h: 0, w: 0, x: 0, y: 0, z: 1, id: '' }
    }
    nextTick(() => {
        state.isDragging = params.type === 'resizestart' || params.type === 'resizemove'
    })
    item.w = params.w
    item.h = params.h
    if (params.event) {
        state.endPoint = { x: params.event.clientX, y: params.event.clientY }
    }
    updateScroll()
    checkLine(item)
    showGrid()
    if (params.type === 'resizeend') {
        uncheck()
        hideGrid()
        resetState()
    }
    emit('update:layout', currentLayout.value)
}
// 监听选中事件
function selectEventHandler(id: string) {
    clickSelect(id)
    emit('update:selectedKeys', currentKeys.value)
}
// 获取基础最大边界
function getMaxBoundaryPrevious(id: string) {
    let maxL = NaN
    let maxT = NaN
    let maxR = NaN
    let maxB = NaN
    let currentKeysAll = [...currentKeys.value]
    if (!currentKeysAll.includes(id)) {
        currentKeysAll = [id]
    }
    const layoutList = currentKeysAll.map(v => getItem(v)!)
    for (let i = 0; i < layoutList.length; i++) {
        const item = layoutList[i]
        if (!item) continue
        const { previousX, previousY, w, h } = item.getBaseInfo()
        maxL = isNaN(maxL) ? previousX : Math.min(maxL, previousX)
        maxT = isNaN(maxT) ? previousY : Math.min(maxT, previousY)
        maxR = isNaN(maxR) ? previousX + w : Math.max(maxR, previousX + w)
        maxB = isNaN(maxB) ? previousY + h : Math.max(maxB, previousY + h)
    }
    return { maxL, maxT, maxR, maxB }
}
// 检测辅助线
function checkLine(item: LayoutItem) {
    if (!item) return
    let currentKeysAll = [...currentKeys.value]
    let layoutList: LayoutItem[] = []
    // 如果当前拖动的元素没有被选中，则不和选中的元素作为一列
    if (!currentKeysAll.includes(item.id)) {
        currentKeysAll = [item.id]
        layoutList = [getLayoutItem(currentLayout.value, item.id)!]
    } else {
        layoutList = currentKeysAll.map(v => getLayoutItem(currentLayout.value, v)!)
    }
    // 获取其他元素
    const elList: HTMLElement[] = []
    for (let i = 0; i < currentLayout.value.length; i++) {
        const layout = currentLayout.value[i]
        // 排除自己和已选中的元素
        if (currentKeysAll.includes(layout.id)) continue
        const selectItem = getItem(layout.id)
        if (!selectItem) continue
        elList.push(selectItem.getEl())
    }
    const { left, top, right, bottom } = getMaxBoundary(layoutList)
    check({ left: left, top: top, right: right, bottom: bottom }, elList)
}
// 获取叠在一起的元素
function getSortCollisions(id: string) {
    const layoutItem = getLayoutItem(currentLayout.value, id)
    if (!layoutItem) return []
    // 拿到叠在一起的元素
    let collisions = getAllCollisions(currentLayout.value, layoutItem)
    // 过滤隐藏的元素
    collisions = collisions.filter(v => !v.hide || v.status === 'hide')
    // 按照层级排序
    collisions = [...collisions, layoutItem].sort((a, b) => (a?.z || 0) - (b?.z || 0))
    // 检查是否有相同层级的元素，如果有，则先将列表按照排序重新更新层级
    const isSameLevel = collisions.some((item, i) => item.z === collisions[i + 1]?.z)
    if (isSameLevel) {
        collisions = collisions.map((item, i) => {
            item.z = collisions[collisions.length - 1].z + i
            return item
        })
    }
    return collisions
}
// 获取一个空元素位置
function getEmptyItem(options?: { w: number; h: number }): Partial<LayoutItem> {
    const x = 0
    const y = 0
    // 默认宽度的 1/4
    const w = options?.w || props.width / 4
    const h = options?.h || w / 2
    // 获取到最大的 z-index
    const maxZIndex = currentLayout.value.length
        ? Math.max(...currentLayout.value.map(item => item.z || 0))
        : 0
    const z = maxZIndex + 1
    return { x, y, w, h, z, id: `${Date.now()}` }
}
// 上移一层
function prevLevel(id: string) {
    // 拿到叠在一起的元素
    const collisions = getSortCollisions(id)
    if (!collisions.length) return
    const index = collisions.findIndex(item => item.id === id)
    if (index === collisions.length - 1 || index === -1) return
    const prevSort = collisions[index + 1].z
    const currentSort = collisions[index].z
    if (prevSort === currentSort) {
        formatLayoutSort()
        return prevLevel(id)
    }
    collisions[index + 1].z = currentSort
    collisions[index].z = prevSort
    emit('update:layout', currentLayout.value)
}
// 下移一层
function nextLevel(id: string) {
    // 拿到叠在一起的元素
    const collisions = getSortCollisions(id)
    if (!collisions.length) return
    const index = collisions.findIndex(item => item.id === id)
    if (index === 0 || index === -1) return
    const prevSort = collisions[index - 1].z
    const currentSort = collisions[index].z
    if (prevSort === currentSort) {
        formatLayoutSort()
        return nextLevel(id)
    }
    collisions[index - 1].z = currentSort
    collisions[index].z = prevSort
    emit('update:layout', currentLayout.value)
}
// 整理一下整个布局的排序
function formatLayoutSort() {
    if (!currentLayout.value?.length) return
    // 按 z 值从小到大排序
    currentLayout.value.sort((a, b) => a.z - b.z)
    // 将重复的 z 值的元素的 z 值 +1
    for (let i = 0; i < currentLayout.value.length; i++) {
        const item = currentLayout.value[i]
        item.z = i + 1
    }
    console.log(currentLayout.value)
    emit('update:layout', currentLayout.value)
}
// 滚动到选中元素
function handleScrollToSelected() {
    if (!currentKeys.value.length) return
    // 拿到 top 最高的元素
    const layoutList = currentKeys.value.map(v => getLayoutItem(currentLayout.value, v)!)
    let firstItem = layoutList[0]
    for (let i = 0; i < currentKeys.value.length; i++) {
        const key = currentKeys.value[i]
        const item = getLayoutItem(currentLayout.value, key)
        if (!item) continue
        if (item.y < firstItem.y) {
            firstItem = item
        }
    }
    if (!firstItem) return
    const el = getItem(firstItem.id)?.getEl()
    if (!el) return
    scrollIntoView(el, {
        behavior: 'smooth',
        block: 'center',
        inline: 'center',
        scrollMode: 'if-needed',
        skipOverflowHiddenElements: true
    })
}

defineExpose({ getEmptyItem, prevLevel, nextLevel, updateBgColor })
</script>
