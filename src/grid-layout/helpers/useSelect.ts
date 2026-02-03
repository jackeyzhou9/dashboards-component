import { useEventListener } from '@vueuse/core'
import { reactive, Ref, computed, unref, ref, ComputedRef, watch } from 'vue'
import { LayoutItem } from './types'
// import { calcGridToPx } from './common'
import { useScroll } from './useScroll'

interface SelectOptions {
    enable?: boolean | ComputedRef<boolean>
    widthRatio: number | ComputedRef<number>
}

/** 选择器逻辑 */
export function useSelect(
    appendRef: Ref<HTMLElement | undefined>,
    layout: Ref<LayoutItem[]>,
    options?: SelectOptions
) {
    let selectBoxEl = null as HTMLElement | null

    const state = reactive({
        controlKeyDown: false, // 是否按下控制键
        shiftKeyDown: false, // 是否按下 shift 键
        mouseDown: false, // 鼠标按下
        startPoint: null as { x: number; y: number } | null, // 开始点
        endPoint: null as { x: number; y: number } | null, // 结束点
        lastEndPoint: null as { x: number; y: number } | null, // 最后结束点
        wrapRect: null as DOMRect | null // 容器参数
    })
    const currentKeys = ref<string[]>([]) // 当前选中的key

    // const disabled = computed(() => unref(options?.enable) === false)
    const disabled = computed(() => false)
    const widthRatio = computed(() => unref(options?.widthRatio))
    // 框选框大小
    const selectionBox = computed(() => {
        if (!state.mouseDown || !state.startPoint || !state.lastEndPoint || disabled.value) {
            return null
        }
        return {
            left: Math.min(state.startPoint.x, state.lastEndPoint.x) / (1 * widthRatio.value),
            top: Math.min(state.startPoint.y, state.lastEndPoint.y) / (1 * widthRatio.value),
            width: Math.abs(state.startPoint.x - state.lastEndPoint.x),
            height: Math.abs(state.startPoint.y - state.lastEndPoint.y)
        }
    })

    watch(
        () => selectionBox.value,
        box => {
            const el = createSelectBox()
            if (!el) return
            if (!box) {
                el.style.display = 'none'
            } else {
                el.style.display = 'block'
                el.style.left = `${box.left}px`
                el.style.top = `${box.top}px`
                el.style.width = `${box.width}px`
                el.style.height = `${box.height}px`
            }
        },
        { deep: true }
    )

    const { state: scrollState, scrollX, scrollY, resetState } = useScroll(appendRef)

    // 按 Shift_L Control_L command
    useEventListener(window, 'keydown', e => {
        if (disabled.value) return
        state.shiftKeyDown = e.shiftKey
        state.controlKeyDown = e.ctrlKey || e.metaKey
    })
    // 放 Shift_L Control_L command
    useEventListener(window, 'keyup', e => {
        if (disabled.value) return
        state.shiftKeyDown = e.shiftKey
        state.controlKeyDown = e.ctrlKey || e.metaKey
    })
    // 拖拽选框
    useEventListener(appendRef, 'mousedown', e => {
        e.preventDefault()
        if (disabled.value) return
        // 非左键点击
        if (e.button !== 0) {
            window.removeEventListener('mousemove', onMouseMove)
            window.removeEventListener('mouseup', onMouseUp)
            currentKeys.value = []
            state.mouseDown = false
            state.startPoint = null
            state.endPoint = null
            state.lastEndPoint = null
            state.wrapRect = null
            resetState()
            return
        }
        if (e.target !== appendRef.value) return
        const wrapEl = getWrapRef()
        const scrollTop = wrapEl?.scrollTop || 0
        const scrollLeft = wrapEl?.scrollLeft || 0
        const wrapRect = wrapEl?.getBoundingClientRect() || null
        if (!wrapRect) return
        state.wrapRect = wrapRect
        state.mouseDown = true // 标记鼠标按下
        const clientX = e.clientX
        const clientY = e.clientY
        state.startPoint = {
            x: clientX - wrapRect.left + scrollLeft,
            y: clientY - wrapRect.top + scrollTop
        }
        const el = createSelectBox()
        el.style.transformOrigin = '0 0'
        el.style.transform = `scale(${1 / widthRatio.value})`
        // 开始监听鼠标 移动，抬起 事件
        window.addEventListener('mousemove', onMouseMove)
        window.addEventListener('mouseup', onMouseUp)
    })
    // 鼠标移动
    function onMouseMove(e: MouseEvent) {
        if (!state.mouseDown) return
        const clientX = e.clientX
        const clientY = e.clientY
        state.endPoint = {
            x: clientX,
            y: clientY
        }
        scrollY(clientY, computeLastEndPoint) // 纵向滚动
        scrollX(clientX, computeLastEndPoint) // 横向滚动
        if (!scrollState.scrollIngY && !scrollState.scrollIngX) {
            computeLastEndPoint()
        }
        computeLastEndPoint()
    }
    // 鼠标抬起
    function onMouseUp() {
        // 清除事件
        window.removeEventListener('mousemove', onMouseMove)
        window.removeEventListener('mouseup', onMouseUp)
        // 重置状态
        state.mouseDown = false
        computeSelectedItems()
        state.startPoint = null
        state.endPoint = null
        state.lastEndPoint = null
        state.wrapRect = null
        resetState()
    }
    // 计算最后的结束点
    function computeLastEndPoint() {
        if (
            !state.mouseDown ||
            !state.startPoint ||
            !state.endPoint ||
            !state.wrapRect ||
            disabled.value
        ) {
            return
        }
        const wrapEl = getWrapRef()
        const scrollTop = wrapEl?.scrollTop || 0
        const scrollLeft = wrapEl?.scrollLeft || 0
        const minHeight = (appendRef.value?.clientHeight || 0) * widthRatio.value
        const minWidth = (appendRef.value?.clientWidth || 0) * widthRatio.value
        let y = state.endPoint.y - state.wrapRect?.top + scrollTop
        let x = state.endPoint.x - state.wrapRect?.left + scrollLeft
        if (y >= minHeight) {
            y = minHeight
        } else if (y <= 0) {
            y = 0
        }
        if (x >= minWidth) {
            x = minWidth
        } else if (x <= 0) {
            x = 0
        }
        state.lastEndPoint = { x, y }
    }
    // 计算选中的项
    function computeSelectedItems() {
        // 如果没有按住功能键，先清空，再全选，否则，反选
        if (!state.controlKeyDown) {
            currentKeys.value = []
        }
        const layoutList = unref(layout)
        const start = state.startPoint
        const end = state.lastEndPoint
        if (!start || !end) return
        const x = Math.min(start.x, end.x) / widthRatio.value
        const y = Math.min(start.y, end.y) / widthRatio.value
        const w = Math.abs(start.x - end.x) / widthRatio.value
        const h = Math.abs(start.y - end.y) / widthRatio.value
        const selectedItems = layoutList.filter(item => {
            if (item.hide && item.status !== 'show') return false
            const itemStart = item.x
            const itemEnd = item.x + item.w
            const itemTop = item.y
            const itemBottom = item.y + item.h
            // 是否已经选中, 如果已经选中，不再选中
            if (currentKeys.value.includes(item.id)) return false
            return itemStart <= x + w && itemEnd >= x && itemTop <= y + h && itemBottom >= y
        })
        const keys = selectedItems.map(item => item.id)
        currentKeys.value = keys
    }
    // 点击选中
    function clickSelect(id: string) {
        let list = unref(currentKeys).slice()
        const layoutList = unref(layout)
        // 如果按下了 shift 键
        if (state.shiftKeyDown) {
            const index = layoutList.findIndex(v => v.id === id)
            if (!list.length) {
                list = layoutList.map(v => v.id).slice(0, index + 1)
            } else if (list.length === 1) {
                const firstIndex = layoutList.findIndex(v => v.id === list[0])
                if (index > firstIndex) {
                    list = layoutList.map(v => v.id).slice(firstIndex, index + 1)
                } else {
                    list = layoutList.map(v => v.id).slice(index, firstIndex + 1)
                }
            } else if (list.length > 1) {
                const firstIndex = layoutList.findIndex(v => v.id === list[0])
                list = []
                list.push(layoutList[firstIndex].id)
                const max = Math.max(index, firstIndex)
                let min = Math.min(index, firstIndex)
                while (min <= max) {
                    if (!list.includes(layoutList[min].id)) {
                        list.push(layoutList[min].id)
                    }
                    min++
                }
            }
        }
        // 如果按下了 control 键
        else if (state.controlKeyDown) {
            const index = list.indexOf(id)
            if (index === -1) {
                list.push(id)
            } else {
                list.splice(index, 1)
            }
        }
        // 没有按下功能键
        else {
            list = [id]
        }
        currentKeys.value = list
    }
    // 创建 dom 元素
    function createSelectBox() {
        if (selectBoxEl) return selectBoxEl
        const el = document.createElement('div')
        el.className = 'vgl-layout--select'
        selectBoxEl = el
        appendRef.value?.appendChild(el)
        return selectBoxEl
    }
    // 获取盒子元素
    function getWrapRef() {
        let el = unref(appendRef) || null
        if (!el) return null
        let style = window.getComputedStyle(el)
        // 如果当前元素不是可滚动元素，查找父级可滚动元素
        while (el && style && !['auto', 'scroll'].includes(style?.overflow)) {
            el = el.parentElement
            style = window.getComputedStyle(el!)
        }
        return el
    }

    return { currentKeys, clickSelect }
}
