import { Ref, onBeforeUnmount, nextTick, ComputedRef, watch, computed, unref } from 'vue'
import { getOriginalDimensions } from './common'

const lineList = ['xt', 'xc', 'xb', 'yl', 'yc', 'yr'] as const
type LineMap = {
    [key in (typeof lineList)[number]]?: {
        el: HTMLElement
        show: () => void
        hide: () => void
        isShow: () => boolean
    } | null
}

interface LineOptions {
    enable: boolean | ComputedRef<boolean>
    widthRatio: number | ComputedRef<number>
}

/** 辅助线逻辑 */
export function useLine(appendRef: Ref<HTMLElement | undefined>, options?: LineOptions) {
    const lineMap: LineMap = {} // 辅助线映射
    const disabled = computed(() => unref(options?.enable) === false)
    const widthRatio = computed(() => unref(options?.widthRatio))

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

    /** 置入参考线 */
    function init() {
        if (disabled.value) return
        for (let i = 0; i < lineList.length; i++) {
            const key = lineList[i] as (typeof lineList)[number]
            const node = document.createElement('div')
            node.classList.add('vgl-layout--line')
            node.classList.add(key[0] === 'x' ? 'is-vertical' : 'is-horizontal')
            lineMap[key] = {
                el: node,
                show() {
                    this.el.style.display = 'block'
                },
                hide() {
                    this.el.style.display = 'none'
                },
                isShow() {
                    return this.el.style.display !== 'none'
                }
            }
            appendRef.value?.appendChild(node)
        }
    }
    /** 注销 */
    function destroy() {
        for (let i = 0; i < lineList.length; i++) {
            const key = lineList[i] as (typeof lineList)[number]
            const line = lineMap[key]
            if (!line) continue
            appendRef.value?.removeChild(line.el)
        }
    }
    /** 检测是否相近 */
    function check(
        dragInfo: { left: number; right: number; top: number; bottom: number },
        checkNodes: HTMLElement[]
    ) {
        if (!checkNodes?.length || disabled.value) return
        uncheck()
        const dragRect = {
            left: dragInfo.left, // 计算拖拽元素相对于父容器的 x 位置
            right: dragInfo.right, // 计算拖拽元素相对于父容器的 x 位置
            top: dragInfo.top, // 计算拖拽元素相对于父容器的 y 位置
            bottom: dragInfo.bottom, // 计算拖拽元素相对于父容器的 y 位置
            width: dragInfo.right - dragInfo.left,
            height: dragInfo.bottom - dragInfo.top
        }
        const parentRect = getOriginalDimensions(appendRef.value, widthRatio.value) // 根容器的位置
        if (!parentRect) return
        for (let i = 0; i < checkNodes.length; i++) {
            const item = checkNodes[i]
            if (!item) continue
            item.classList.remove('is-active')
            const clientRect = getOriginalDimensions(item, widthRatio.value) // 容器的位置
            const itemRect = {
                left: clientRect.left - parentRect.left, // 计算容器相对于父容器的 x 位置
                right: clientRect.right - parentRect.left, // 计算容器相对于父容器的 x 位置
                top: clientRect.top - parentRect.top, // 计算容器相对于父容器的 y 位置
                bottom: clientRect.bottom - parentRect.top, // 计算容器相对于父容器的 y 位置
                width: clientRect.width,
                height: clientRect.height
            }
            const dragWidthHalf = dragRect.width / 2
            const dragHeightHalf = dragRect.height / 2
            const itemWidthHalf = itemRect.width / 2
            const itemHeightHalf = itemRect.height / 2
            const conditions = {
                // 横向顶部线
                xt: [
                    // 顶部与顶部对齐
                    {
                        isNearly: isNearly(dragRect.top, itemRect.top),
                        lineNode: lineMap.xt,
                        lineValue: itemRect.top * widthRatio.value
                    },
                    // 顶部与中线对齐
                    {
                        isNearly: isNearly(dragRect.top, itemRect.top + itemHeightHalf),
                        lineNode: lineMap.xt,
                        lineValue: (itemRect.top + itemHeightHalf) * widthRatio.value
                    },
                    // 顶部与低部对齐
                    {
                        isNearly: isNearly(dragRect.top, itemRect.bottom),
                        lineNode: lineMap.xt,
                        lineValue: itemRect.bottom * widthRatio.value
                    },
                    // 顶部与根容器中线对齐
                    {
                        isNearly: isNearly(dragRect.top, parentRect.height / 2),
                        lineNode: lineMap.xt,
                        lineValue: (parentRect.height / 2) * widthRatio.value
                    }
                ],
                // 横向底部线
                xb: [
                    // 底部与底部对齐
                    {
                        isNearly: isNearly(dragRect.bottom, itemRect.bottom),
                        lineNode: lineMap.xb,
                        lineValue: itemRect.bottom * widthRatio.value
                    },
                    // 底部与中线对齐
                    {
                        isNearly: isNearly(dragRect.bottom, itemRect.top + itemHeightHalf),
                        lineNode: lineMap.xb,
                        lineValue: (itemRect.top + itemHeightHalf) * widthRatio.value
                    },
                    // 底部与顶部对齐
                    {
                        isNearly: isNearly(dragRect.bottom, itemRect.top),
                        lineNode: lineMap.xb,
                        lineValue: itemRect.top * widthRatio.value
                    },
                    // 底部与根容器中线对齐
                    {
                        isNearly: isNearly(dragRect.bottom, parentRect.height / 2),
                        lineNode: lineMap.xb,
                        lineValue: (parentRect.height / 2) * widthRatio.value
                    }
                ],
                // 横向中线
                xc: [
                    // 中线与顶部对齐
                    {
                        isNearly: isNearly(dragRect.top + dragHeightHalf, itemRect.top),
                        lineNode: lineMap.xc,
                        lineValue: itemRect.top * widthRatio.value
                    },
                    // 中线与中线对齐
                    {
                        isNearly: isNearly(
                            dragRect.top + dragHeightHalf,
                            itemRect.top + itemHeightHalf
                        ),
                        lineNode: lineMap.xc,
                        lineValue: (itemRect.top + itemHeightHalf) * widthRatio.value
                    },
                    // 中线与底部对齐
                    {
                        isNearly: isNearly(dragRect.top + dragHeightHalf, itemRect.bottom),
                        lineNode: lineMap.xc,
                        lineValue: itemRect.bottom * widthRatio.value
                    },
                    // 中线与根容器中线对齐
                    {
                        isNearly: isNearly(dragRect.top + dragHeightHalf, parentRect.height / 2),
                        lineNode: lineMap.xc,
                        lineValue: (parentRect.height / 2) * widthRatio.value
                    }
                ],
                // 纵向左线
                yl: [
                    // 左边与左边对齐
                    {
                        isNearly: isNearly(dragRect.left, itemRect.left),
                        lineNode: lineMap.yl,
                        lineValue: itemRect.left * widthRatio.value
                    },
                    // 左边与中线对齐
                    {
                        isNearly: isNearly(dragRect.left, itemRect.left + itemWidthHalf),
                        lineNode: lineMap.yl,
                        lineValue: (itemRect.left + itemWidthHalf) * widthRatio.value
                    },
                    // 右边与左边对齐
                    {
                        isNearly: isNearly(dragRect.left, itemRect.right),
                        lineNode: lineMap.yl,
                        lineValue: itemRect.right * widthRatio.value
                    },
                    // 左边与根容器中线对齐
                    {
                        isNearly: isNearly(dragRect.left, parentRect.width / 2),
                        lineNode: lineMap.yl,
                        lineValue: (parentRect.width / 2) * widthRatio.value
                    }
                ],
                // 纵向右线
                yr: [
                    // 右边与右边对齐
                    {
                        isNearly: isNearly(dragRect.right, itemRect.right),
                        lineNode: lineMap.yr,
                        lineValue: itemRect.right * widthRatio.value
                    },
                    // 右边与中线对齐
                    {
                        isNearly: isNearly(dragRect.right, itemRect.left + itemWidthHalf),
                        lineNode: lineMap.yr,
                        lineValue: (itemRect.left + itemWidthHalf) * widthRatio.value
                    },
                    // 右边与右边对齐
                    {
                        isNearly: isNearly(dragRect.right, itemRect.left),
                        lineNode: lineMap.yr,
                        lineValue: itemRect.left * widthRatio.value
                    },
                    // 右边与根容器中线对齐
                    {
                        isNearly: isNearly(dragRect.right, parentRect.width / 2),
                        lineNode: lineMap.yr,
                        lineValue: (parentRect.width / 2) * widthRatio.value
                    }
                ],
                // 纵向中线
                yc: [
                    // 中线与左线对齐
                    {
                        isNearly: isNearly(dragRect.left + dragWidthHalf, itemRect.left),
                        lineNode: lineMap.yc,
                        lineValue: itemRect.left * widthRatio.value
                    },
                    // 中线与中线对齐
                    {
                        isNearly: isNearly(
                            dragRect.left + dragWidthHalf,
                            itemRect.left + itemWidthHalf
                        ),
                        lineNode: lineMap.yc,
                        lineValue: (itemRect.left + itemWidthHalf) * widthRatio.value
                    },
                    // 中线与右线对齐
                    {
                        isNearly: isNearly(dragRect.left + dragWidthHalf, itemRect.right),
                        lineNode: lineMap.yc,
                        lineValue: itemRect.right * widthRatio.value
                    },
                    // 中线与根容器中线对齐
                    {
                        isNearly: isNearly(dragRect.left + dragWidthHalf, parentRect.width / 2),
                        lineNode: lineMap.yc,
                        lineValue: (parentRect.width / 2) * widthRatio.value
                    }
                ]
            }
            const keys = Object.keys(conditions)
            // 遍历符合的条件并处理
            keys.forEach(key => {
                const arr = conditions[key]
                const v = arr.find(v => v.isNearly)
                if (!v) return
                item.classList.add('is-active')
                const str = key[0] === 'x' ? 'top' : 'left'
                v.lineNode.el.style[str] = `${v.lineValue}px`
                v.lineNode.show()
            })
        }
    }
    /** 取消参考线 */
    function uncheck() {
        if (disabled.value) return
        Object.values(lineMap).forEach(v => v?.hide())
        Array.from(document.querySelectorAll('.vgl-layout--line.is-active')).forEach(item =>
            item.classList.remove('is-active')
        )
    }
    /** 是否相近 */
    function isNearly(dragValue: number, targetValue: number) {
        return Math.abs(dragValue - targetValue) <= 2
    }

    return { check, uncheck }
}
