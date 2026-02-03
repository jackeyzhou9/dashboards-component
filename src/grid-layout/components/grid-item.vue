<template>
    <transition name="fade">
        <section
            v-if="!isHide || status !== null"
            v-show="status !== 'hide'"
            ref="wrapperRef"
            :id="`id_${id}`"
            class="vgl-item"
            :class="[className, $attrs.class]"
            :style="[state.style, customStyle]"
            @touchmove="onResetPrevent"
            @mousemove="onResetPrevent"
            @touchstart="onTouchStart"
            @touchend="onTouchEnd"
            @mousedown="onTouchStart"
            @mouseup="onTouchEnd"
        >
            <div class="vgl-item__drag" v-if="isEdit">
                <div class="vgl-item__drag-item vgl-item__drag-item--top"></div>
                <div class="vgl-item__drag-item vgl-item__drag-item--right"></div>
                <div class="vgl-item__drag-item vgl-item__drag-item--bottom"></div>
                <div class="vgl-item__drag-item vgl-item__drag-item--left"></div>
            </div>
            <div :style="boxStyle" class="w-full h-full overflow-hidden">
                <slot
                    :renderKey="state.reRenderKey"
                    :zoom="zoom"
                    :widthRatio="getWidthRatio"
                    :isDragging="state.isDragging"
                    :isResizing="state.isResizing"
                />
                <span
                    :class="resizerClass"
                    v-if="showResizable"
                    :style="{ transform: `scale(${zoom})`, transformOrigin: '0px 0px' }"
                ></span>
            </div>
        </section>
    </transition>
</template>

<script setup lang="ts">
import { computed, CSSProperties, onBeforeUnmount, reactive, ref, watch, watchEffect } from 'vue'
import {
    clamp,
    setTransform,
    createCoreData,
    getControlPosition,
    getOriginalDimensions
} from '../helpers/common'
import { nextTickOnce, throttle } from '@vexip-ui/utils'
import interact from 'interactjs'
import { useContext } from '../helpers/useContext'
import { layoutItemProps } from '../helpers/props'
import { emitter } from '../helpers/emitter'

let timer: ReturnType<typeof setTimeout>
const {
    layout,
    currentKeys,
    layoutProps,
    layoutState,
    getWidthRatio,
    increaseItem,
    decreaseItem,
    layoutWidth,
    layoutHeight
} = useContext()

defineOptions({
    inheritAttrs: false
})

const props = defineProps({
    ...layoutItemProps
})
if (!layout) {
    throw new Error('[grid-layout-plus]: missing layout store, GridItem must under a GridLayout.')
}
const state = reactive({
    reRenderKey: '', // 重新渲染 key
    isDragging: false, // 是否正在拖拽
    isResizing: false, // 是否正在调整大小
    dragging: { top: -1, left: -1 },
    resizing: { width: -1, height: -1 },
    style: {} as CSSProperties,
    boxStyle: {} as CSSProperties
})

const interactObj = ref<InstanceType<typeof import('@interactjs/types').Interactable> | null>(null)
const wrapperRef = ref<HTMLElement>()

const isEdit = computed(() => props.isEdit || layoutProps.isEdit)
const isDraggable = computed(() => props.isDraggable || layoutProps.isDraggable)
const isResizable = computed(() => props.isResizable || layoutProps.isResizable)
const isHide = computed(() => props.hide)
const showResizable = computed(() => isResizable.value && isEdit.value)
const className = computed(() => ({
    'is-resizing': state.isResizing,
    'is-dragging': state.isDragging,
    'is-select': currentKeys.value.includes(props.id as string),
    'is-edit': isEdit.value,
    'is-hide': isHide.value || props.status === 'hide'
}))
const resizerClass = computed(() => ['vgl-item__resizer'])
const minWidth = computed(() => Math.max(1 * getWidthRatio.value, props.minW))
const minHeight = computed(() => Math.max(1 * getWidthRatio.value, props.minH))
const maxWidth = computed(() => Math.max(1, props.maxW))
const maxHeight = computed(() => Math.max(1, props.maxH))
const zoom = computed(() => 1 / getWidthRatio.value)
const boxStyle = computed(() => {
    if (!props.isScale) return {}
    return {
        ...state.boxStyle,
        transformOrigin: '0 0',
        transform: `scale(${zoom.value})`
        // zoom: zoom.value
        // transformOrigin: '0 0',
        // transform: `scale(${1 / getWidthRatio.value})`
    }
})

watch(
    () => [isEdit.value, props.hide, props.status],
    () => {
        if ((props.hide && props.status === 'hide') || !isEdit.value) {
            destroyInteract()
            return
        }
        injectInteract()
        nextTickOnce(tryMakeResizable)
        nextTickOnce(tryMakeDraggable)
    }
)
watch(
    () => isDraggable.value,
    () => {
        nextTickOnce(tryMakeDraggable)
    },
    { immediate: true }
)
watch(
    () => isResizable.value,
    () => {
        nextTickOnce(tryMakeResizable)
    },
    { immediate: true }
)
watch(
    () => getWidthRatio.value,
    () => {
        nextTickOnce(tryMakeResizable)
        nextTickOnce(createStyle)
        setReRenderKey()
    }
)
watch(
    () => props.z,
    () => {
        nextTickOnce(createStyle)
    }
)
watch(
    () => [layoutState?.contentWidth, layoutState?.contentHeight, props.w, props.h],
    () => {
        setReRenderKey()
    },
    { immediate: true }
)

let innerX = props.x || 0 // 内部 x 坐标
let innerY = props.y || 0 // 内部 y 坐标
let innerW = props.w || 0 // 内部宽度
let innerH = props.h || 0 // 内部高度
let lastX = NaN // 上一次 x 坐标
let lastY = NaN // 上一次 y 坐标
let lastW = NaN // 上一次宽度
let lastH = NaN // 上一次高度
let previousX = -1 // 原始 x 坐标
let previousY = -1 // 原始 y 坐标
let maxInfo = null as { maxL: number; maxT: number; maxR: number; maxB: number } | null

watchEffect(() => {
    innerX = props.x || 0
    innerY = props.y || 0
    innerH = props.h || 0
    innerW = props.w || 0
    nextTickOnce(createStyle)
})

/** 重新渲染 key */
function setReRenderKey() {
    if (!layoutState?.contentWidth || !layoutState?.contentHeight) return
    clearTimeout(timer)
    timer = setTimeout(() => {
        state.reRenderKey = `w_${layoutState?.contentWidth}_${layoutState?.contentHeight}_${props.w || 0}_${props.h || 0}`
    }, 200)
}
/** 创建样式 */
function createStyle() {
    innerX = props.x || 0
    innerW = props.w || 0
    const pos = calcPosition(innerX, innerY, innerW, innerH)
    // 如果正在拖拽
    if (state.isDragging) {
        pos.top = state.dragging.top
        pos.left = state.dragging.left
    }
    // 如果正在调整大小
    if (state.isResizing) {
        pos.width = state.resizing.width
        pos.height = state.resizing.height
    }
    const style = setTransform(pos.top, pos.left!, pos.width, pos.height)
    style.zIndex = ((props.z || 0) + 1) * 10
    state.style = {
        ...style,
        '--ratio-width': getWidthRatio.value
        // outlineWidth: `${3 / getWidthRatio.value}px`
        // width: `${pos.width / getWidthRatio.value}px`,
        // height: `${pos.height / getWidthRatio.value}px`,
        // transformOrigin: '0 0',
        // transform: `scale(${1 / getWidthRatio.value})`
    }
    state.boxStyle = {
        width: `${pos.width * getWidthRatio.value}px`,
        height: `${pos.height * getWidthRatio.value}px`
    }
}
/** 计算位置 */
function calcPosition(x = 0, y = 0, w = 0, h = 0) {
    const offsetX = x
    const offsetY = y
    const width = w === Infinity ? w : w
    const height = h === Infinity ? h : h
    return { left: offsetX, top: offsetY, width: width, height: height }
}
/** 将 x 和 y 坐标从像素转换为网格单位 */
function calcXY(_left: number, _top: number) {
    let x = _left
    let y = _top
    x = clamp(x, layoutWidth.value - innerW)
    y = clamp(y, layoutHeight.value - innerH)
    return { x, y }
}
/** 将宽高从像素转换为网格单位 */
function calcWH(_width: number, _height: number) {
    let w = _width
    let h = _height
    w = clamp(w, layoutWidth.value - innerX)
    h = clamp(h, layoutHeight.value - innerY)
    return { w, h }
}

/** 初始化 interact 实例 */
function tryInteract() {
    if (!isEdit.value) return
    if (!interactObj.value && wrapperRef.value) {
        interactObj.value = interact(wrapperRef.value)
        interactObj.value.styleCursor(true)
    }
}
let dragEventSet = false // 是否已经绑定拖拽事件
let resizeEventSet = false // 是否已经绑定调整大小事件
const instance = {
    id: props.id,
    setDragging,
    getBaseInfo,
    setMaxInfo,
    getEl
}
/** 销毁 interact 实例 */
function destroyInteract() {
    if (interactObj.value) {
        interactObj.value.unset()
        interactObj.value = null
    }
    decreaseItem(instance)
    dragEventSet = false
    resizeEventSet = false
}
/** 注入 interact 实例 */
function injectInteract() {
    increaseItem(instance)
}

const throttleDrag = throttle(handleDrag)
/** 初始化拖拽 */
function tryMakeDraggable() {
    tryInteract()
    if (!interactObj.value) return
    // 如果当前是不可拖拽状态或者不是编辑状态，则禁用拖拽
    if (!isDraggable.value || !isEdit.value) {
        interactObj.value.draggable({ enabled: false })
        return
    }
    interactObj.value.draggable({
        ignoreFrom: props.dragIgnoreFrom,
        allowFrom: props.dragAllowFrom,
        ...props.dragOption
    })
    if (!dragEventSet) {
        dragEventSet = true
        interactObj.value.on('dragstart dragmove dragend', event => {
            if (event.type === 'dragstart') {
                disableContextMenu()
            } else if (event.type === 'dragend') {
                enableContextMenu()
            }
            event.type === 'dragmove' ? throttleDrag(event) : handleDrag(event)
        })
    }
}
// 右键菜单
function handleContextMenu(event: MouseEvent) {
    event.preventDefault()
}
// 禁用右键菜单
function disableContextMenu() {
    window.addEventListener('contextmenu', handleContextMenu)
}
// 恢复右键菜单
function enableContextMenu() {
    window.removeEventListener('contextmenu', handleContextMenu)
}
/** 拖拽事件处理 */
function handleDrag(event: MouseEvent) {
    // 如果当前不是编辑状态或者正在调整大小，则不处理
    if (!isEdit.value || state.isResizing) return
    const type = event.type as 'dragmove' | 'dragstart' | 'dragend'
    // 排除掉一些意外情况
    if ((type === 'dragstart' && state.isDragging) || (type !== 'dragstart' && !state.isDragging)) {
        return
    }
    const position = getControlPosition(event)
    const x = position.x / getWidthRatio.value
    const y = position.y / getWidthRatio.value
    const target = event.target as HTMLElement
    if (!target.offsetParent) return
    const newPosition = { top: 0, left: 0 }
    switch (type) {
        case 'dragstart': {
            maxInfo = null
            previousX = innerX
            previousY = innerY
            const parentRect = getOriginalDimensions(target.offsetParent, getWidthRatio.value) // 父容器的位置
            const clientRect = getOriginalDimensions(target, getWidthRatio.value) // 容器的位置
            newPosition.left = clientRect.left - parentRect.left // 计算容器相对于父容器的 x 位置
            newPosition.top = clientRect.top - parentRect.top // 计算容器相对于父容器的 y 位置
            state.dragging = newPosition // 记录拖拽开始位置
            state.isDragging = true // 设置拖拽状态
            break
        }
        case 'dragmove': {
            const coreEvent = createCoreData(lastX, lastY, x, y) // 创建核心数据
            newPosition.top = state.dragging.top + coreEvent.deltaY
            newPosition.left = state.dragging.left + coreEvent.deltaX
            // 控制一下边界值
            if (layoutProps.isBounded) {
                const { minBoundaryY, maxBoundaryY, minBoundaryX, maxBoundaryX } = getBoundary()
                newPosition.top = clamp(newPosition.top, maxBoundaryY, minBoundaryY)
                newPosition.left = clamp(newPosition.left, maxBoundaryX, minBoundaryX)
            }
            state.dragging = newPosition // 记录新位置
            break
        }
        case 'dragend': {
            const parentRect = getOriginalDimensions(target.offsetParent, getWidthRatio.value) // 父容器的位置
            const clientRect = getOriginalDimensions(target, getWidthRatio.value) // 容器的位置
            newPosition.left = clientRect.left - parentRect.left // 计算容器相对于父容器的 x 位置
            newPosition.top = clientRect.top - parentRect.top // 计算容器相对于父容器的 y 位置
            state.dragging = { top: -1, left: -1 } // 清空拖拽开始位置
            state.isDragging = false // 设置拖拽状态
            break
        }
    }
    // 将新位置转换为特定像素比例下的 x 和 y 坐标
    const pos = calcXY(newPosition.left, newPosition.top)
    lastX = x
    lastY = y
    emitter.emit('dragEvent', {
        type,
        id: props.id as string,
        x: pos.x,
        y: pos.y,
        w: innerW,
        h: innerH,
        event,
        diffX: pos.x - previousX,
        diffY: pos.y - previousY
    })
}
const throttleResize = throttle(handleResize)
/** 初始化调整大小 */
function tryMakeResizable() {
    tryInteract()
    if (!interactObj.value) return
    // 如果当前是不可调整大小状态或者不是编辑状态，则禁用调整大小
    if (!isResizable.value || !isEdit.value) {
        interactObj.value.resizable({ enabled: false })
        return
    }
    const opts: Record<string, any> = {
        edges: {
            left: false,
            right: `.${resizerClass.value[0]}`,
            bottom: `.${resizerClass.value[0]}`,
            top: false
        },
        ignoreFrom: props.resizeIgnoreFrom,
        // 控制一下边界值
        restrictSize: {
            min: { width: minWidth.value, height: minHeight.value },
            max: { width: maxWidth.value, height: maxHeight.value }
        },
        ...props.resizeOption
    }
    if (props.preserveAspectRatio) {
        opts.modifiers = [interact.modifiers.aspectRatio({ ratio: 'preserve' })]
    }
    interactObj.value.resizable(opts)
    if (!resizeEventSet) {
        resizeEventSet = true
        interactObj.value.on('resizestart resizemove resizeend', event => {
            if (event.type === 'resizestart') {
                disableContextMenu()
            } else if (event.type === 'resizeend') {
                enableContextMenu()
            }
            event.type === 'resizemove' ? throttleResize(event) : handleResize(event)
        })
    }
}
/** 调整大小事件处理 */
function handleResize(event: MouseEvent) {
    // 如果当前不是编辑状态，则不处理
    if (!isEdit.value) return
    const type = event.type as 'resizemove' | 'resizestart' | 'resizeend'
    // 排除掉一些意外情况
    if (
        (type === 'resizestart' && state.isResizing) ||
        (type !== 'resizestart' && !state.isResizing)
    ) {
        return
    }
    // 从事件中获取当前的拖动点用作偏移量
    const position = getControlPosition(event)
    const x = position.x / getWidthRatio.value
    const y = position.y / getWidthRatio.value
    const newSize = { width: 0, height: 0 }
    const pos = calcPosition(innerX, innerY, innerW, innerH) // 计算当前位置
    switch (type) {
        case 'resizestart': {
            newSize.width = pos.width // 记录当前宽度
            newSize.height = pos.height // 记录当前高度
            state.resizing = newSize // 记录当前大小
            state.isResizing = true // 设置调整大小状态
            break
        }
        case 'resizemove': {
            const coreEvent = createCoreData(lastW, lastH, x, y) // 创建核心数据
            newSize.width = state.resizing.width + coreEvent.deltaX // 计算新的宽度
            newSize.height = state.resizing.height + coreEvent.deltaY // 计算新的高度
            // 控制一下边界值
            if (layoutProps.isBounded) {
                newSize.width = clamp(
                    newSize.width,
                    maxWidth.value === Infinity ? layoutWidth.value - innerX : maxWidth.value,
                    minWidth.value
                )
                newSize.height = clamp(
                    newSize.height,
                    maxHeight.value === Infinity ? layoutHeight.value - innerY : maxHeight.value,
                    minHeight.value
                )
            }
            state.resizing = newSize // 记录新的大小
            break
        }
        case 'resizeend': {
            newSize.width = pos.width // 记录当前宽度
            newSize.height = pos.height // 记录当前高度
            state.resizing = { width: -1, height: -1 } // 清空调整大小状态
            state.isResizing = false // 设置调整大小状态
            setReRenderKey()
            break
        }
    }
    // 将新位置转换为特定像素比例下的宽高
    const newPos = calcWH(newSize.width, newSize.height)
    lastW = x
    lastH = y
    emitter.emit('resizeEvent', {
        type,
        id: props.id as string,
        x: innerX,
        y: innerY,
        w: newPos.w,
        h: newPos.h,
        event
    })
}
// 计算边界值
function getMaxBoundary() {
    const itemWidth = props.w || 0
    const itemHeight = props.h || 0
    const maxBoundaryX = layoutWidth.value - itemWidth
    const maxBoundaryY = layoutHeight.value - itemHeight
    return { maxBoundaryX, maxBoundaryY }
}
// 计算边界值
function getBoundary() {
    const itemWidth = props.w || 0
    const itemHeight = props.h || 0
    const { maxBoundaryX: _maxBoundaryX, maxBoundaryY: _maxBoundaryY } = getMaxBoundary()
    let maxBoundaryY = _maxBoundaryY
    if (maxInfo?.maxB || maxInfo?.maxB === 0) {
        maxBoundaryY = _maxBoundaryY - (maxInfo?.maxB - (previousY + itemHeight))
    }
    let maxBoundaryX = _maxBoundaryX
    if (maxInfo?.maxR || maxInfo?.maxR === 0) {
        maxBoundaryX = _maxBoundaryX - (maxInfo?.maxR - (previousX + itemWidth))
    }
    const minBoundaryY = maxInfo?.maxT || maxInfo?.maxT === 0 ? previousY - maxInfo?.maxT : 0
    const minBoundaryX = maxInfo?.maxL || maxInfo?.maxL === 0 ? previousX - maxInfo?.maxL : 0
    return { maxBoundaryY, minBoundaryY, maxBoundaryX, minBoundaryX }
}

let touchTime = 0
let touchInfo = null as { x: number; y: number } | null
// 触摸开始
function onTouchStart(event: TouchEvent | MouseEvent) {
    if (!isEdit.value) return
    disableContextMenu()
    // const shiftKeyDown = e.shiftKey // 按 Shift_L
    const controlKeyDown = event.ctrlKey || event.metaKey // 按 Control_L command
    if (!controlKeyDown) return
    // 非左键点击
    if ('button' in event && event.button !== 0) {
        const baseParams = { x: props.x, y: props.y, w: props.w, h: props.h, id: props.id, event }
        if (state.isDragging) {
            state.isDragging = false
            emitter.emit('dragEvent', {
                type: 'dragend',
                diffX: NaN,
                diffY: NaN,
                ...(baseParams as any)
            })
        }
        if (state.isResizing) {
            state.isResizing = false
            emitter.emit('resizeEvent', { type: 'resizeend', ...(baseParams as any) })
        }
        touchInfo = null
        touchTime = 0
        return
    }
    touchTime = Date.now()
    const isTouch = event.type === 'touchstart'
    const x = isTouch ? (event as TouchEvent).touches?.[0].clientX : (event as MouseEvent).clientX
    const y = isTouch ? (event as TouchEvent).touches?.[0].clientY : (event as MouseEvent).clientY
    touchInfo = { x, y }
}
// 触摸结束
function onTouchEnd(event: TouchEvent | MouseEvent) {
    if (!isEdit.value) return
    enableContextMenu()
    const timeDiff = Date.now() - touchTime
    // const shiftKeyDown = e.shiftKey // 按 Shift_L
    const controlKeyDown = event.ctrlKey || event.metaKey // 按 Control_L command
    let isClick = controlKeyDown && touchTime && timeDiff < 200
    touchTime = 0
    if (touchInfo) {
        const isTouch = event.type === 'touchstart'
        const x = isTouch
            ? (event as TouchEvent).touches?.[0].clientX
            : (event as MouseEvent).clientX
        const y = isTouch
            ? (event as TouchEvent).touches?.[0].clientY
            : (event as MouseEvent).clientY
        const diffX = Math.abs(x - touchInfo.x)
        const diffY = Math.abs(y - touchInfo.y)
        touchInfo = null
        isClick = isClick && diffX < 10 && diffY < 10
    }
    if (isClick) {
        handleClick()
    }
}
/** 处理点击事件 */
function handleClick() {
    if (!isEdit.value) return
    emitter.emit('selectEvent', props.id as string)
}
/** 通过外部设置拖拽 */
function setDragging(
    type: 'dragmove' | 'dragstart' | 'dragend',
    diffParams: { x: number; y: number }
) {
    console.log('setDragging', type, diffParams)
    const newPosition = { top: 0, left: 0 }
    switch (type) {
        case 'dragstart': {
            maxInfo = null
            previousX = innerX
            previousY = innerY
            // 记录拖拽开始位置
            newPosition.top = previousY + diffParams.y
            newPosition.left = previousX + diffParams.x
            state.dragging = newPosition
            state.isDragging = true // 设置拖拽状态
            break
        }
        case 'dragmove': {
            newPosition.top = previousY + diffParams.y
            newPosition.left = previousX + diffParams.x
            state.dragging = newPosition // 记录新位置
            break
        }
        case 'dragend': {
            newPosition.top = previousY + diffParams.y
            newPosition.left = previousX + diffParams.x
            state.dragging = { top: -1, left: -1 } // 清空拖拽开始位置
            state.isDragging = false // 设置拖拽状态
            break
        }
    }
    const pos = calcXY(newPosition.left, newPosition.top)
    emitter.emit('dragEvent', {
        type,
        id: props.id as string,
        x: pos.x,
        y: pos.y,
        w: innerW,
        h: innerH,
        event: null,
        diffX: NaN,
        diffY: NaN
    })
}
/** 设置超出信息 */
function setMaxInfo(_maxInfo: any) {
    maxInfo = _maxInfo
}
/** 获取基础数值 */
function getBaseInfo() {
    return { previousX, previousY, x: props.x, y: props.y, w: props.w, h: props.h }
}
/** 获取元素 */
function getEl() {
    return wrapperRef.value
}
/** 重置阻止默认事件 */
function onResetPrevent(event: TouchEvent | MouseEvent) {
    if (!isEdit.value) return
    event.preventDefault()
}

injectInteract()
onBeforeUnmount(() => {
    destroyInteract()
})
</script>
