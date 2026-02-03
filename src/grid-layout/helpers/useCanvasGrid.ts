import {
    computed,
    ComputedRef,
    nextTick,
    onBeforeUnmount,
    Ref,
    shallowRef,
    unref,
    watch
} from 'vue'
import { getBgColor, invertColor, isTransparent } from './color'

interface GridOptions {
    cols?: number
    enable?: boolean | ComputedRef<boolean>
}

const pixelRatio = window.devicePixelRatio * 1 // 像素比
const bgColor = 'rgba(255, 255, 255, 0.1)' // 背景色
const lineWidth = 1 * pixelRatio // 线宽
const offset = lineWidth % 2 === 0 ? 0 : 0.5 // 偏移量(线宽的一半，解决线条模糊问题)

/** 创建 canvas 元素 */
function createCanvas() {
    const el = document.createElement('canvas')
    el.className = 'vgl-layout--grid'
    el.style.display = 'none'
    return el
}

/** 使用 canvas 绘制网格 */
export function useCanvasGrid(appendEl: Ref<HTMLElement | undefined>, options?: GridOptions) {
    const ctx = shallowRef<CanvasRenderingContext2D | null>(null)
    const canvas = shallowRef<HTMLCanvasElement | null>(null)
    const cols = options?.cols || 120 // 列数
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
            })
        },
        { immediate: true }
    )

    /** 获取颜色 */
    function getColor(isSecondary = false) {
        return invertColor(getBgColor(unref(appendEl) || null), isSecondary ? 0.1 : 0.2)
    }
    /** 初始化 */
    function init() {
        const parentEl = unref(appendEl)
        if (!parentEl) return null
        const el = createCanvas()
        parentEl.appendChild(el)
        canvas.value = el
        ctx.value = el.getContext('2d')
    }
    /** 销毁 */
    function destroy() {
        const parentEl = unref(appendEl)
        if (!parentEl || !canvas.value) return
        parentEl.removeChild(canvas.value)
    }
    /** 绘制网格 */
    function drawGrid() {
        const _ctx = ctx.value
        if (!_ctx) return
        const canvasWidth = canvas.value?.width || 0
        const canvasHeight = canvas.value?.height || 0
        _ctx.clearRect(0, 0, canvasWidth, canvasHeight) // 清除画布
        drawRect(0, 0, canvasWidth, canvasHeight) // 填充背景色
        const colWidth = canvasWidth / cols / pixelRatio // 每个格子的宽度
        drawGridX(colWidth)
        drawGridY(colWidth)
    }
    /** 绘制网格 - 横线 */
    function drawGridX(colWidth: number) {
        const _ctx = ctx.value
        if (!_ctx) return
        const canvasWidth = canvas.value?.width || 0
        const canvasHeight = canvas.value?.height || 0
        const rowCols = Math.ceil(canvasHeight / colWidth) // 列数
        for (let i = 0; i <= rowCols; i++) {
            const item = i * colWidth
            const color = getColor(i % 10 !== 0)
            drawLine(0, item - offset, canvasWidth, item - offset, color)
        }
    }
    /** 绘制网格 - 竖线 */
    function drawGridY(colWidth: number) {
        const _ctx = ctx.value
        if (!_ctx) return
        const canvasHeight = canvas.value?.height || 0
        for (let i = 0; i <= cols; i++) {
            const item = i * colWidth
            // const color = i % 10 === 0 ? strokeColor : strokeColorSecondary
            const color = getColor(i % 10 !== 0)
            drawLine(item - offset, 0, item - offset, canvasHeight, color)
        }
    }
    /** 绘制矩形 */
    function drawRect(x: number, y: number, w: number, h: number, color?: string) {
        const _ctx = ctx.value
        if (!_ctx) return
        _ctx.fillStyle = color || bgColor
        _ctx.fillRect(x, y, w * pixelRatio, h * pixelRatio) // 填充背景色
        _ctx.save() // 保存当前绘制结果
    }
    /** 绘制线 */
    function drawLine(startX: number, startY: number, endX: number, endY: number, color?: string) {
        const _ctx = ctx.value
        if (!_ctx) return
        _ctx.lineWidth = lineWidth
        _ctx.strokeStyle = color || getColor()
        _ctx.beginPath()
        _ctx.moveTo((startX + offset) * pixelRatio, (startY + offset) * pixelRatio)
        _ctx.lineTo((endX + offset) * pixelRatio, (endY + offset) * pixelRatio)
        _ctx.stroke()
        _ctx.closePath()
        _ctx.save() // 保存当前绘制结果
    }
    /** 更新 canvas 大小 */
    function updateCanvasSize() {
        const parentEl = unref(appendEl)
        if (!parentEl || !canvas.value) return
        canvas.value.width = parentEl.offsetWidth * pixelRatio
        canvas.value.height = parentEl.offsetHeight * pixelRatio
    }
    /** 更新网格 */
    function updateGrid() {
        if (!canvas.value) return
        updateCanvasSize()
        drawGrid()
    }
    /** 显示 */
    function showGrid() {
        if (!canvas.value || hasShow()) return
        updateGrid()
        canvas.value.style.display = 'block'
    }
    /** 隐藏 */
    function hideGrid() {
        if (!canvas.value || !hasShow()) return
        canvas.value.style.display = 'none'
    }
    /** 是否显示 */
    function hasShow() {
        return canvas.value?.style.display === 'block'
    }

    return { updateGrid, showGrid, hideGrid }
}
