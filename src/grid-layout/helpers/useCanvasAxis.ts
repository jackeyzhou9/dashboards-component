import {
    computed,
    ComputedRef,
    nextTick,
    onBeforeUnmount,
    reactive,
    Ref,
    shallowRef,
    unref,
    watch
} from 'vue'

interface AxisOptions {
    enable?: boolean | ComputedRef<boolean>
}

const pixelRatio = window.devicePixelRatio * 1 // 像素比
const strokeColor = 'rgba(0, 0, 0, 0.4)' // 线条颜色 - 主要的
const strokeColorSecondary = 'rgba(0, 0, 0, 0.2)' // 线条颜色 - 次要的
const textColor = 'rgba(0, 0, 0, 0.6)'
const fillColor = 'rgba(0, 0, 0, 0.08)' // 填充颜色
const bgColor = '#fff' // 背景颜色
const lineWidth = 1 * pixelRatio // 线宽
const offset = lineWidth % 2 === 0 ? 0 : 0.5 // 偏移量(线宽的一半，解决线条模糊问题)

/** 创建 canvas 元素 */
function createCanvas() {
    const el = document.createElement('canvas')
    el.className = 'vgl-layout--axis'
    return el
}

/** 使用 canvas 绘制网格 */
export function useCanvasAxis(appendEl: Ref<HTMLElement | undefined>, options?: AxisOptions) {
    const ctx = shallowRef<CanvasRenderingContext2D | null>(null)
    const canvas = shallowRef<HTMLCanvasElement | null>(null)
    const state = reactive({
        startX: 0,
        startY: 0,
        width: 0,
        height: 0,
        widthRatio: 1,
        scrollTop: 0,
        scrollLeft: 0
    })

    const disabled = computed(() => unref(options?.enable) === false)

    onBeforeUnmount(() => {
        destroy()
    })
    watch(
        () => disabled.value,
        val => {
            destroy()
            if (val) return
            nextTick(() => {
                init()
                updateAxis()
            })
        },
        { immediate: true }
    )

    /** 获取 padding */
    function getPadding() {
        const parentEl = unref(appendEl)
        let x = 0
        let y = 0
        if (parentEl) {
            const style = window.getComputedStyle(parentEl)
            x = parseInt(style.paddingLeft || '0', 10)
            y = parseInt(style.paddingTop || '0', 10)
        }
        state.startX = x
        state.startY = y
    }
    /** 初始化 */
    function init() {
        const parentEl = unref(appendEl)
        if (!parentEl) return null
        const el = createCanvas()
        parentEl.appendChild(el)
        canvas.value = el
        ctx.value = el.getContext('2d')
        getPadding()
    }
    /** 销毁 */
    function destroy() {
        const parentEl = unref(appendEl)
        if (!parentEl || !canvas.value) return
        parentEl.removeChild(canvas.value)
    }
    /** 计算刻度 */
    function calcRatio(contentSize: number, targetSize: number, padding = 0, direction = 'x') {
        targetSize = isNaN(targetSize) ? contentSize : targetSize
        const ratio = contentSize / targetSize // 比例
        const maxSize = contentSize + padding // 最大尺寸
        const _longLineCount = Math.ceil(maxSize / 100) // 预估长线条的数量，按照每隔 100 个单位绘制一条粗线
        let longLineNode = 0 // 长线条的节点倍数
        const minSize = Math.max(
            maxSize,
            Math.min(contentSize, targetSize * state.widthRatio) + padding
        )
        // let longLineCount = 0
        if (direction === 'y') {
            if (targetSize / longLineNode < 5) {
                longLineNode = 10
            }
            // 计算出长线条的节点倍数，这里取 50 的倍数
            // longLineNode = Math.ceil(
            //     Math.round(minSize / state.widthRatio / _longLineCount / 50) * 50
            // )
            let node = 50
            longLineNode = Math.ceil(
                Math.round(minSize / state.widthRatio / _longLineCount / node) * node
            )
            while (longLineNode <= 0 && node > 0) {
                node = node - 10
                longLineNode = Math.ceil(
                    Math.round(minSize / state.widthRatio / _longLineCount / node) * node
                )
            }
        } else {
            // // 计算出长线条的节点倍数，每隔 50 个单位绘制一条粗线
            let node = 50
            longLineNode = Math.ceil(
                Math.round(minSize / state.widthRatio / _longLineCount / node) * node
            )
            while (longLineNode < 0 && node > 0) {
                node = node - 10
                longLineNode = Math.ceil(
                    Math.round(minSize / state.widthRatio / _longLineCount / node) * node
                )
            }
        }
        const mediumLineNode = Math.ceil(longLineNode / 5)
        const shortLineNode = Math.ceil(mediumLineNode / 5)

        return {
            ratio,
            longLineNode,
            mediumLineNode,
            shortLineNode
        }
    }
    /** 绘制 x 轴刻度尺 */
    function drawXAxisRuler() {
        const _ctx = ctx.value
        const canvasWidth = canvas.value?.width || 0
        if (!_ctx || !canvasWidth || !state.width) return
        _ctx.clearRect(0, 0, canvasWidth * pixelRatio, state.startY * pixelRatio) // 清除画布上的 x 轴
        drawLine(state.startX, state.startY, state.startX + canvasWidth, state.startY, strokeColor) // 轴线
        drawRect(0, 0, canvasWidth, state.startY, bgColor) // 先涂一层底色
        drawRect(0, 0, canvasWidth, state.startY, fillColor) // 背景
        // 刻度
        const rulerStart = state.startY // 刻度线的起始位置
        const paddingRight = 20 * state.widthRatio
        const { longLineNode, mediumLineNode, shortLineNode, ratio } = calcRatio(
            canvasWidth,
            state.width,
            paddingRight,
            'x'
        )

        function calcStartAndEnd(item: number) {
            item = (item * (canvasWidth / state.width)) / ratio
            const startX = item * state.widthRatio + state.startX - state.scrollLeft
            const endX = item * state.widthRatio + state.startX - state.scrollLeft
            return { startX, endX }
        }
        const maxWidth = Math.max(
            Math.ceil(state.width + paddingRight),
            canvasWidth / state.widthRatio
        )
        let textRight = NaN // 第一个文本右侧位置
        let index = 0 // 当前总步数
        let shortItem = 0
        // 将所有的刻度线绘制出来，停止循环
        while (shortItem <= maxWidth) {
            shortItem = index
            index++
            // 默认要将第一条刻度线绘制出来，在 state.scrollLeft < 0 时，下面会将第一条刻度线绘制出来，所以不需要重复绘制
            if (shortItem === 0 && state.scrollLeft > 0) {
                drawLine(
                    shortItem * state.widthRatio + state.startY,
                    rulerStart,
                    shortItem * state.widthRatio + state.startY,
                    0,
                    strokeColor
                )
                // 绘制文本 向右偏移 2px，向上偏移 8px
                const textWidth = drawText(
                    `${Math.round(state.scrollTop / state.widthRatio)}`,
                    state.startX + 2 + shortItem,
                    state.startY - 6
                )
                textRight = textWidth + shortItem * state.widthRatio
            }
            // 每隔 50 个单位绘制一条粗线
            if (shortItem % longLineNode === 0) {
                const { startX, endX } = calcStartAndEnd(shortItem)
                // 如果当前的刻度线不在视图内，忽略
                if (startX >= state.startX) {
                    drawLine(startX, rulerStart, endX, 0, strokeColor)
                    if (
                        isNaN(textRight) ||
                        shortItem * state.widthRatio - state.scrollLeft > textRight + 10
                    ) {
                        drawText(
                            `${Math.round(shortItem)}`,
                            startX + 2 + state.scrollLeft,
                            state.startY - 6
                        )
                    }
                }
            }
            // 每隔 10 个单位绘制一条细线
            else if (shortItem % mediumLineNode === 0) {
                const { startX, endX } = calcStartAndEnd(shortItem)
                // 如果当前的刻度线不在视图内，忽略
                if (startX >= state.startX) {
                    drawLine(startX, rulerStart, endX, state.startY - 8, strokeColorSecondary)
                }
            }
            // 其他单位绘制一条更细的线
            else if (shortItem % shortLineNode === 0) {
                const { startX, endX } = calcStartAndEnd(shortItem)
                // 如果当前的刻度线不在视图内，忽略
                if (startX >= state.startX) {
                    drawLine(startX, rulerStart, endX, state.startY - 4, strokeColorSecondary)
                }
            }
        }
    }
    /** 绘制 y 轴刻度尺 */
    function drawYAxisRuler() {
        const _ctx = ctx.value
        const canvasHeight = canvas.value?.height || 0
        if (!_ctx || !canvasHeight || !state.height) return
        _ctx.clearRect(0, 0, state.startX * pixelRatio, canvasHeight * pixelRatio) // 清除画布上的 y 轴
        drawLine(state.startX, state.startY, state.startX, state.startY + canvasHeight, strokeColor) // 轴线
        drawRect(0, 0, state.startX, canvasHeight, bgColor) // 先涂一层底色
        drawRect(0, 0, state.startX, canvasHeight, fillColor) // 背景
        // 刻度
        const rulerStart = state.startX // 刻度线的起始位置
        const paddingBottom = 20 * state.widthRatio
        const { longLineNode, mediumLineNode, shortLineNode, ratio } = calcRatio(
            canvasHeight,
            state.height,
            paddingBottom,
            'y'
        )
        function calcStartAndEnd(item: number) {
            item = (item * (canvasHeight / state.height)) / ratio
            const startY = item * state.widthRatio + state.startY - state.scrollTop
            const endY = item * state.widthRatio + state.startY - state.scrollTop
            return { startY, endY }
        }
        const maxHeight = Math.max(
            // Math.ceil(state.height + paddingBottom),
            canvasHeight / state.widthRatio
        )
        let textBottom = NaN // 第一个文本底部位置
        let index = 0 // 当前总步数
        let shortItem = 0
        const widthRatio = state.widthRatio < 1 ? state.widthRatio : 1
        // const currentHeight = (maxHeight + state.scrollTop) / widthRatio
        // 将所有的刻度线绘制出来，停止循环
        while (index <= maxHeight) {
            shortItem = index + Math.ceil(state.scrollTop / widthRatio)
            index++
            // 默认要将第一条刻度线绘制出来，在 state.scrollTop < 0 时，下面会将第一条刻度线绘制出来，所以不需要重复绘制
            if (shortItem === 0 && state.scrollTop > 0) {
                drawLine(
                    rulerStart,
                    shortItem * state.widthRatio + state.startY,
                    0,
                    shortItem * state.widthRatio + state.startY,
                    strokeColor
                )
                // 绘制文本
                const textWidth = drawYAxisText(
                    `${Math.round(state.scrollTop / state.widthRatio)}`,
                    state.startX - 6,
                    state.startY + shortItem + 2
                )
                textBottom = textWidth + shortItem * state.widthRatio
            }
            // 每隔 50 个单位绘制一条粗线
            if (shortItem % longLineNode === 0) {
                const { startY, endY } = calcStartAndEnd(shortItem)
                // 如果当前的刻度线不在视图内，忽略
                if (startY >= state.startY) {
                    drawLine(rulerStart, startY, 0, endY, strokeColor)
                    if (
                        isNaN(textBottom) ||
                        shortItem * state.widthRatio - state.scrollTop > textBottom + 10
                    ) {
                        drawYAxisText(`${Math.round(shortItem)}`, state.startX - 6, startY + 2) // 绘制文本
                    }
                }
            }
            // 每隔 10 个单位绘制一条细线
            else if (shortItem % mediumLineNode === 0) {
                const { startY, endY } = calcStartAndEnd(shortItem)
                // 如果当前的刻度线不在视图内，忽略
                if (startY >= state.startY) {
                    drawLine(rulerStart, startY, state.startX - 8, endY, strokeColorSecondary)
                }
            }
            // 其他单位绘制一条更细的线
            else if (shortItem % shortLineNode === 0) {
                const { startY, endY } = calcStartAndEnd(shortItem)
                // 如果当前的刻度线不在视图内，忽略
                if (startY >= state.startY) {
                    drawLine(rulerStart, startY, state.startX - 4, endY, strokeColorSecondary)
                }
            }
        }
    }
    /** 绘制矩形 */
    function drawRect(x: number, y: number, w: number, h: number, color?: string) {
        const _ctx = ctx.value
        if (!_ctx) return
        _ctx.fillStyle = color || fillColor
        _ctx.fillRect(x, y, w * pixelRatio, h * pixelRatio) // 填充背景色
        _ctx.save() // 保存当前绘制结果
    }
    /** 绘制线 */
    function drawLine(startX: number, startY: number, endX: number, endY: number, color?: string) {
        const _ctx = ctx.value
        if (!_ctx) return
        _ctx.lineWidth = lineWidth
        _ctx.strokeStyle = color || strokeColor
        _ctx.beginPath()
        _ctx.moveTo((startX + offset) * pixelRatio, (startY + offset) * pixelRatio)
        _ctx.lineTo((endX + offset) * pixelRatio, (endY + offset) * pixelRatio)
        _ctx.stroke()
        _ctx.closePath()
        _ctx.save() // 保存当前绘制结果
    }
    /** 绘制文本 */
    function drawText(text: string, x: number, y: number, color?: string) {
        const _ctx = ctx.value
        if (!_ctx) return NaN
        const fontSize = 8 * pixelRatio
        _ctx.font = `${fontSize}px Arial`
        _ctx.fillStyle = color || textColor
        const textWidth = _ctx.measureText(text).width // 获取字体宽度
        _ctx.fillText(text, (x + offset) * pixelRatio, (y + offset) * pixelRatio)
        return textWidth
    }
    /** 绘制y轴的文本 */
    function drawYAxisText(text: string, x: number, y: number, color?: string) {
        const _ctx = ctx.value
        if (!_ctx) return NaN
        // y轴文本绘制，由于要绘制纵向文本，需要先平移旋转，再重置矩阵
        _ctx.translate(x * pixelRatio, y * pixelRatio)
        _ctx.rotate(-Math.PI / 2)
        const textWidth = _ctx.measureText(text).width // 获取字体宽度
        drawText(text, -Math.ceil(textWidth) / pixelRatio, 0, color) // 绘制文本
        _ctx.restore()
        return textWidth
    }
    /** 更新 canvas 大小 */
    function updateCanvasSize() {
        const parentEl = unref(appendEl)
        if (!parentEl || !canvas.value) return
        canvas.value.width = parentEl.offsetWidth * pixelRatio
        canvas.value.height = parentEl.offsetHeight * pixelRatio
    }
    /** 更新刻度 */
    function updateAxis(scrollTop?: number, scrollLeft?: number) {
        if (!canvas.value) return
        if (scrollTop !== undefined) {
            state.scrollTop = scrollTop || 0
        }
        if (scrollLeft !== undefined) {
            state.scrollLeft = scrollLeft || 0
        }
        updateCanvasSize()
        drawXAxisRuler()
        drawYAxisRuler()
    }
    /** 更新宽高 */
    function updateAxisWidthAndHeight(width?: number, height?: number, widthRatio: number = 1) {
        width = width < 10 ? 10 : width
        height = height < 10 ? 10 : height
        state.width = width || 0
        state.height = height || 0
        state.widthRatio = widthRatio || 1
        updateAxis()
    }

    return { updateAxis, updateAxisWidthAndHeight }
}
