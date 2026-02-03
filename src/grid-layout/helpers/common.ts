import { CSSProperties } from 'vue'
import type { LayoutItem } from './types'

/**
 * 验证布局。抛出错误
 * @param layout 布局项数组
 * @param contextName 错误的上下文名称
 */
export function validateLayout(layout: LayoutItem[], contextName?: string): void {
    contextName = contextName || 'Layout'
    // 如果不是数组，抛出错误
    if (!Array.isArray(layout)) throw new Error(`${contextName} must be an array!`)
    const subProps = ['x', 'y', 'w', 'h', 'z'] // 基础属性
    const keyArr: any[] = []
    // 遍历布局项
    for (let i = 0, len = layout.length; i < len; i++) {
        const item = layout[i]
        // 遍历基础属性
        for (let j = 0; j < subProps.length; j++) {
            const prop = subProps[j]
            // 验证是否是数字
            if (typeof item?.[prop] !== 'number') {
                throw new Error(`Layout: ${contextName}[${i}].${prop} must be a number!`)
            }
        }
        // 验证 id
        if (item.id === undefined || item.id === null) {
            throw new Error(`Layout: ${contextName}[${i}].id cannot be null!`)
        }
        // 验证 id 类型
        if (typeof item.id !== 'number' && typeof item.id !== 'string') {
            throw new Error(`Layout: ${contextName}[${i}].id must be a string or number!`)
        }
        // 验证 id 是否唯一
        if (keyArr.indexOf(item.id) >= 0) {
            throw new Error(`Layout: ${contextName}[${i}].id must be unique!`)
        }
        // 添加到 keyArr
        keyArr.push(item.id)
    }
}

/** 设置偏移 */
export function setTransform(
    top: number,
    left: number,
    width: number,
    height: number
): CSSProperties {
    const translate = `translate3d(${left}px,${top}px, 0)`
    return {
        transform: translate,
        WebkitTransform: translate,
        MozTransform: translate,
        msTransform: translate,
        OTransform: translate,
        width: `${width}px`,
        height: `${height}px`,
        position: 'absolute'
    }
}

/** 返回布局的底部坐标 */
export function bottom(layout: LayoutItem[]) {
    let max = 0
    let bottomY: number
    for (let i = 0, len = layout.length; i < len; i++) {
        bottomY = layout[i].y + layout[i].h
        if (bottomY > max) max = bottomY
    }
    return max
}

/** 获取最大边界 */
export function getMaxBoundary(layout: LayoutItem[]) {
    let maxL = NaN
    let maxT = NaN
    let maxR = NaN
    let maxB = NaN
    for (let i = 0; i < layout.length; i++) {
        const item = layout[i]
        if (!item) continue
        maxL = isNaN(maxL) ? item.x : Math.min(maxL, item.x)
        maxT = isNaN(maxT) ? item.y : Math.min(maxT, item.y)
        maxR = isNaN(maxR) ? item.x + item.w : Math.max(maxR, item.x + item.w)
        maxB = isNaN(maxB) ? item.y + item.h : Math.max(maxB, item.y + item.h)
    }
    return { left: maxL, top: maxT, right: maxR, bottom: maxB }
}

/** 按ID获取布局项。用于在必要时稍后覆盖。 */
export function getLayoutItem(layout: LayoutItem[], id: string): LayoutItem | undefined {
    for (let i = 0, len = layout.length; i < len; i++) {
        if (layout[i].id === id) return layout[i]
    }
}

/** 找到当前所有的交叉列 */
export function findCrossCols(layout: LayoutItem[], x: number, w: number) {
    const cols: any[] = []
    const start = x
    const end = x + w
    for (let i = 0; i < layout.length; i++) {
        const item = layout[i]
        const itemStart = item.x
        const itemEnd = item.x + item.w
        // 找到在当前列里的所有元素
        if (itemStart < end && itemEnd > start) {
            cols.push(item)
        }
    }
    return cols
}

/** 网格单位转换为像素 */
export function calcGridToPx(gridUnits = 0, colOrRowSize: number) {
    // 如果不是数字，直接返回
    if (!Number.isFinite(+gridUnits)) return gridUnits
    return gridUnits * colOrRowSize
}

/** 像素转换为网格单位 */
export function calcPxToGrid(pxUnit: number, colOrRowSize: number) {
    if (!Number.isFinite(pxUnit)) return pxUnit
    return pxUnit / colOrRowSize
}

/** 边界约束 */
export function clamp(num: number, upperBound: number, lowerBound = 0) {
    const minBoundary = lowerBound || 0 // 最小边界
    return Math.max(Math.min(num, upperBound), minBoundary)
}
/** 获取 {x, y} 位置 */
export function getControlPosition(e: MouseEvent) {
    return offsetXYFromParentOf(e)
}

/** 从 offsetParent 获取 */
export function offsetXYFromParentOf(evt: MouseEvent) {
    const offsetParent = (evt.target as HTMLElement)?.offsetParent || document.body
    const offsetParentRect =
        (evt as any).offsetParent === document.body
            ? { left: 0, top: 0 }
            : offsetParent.getBoundingClientRect()
    const x = evt.clientX + offsetParent.scrollLeft - offsetParentRect.left
    const y = evt.clientY + offsetParent.scrollTop - offsetParentRect.top
    return { x, y }
}

/** 创建拖动核心参数 */
export function createCoreData(lastX: number, lastY: number, x: number, y: number) {
    // 状态更改通常是异步的（但并非总是如此！）我们想要最新的值。
    const isStart = !isNum(lastX)
    // 如果这是我们的第一次移动，使用 x 和 y 作为最后的坐标
    if (isStart) {
        return { deltaX: 0, deltaY: 0, lastX: x, lastY: y, x, y }
    } else {
        return { deltaX: x - lastX, deltaY: y - lastY, lastX, lastY, x, y }
    }
}

/** 是否是数字 */
function isNum(num: unknown): num is number {
    return typeof num === 'number' && !Number.isNaN(num)
}

/** 获取所有叠加元素 */
export function getAllCollisions(layout: LayoutItem[], layoutItem: LayoutItem): Array<LayoutItem> {
    return layout.filter(l => collides(l, layoutItem))
}

/** 检测是否发生碰撞 */
export function collides(l1: LayoutItem, l2: LayoutItem): boolean {
    if (l1 === l2) return false // same element
    if (l1.x + l1.w <= l2.x) return false // l1 is left of l2
    if (l1.x >= l2.x + l2.w) return false // l1 is right of l2
    if (l1.y + l1.h <= l2.y) return false // l1 is above l2
    if (l1.y >= l2.y + l2.h) return false // l1 is below l2
    return true // boxes overlap
}

/** 获取原始尺寸 */
export function getOriginalDimensions(e: HTMLElement | Element, widthRatio: number) {
    const rect = e.getBoundingClientRect()
    return {
        width: rect.width / widthRatio,
        height: rect.height / widthRatio,
        x: rect.x / widthRatio,
        y: rect.y / widthRatio,
        right: rect.right / widthRatio,
        bottom: rect.bottom / widthRatio,
        left: rect.left / widthRatio,
        top: rect.top / widthRatio
    } as DOMRect
}
