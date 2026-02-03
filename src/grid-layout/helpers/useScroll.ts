import { Ref, reactive, unref } from 'vue'

interface ScrollOptions {
    triggerDistance?: number
}

export function useScroll(
    wrapRef: Ref<HTMLElement | undefined> | (() => HTMLElement | null),
    options?: ScrollOptions
) {
    const state = reactive({
        autoScrollTimerX: -1, // 横向自动滚动计时器
        autoScrollTimerY: -1, // 纵向滚动计时器
        scrollDirectionX: 'right' as 'left' | 'right', // 横向滚动方向
        scrollDirectionY: 'bottom' as 'top' | 'bottom', // 纵向滚动方向
        scrollIngX: false, // 横向滚动状态
        scrollIngY: false, // 纵向滚动状态
        scrollSpeedX: 0, // 横向滚动速度
        scrollSpeedY: 0, // 纵向滚动速度
        triggerDistance: options?.triggerDistance || 10, // 滚动触发，速度基数 暂不对开发者暴露，一般无需改动
        scrollSpeedSlow: 0, // 滚动速度慢
        scrollSpeedFast: 10 // 滚动速度快
    })

    // 获取盒子元素
    function getWrapRef() {
        let el = (typeof wrapRef === 'function' ? unref(wrapRef()) : unref(wrapRef)) || null
        if (!el) return null
        let style = window.getComputedStyle(el)
        // 如果当前元素不是可滚动元素，查找父级可滚动元素
        while (el && style && !['auto', 'scroll'].includes(style?.overflow)) {
            el = el.parentElement
            style = window.getComputedStyle(el!)
        }
        return el
    }
    // 盒子自动滚动
    function boxAutoScroll(isHorizontal = false, func?: () => void) {
        if (isHorizontal) {
            state.scrollIngX = true
            state.autoScrollTimerX = window.requestAnimationFrame(() => scrollFnX(func))
        } else {
            state.scrollIngY = true
            state.autoScrollTimerY = window.requestAnimationFrame(() => scrollFnY(func))
        }
    }

    // 横向滚动
    function scrollX(clientX: number, func?: () => void) {
        const wrapEl = getWrapRef()
        if (!wrapEl) return
        const wrapRect = wrapEl.getBoundingClientRect()
        if (!wrapRect) return
        const clientRight = wrapRect.left + wrapRect.width // 外容器右边到 client 左边的距离
        const clientRightDistance = clientRight - state.triggerDistance // 容器右边 triggerDistance px
        const clientLeftDistance = wrapRect.left + state.triggerDistance // 容器左边 triggerDistance px
        // 滚动方向
        if (clientX > clientRightDistance) {
            state.scrollDirectionX = 'right'
        } else if (clientX < clientLeftDistance) {
            state.scrollDirectionX = 'left'
        }
        // 判断是否开启滚动
        if (clientX > clientLeftDistance && clientX < clientRightDistance) {
            // 中间区域 停止滚动
            cancelAnimationFrame(state.autoScrollTimerX)
            state.scrollIngX = false
        } else {
            const scrollLeft = wrapEl?.scrollLeft || 0 // 获取滚动条位置
            const scrollWidth = wrapEl?.scrollWidth || 0 // 内容宽度
            // 开启滚动
            const isToRight =
                state.scrollDirectionX === 'right' && scrollLeft + wrapRect.width < scrollWidth
            const isToLeft = state.scrollDirectionX === 'left' && scrollLeft > 0
            // 如果没有滚动，且需要滚动
            if (!state.scrollIngX && (isToRight || isToLeft)) {
                boxAutoScroll(true, func)
            }
        }

        // 计算滚动速度
        let scrollSpeed = state.scrollSpeedX
        // 滚动速度差
        const speedDiff = state.scrollSpeedFast - state.scrollSpeedSlow
        if (clientX <= clientLeftDistance) {
            if (clientX > wrapRect.left) {
                const percent = 1 - (clientX - wrapRect.left) / state.triggerDistance
                scrollSpeed = state.scrollSpeedSlow + Math.abs(percent * speedDiff)
            } else {
                scrollSpeed = state.scrollSpeedFast
            }
        }
        if (clientX >= clientRightDistance) {
            if (clientX < clientRight) {
                const percent = 1 - (clientRight - clientX) / state.triggerDistance
                scrollSpeed = state.scrollSpeedSlow + Math.abs(percent * speedDiff)
            } else {
                scrollSpeed = state.scrollSpeedFast
            }
        }
        // 限制最大速度
        state.scrollSpeedX = Math.max(0, Math.min(scrollSpeed, state.scrollSpeedFast))
    }
    // 横向滚动回调
    function scrollFnX(func?: () => void) {
        // 没有按下鼠标，停止滚动
        if (!state.scrollIngX) {
            state.scrollIngX = false
            return
        }
        const wrapEl = getWrapRef()
        const scrollLeft = wrapEl?.scrollLeft || 0
        if (state.scrollDirectionX === 'right') {
            const wrapWidth = wrapEl?.offsetWidth || 0 // 外容器宽度
            const scrollWidth = wrapEl?.scrollWidth || 0 // 内容宽度
            // 如果已经滚动到边界
            if (scrollLeft + wrapWidth >= scrollWidth) {
                state.scrollIngX = false
            } else {
                wrapEl!.scrollLeft += state.scrollSpeedX
            }
        } else if (state.scrollDirectionX === 'left') {
            if (scrollLeft <= 0) {
                state.scrollIngX = false
            } else {
                wrapEl!.scrollLeft -= state.scrollSpeedX
            }
        }
        cancelAnimationFrame(state.autoScrollTimerX)
        func && func()
        state.autoScrollTimerX = window.requestAnimationFrame(() => scrollFnX(func))
    }

    // 纵向滚动
    function scrollY(clientY: number, func?: () => void) {
        const wrapEl = getWrapRef()
        if (!wrapEl) return
        const wrapRect = wrapEl.getBoundingClientRect()
        if (!wrapRect) return
        const clientBottom = wrapRect.top + wrapRect.height // 外容器底部到 client 顶部的距离
        const clientTopDistance = wrapRect.top + state.triggerDistance // 容器顶部 triggerDistance px
        const clientBottomDistance = clientBottom - state.triggerDistance // 容器底部 triggerDistance px
        // 滚动方向
        if (clientY > clientBottomDistance) {
            state.scrollDirectionY = 'bottom'
        } else if (clientY < clientTopDistance) {
            state.scrollDirectionY = 'top'
        }
        // 判断是否开启滚动
        if (clientY > clientTopDistance && clientY < clientBottomDistance) {
            // 中间区域 停止滚动
            cancelAnimationFrame(state.autoScrollTimerY)
            state.scrollIngY = false
        } else {
            const scrollTop = wrapEl?.scrollTop || 0 // 获取滚动条位置
            const scrollHeight = wrapEl?.scrollHeight || 0 // 内容高度
            // 开启滚动
            const isToBottom =
                state.scrollDirectionY === 'bottom' && scrollTop + wrapRect.height < scrollHeight
            const isToTop = state.scrollDirectionY === 'top' && scrollTop > 0
            if (!state.scrollIngY && (isToBottom || isToTop)) {
                boxAutoScroll(false, func)
            }
        }

        // 计算滚动速度
        let scrollSpeed = state.scrollSpeedY
        // 滚动速度差
        const speedDiff = state.scrollSpeedFast - state.scrollSpeedSlow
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
        state.scrollSpeedY = Math.max(0, Math.min(scrollSpeed, state.scrollSpeedFast))
    }
    // 纵向滚动回调
    function scrollFnY(func?: () => void) {
        // 没有按下鼠标，停止滚动
        if (!state.scrollIngY) {
            state.scrollIngY = false
            return
        }
        const wrapEl = getWrapRef()
        const scrollTop = wrapEl?.scrollTop || 0
        if (state.scrollDirectionY === 'bottom') {
            const wrapHeight = wrapEl?.offsetHeight || 0 // 外容器高度
            const scrollHeight = wrapEl?.scrollHeight || 0 // 内容高度
            // 如果已经滚动到边界
            if (scrollTop + wrapHeight >= scrollHeight) {
                state.scrollIngY = false
            } else {
                wrapEl!.scrollTop += state.scrollSpeedY
            }
        } else if (state.scrollDirectionY === 'top') {
            if (scrollTop <= 0) {
                state.scrollIngY = false
            } else {
                wrapEl!.scrollTop -= state.scrollSpeedY
            }
        }
        cancelAnimationFrame(state.autoScrollTimerY)
        func && func()
        state.autoScrollTimerY = window.requestAnimationFrame(() => scrollFnY(func))
    }

    // 重置状态
    function resetState() {
        state.scrollIngX = false
        state.scrollIngY = false
        state.scrollSpeedX = 0
        state.scrollSpeedY = 0
        cancelAnimationFrame(state.autoScrollTimerX)
        cancelAnimationFrame(state.autoScrollTimerY)
    }

    return { state, scrollX, scrollY, resetState }
}
