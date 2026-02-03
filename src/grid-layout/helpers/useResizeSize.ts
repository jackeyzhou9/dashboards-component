import { useEventListener } from '@vueuse/core'
import { ComputedRef, Ref, computed, reactive, ref, unref } from 'vue'

interface ResizeSizeOptions {
    enable?: boolean | ComputedRef<boolean>
    widthRatio: number | ComputedRef<number>
}

/** 变更大小 */
export function useResizeSize(
    wrapRef: Ref<HTMLElement | undefined>,
    elRef: Ref<HTMLElement | undefined>,
    options?: ResizeSizeOptions
) {
    const paddingBottom = 20 // 底部留白

    const state = reactive({
        mouseDown: false, // 鼠标按下
        lastEndPoint: null as { x: number; y: number } | null, // 结束点
        scrollDirection: '' as 'top' | 'bottom' | '', // 滚动方向
        parentRect: null as DOMRect | null, // 父容器参数
        maxHeight: 0, // 最大高度
        autoScrollTimer: -1, // 滚动计时器
        scrollIng: false, // 滚动状态
        scrollSpeed: 0, // 滚动速度
        triggerDistance: 10, // 滚动触发，速度基数 暂不对开发者暴露，一般无需改动
        scrollSpeedSlow: 0, // 滚动速度慢
        scrollSpeedFast: 10 // 滚动速度快
    })
    const scrollBoxWidth = ref(0)
    const scrollBoxHeight = ref(0)
    const contentBoxHeight = ref(0)
    const contentBoxWidth = ref(0)

    const disabled = computed(() => unref(options?.enable) === false)
    // const widthRatio = computed(() => unref(options?.widthRatio))
    const mouseDown = computed(() => state.mouseDown)

    // 拖拽
    useEventListener(elRef, 'mousedown', event => {
        if (disabled.value) return
        event.preventDefault()
        // 非左键点击
        if (event.button !== 0) {
            window.removeEventListener('mousemove', onMouseMove)
            window.removeEventListener('mouseup', onMouseUp)
            state.mouseDown = false
            return
        }
        state.mouseDown = true // 标记鼠标按下
        state.parentRect = wrapRef.value?.parentElement?.getBoundingClientRect() || null
        state.maxHeight = state.parentRect!.height - paddingBottom || 0
        state.lastEndPoint = { x: event.clientX, y: event.clientY }
        // 开始监听鼠标 移动，抬起 事件
        window.addEventListener('mousemove', onMouseMove)
        window.addEventListener('mouseup', onMouseUp)
    })

    // 鼠标移动
    function onMouseMove(event: MouseEvent) {
        if (!state.mouseDown) return
        const h = event.clientY - state.parentRect!.top
        if (
            scrollBoxHeight.value < state.maxHeight ||
            contentBoxHeight.value < state.maxHeight ||
            (contentBoxHeight.value === state.maxHeight && h < state.maxHeight)
        ) {
            // 约束一下，最多不超过最大高度
            scrollBoxHeight.value = Math.min(h, state.maxHeight)
            contentBoxHeight.value = scrollBoxHeight.value
            state.lastEndPoint = { x: event.clientX, y: event.clientY }
            state.scrollDirection = ''
            return
        }
        // 滚动方向
        if (state.lastEndPoint!.y < event.clientY) {
            state.scrollDirection = 'bottom'
        } else if (state.lastEndPoint!.y > event.clientY) {
            state.scrollDirection = 'top'
        }
        scrollY(event.clientY)
        state.lastEndPoint = { x: event.clientX, y: event.clientY }
    }
    // 鼠标抬起
    function onMouseUp() {
        // 清除事件
        window.removeEventListener('mousemove', onMouseMove)
        window.removeEventListener('mouseup', onMouseUp)
        state.mouseDown = false
        state.scrollIng = false
        state.scrollSpeed = 0
        cancelAnimationFrame(state.autoScrollTimer)
        const scrollHeight = wrapRef.value!.parentElement!.scrollHeight || 0
        const parentHeight = wrapRef.value!.parentElement!.offsetHeight || 0
        if (!state.scrollIng && scrollHeight > parentHeight) {
            wrapRef.value!.parentElement!.scrollTop = scrollHeight - parentHeight
        }
    }
    // 纵向滚动
    function scrollY(clientY: number) {
        const wrapEl = wrapRef.value
        const wrapRect = wrapEl?.getBoundingClientRect()
        if (!wrapRect) return
        // 判断是否开启滚动
        if (!state.scrollDirection) {
            // 中间区域 停止滚动
            cancelAnimationFrame(state.autoScrollTimer)
            state.scrollIng = false
        } else {
            const h = clientY - state.parentRect!.top
            const toBottom = h >= state.maxHeight && state.scrollDirection === 'bottom'
            const toTop = h <= state.maxHeight && state.scrollDirection === 'top'
            if (!state.scrollIng && (toBottom || toTop)) {
                boxAutoScroll()
            }
        }

        // 计算滚动速度
        let scrollSpeed = state.scrollSpeed
        // 滚动速度差
        const speedDiff = state.scrollSpeedFast - state.scrollSpeedSlow
        const clientBottom = state.maxHeight // 外容器底部到 client 顶部的距离
        const clientTopDistance = clientBottom - state.triggerDistance // 容器顶部 triggerDistance px
        const clientBottomDistance = clientBottom + state.triggerDistance // 容器底部 triggerDistance px
        if (clientY <= clientTopDistance) {
            if (clientY > wrapRect.top) {
                const percent = 1 - (clientY - wrapRect.top) / state.triggerDistance
                scrollSpeed = state.scrollSpeedSlow + Math.abs(percent * speedDiff)
            } else {
                scrollSpeed = state.scrollSpeedFast
            }
        }
        if (clientY >= clientBottomDistance) {
            if (clientY < clientBottom) {
                const percent = 1 - (clientBottom - clientY) / state.triggerDistance
                scrollSpeed = state.scrollSpeedSlow + Math.abs(percent * speedDiff)
            } else {
                scrollSpeed = state.scrollSpeedFast
            }
        }
        // 限制最大速度
        state.scrollSpeed = Math.max(0, Math.min(scrollSpeed, state.scrollSpeedFast))
    }
    // 盒子自动滚动
    function boxAutoScroll() {
        state.scrollIng = true
        state.autoScrollTimer = window.requestAnimationFrame(scrollFn)
    }
    // 纵向滚动回调
    function scrollFn() {
        // 没有按下鼠标，停止滚动
        if (!state.scrollIng) {
            state.scrollIng = false
            return
        }
        const wrapEl = wrapRef.value
        if (state.scrollDirection === 'bottom') {
            contentBoxHeight.value += state.scrollSpeed
            wrapEl!.scrollTop = wrapEl!.scrollTop + state.scrollSpeed
        } else if (state.scrollDirection === 'top') {
            if (contentBoxHeight.value < state.maxHeight) {
                state.scrollIng = false
            } else {
                contentBoxHeight.value -= state.scrollSpeed
                wrapEl!.scrollTop = wrapEl!.scrollTop - state.scrollSpeed
            }
        }
        cancelAnimationFrame(state.autoScrollTimer)
        state.autoScrollTimer = window.requestAnimationFrame(scrollFn)
    }

    return { mouseDown, scrollBoxHeight, contentBoxHeight, scrollBoxWidth, contentBoxWidth }
}
