import type { Emitter } from 'mitt'
import mitt from 'mitt'
import { ComputedRef, computed, unref, onBeforeUnmount, getCurrentInstance } from 'vue'
import { DragEventHandlerParams, ResizeEventHandlerParams } from './types'

type CommonEventType<T = any> = {
    id: string
    data: T
    event: string
}

/** 可接收事件 */
type Events = {
    /** 调整大小事件 */
    resizeEvent: ResizeEventHandlerParams
    /** 拖动事件 */
    dragEvent: DragEventHandlerParams
    /** 选择事件 */
    selectEvent: string
    /** 菜单点击 */
    menuClick: CommonEventType<string>
    /** 菜单状态 */
    menuStatus: CommonEventType<boolean>
    /** 打开菜单 */
    openMenu: CommonEventType<any>
    /** 关闭菜单 */
    closeMenu: CommonEventType<void>
    /** 上一层 */
    prevLevel: CommonEventType<string>
    /** 下一层 */
    nextLevel: CommonEventType<string>
}

type EmitterCallback<T> = (id: string, data: T) => void
interface EmitterOptions {
    // 订阅 id
    subId?: string | ComputedRef<string>
    // 监听 id
    listenIds?: string | string[] | ComputedRef<string | string[]>
    // 监听所有
    listenAll?: boolean
}

export const emitter: Emitter<Events> = mitt<Events>()

export function useEmitter(
    event: keyof Events,
    // 收到消息的回调
    callback?: EmitterCallback<any> | EmitterOptions,
    options?: EmitterOptions
) {
    options = typeof callback !== 'function' ? callback : options

    const listenIds = computed(() => {
        const ids = unref(options?.listenIds)
        if (!ids) return []
        return Array.isArray(ids) ? ids : [ids]
    })
    const subId = computed(() => unref(options?.subId))

    /** 事件处理 */
    function eventHandler(params: any) {
        const id = params.id
        if (!options?.listenAll && !listenIds.value?.includes(id)) return
        if (event !== params.event) return
        const data = params.data
        typeof callback === 'function' && callback(id, data)
    }
    /** 订阅事件 */
    function subscribe(data?: any) {
        emitter.emit(event, { id: subId.value, data: data || null, event } as any)
    }
    /** 取消订阅 */
    function unsubscribe() {
        emitter.off(event, eventHandler)
    }
    /** 监听消息 */
    function onMessage() {
        if (!listenIds.value?.length && !options?.listenAll) return
        emitter.on(event, eventHandler)
    }

    onMessage()
    
    // 只在组件上下文中注册生命周期钩子
    if (getCurrentInstance()) {
        onBeforeUnmount(() => {
            unsubscribe()
        })
    }

    return [subscribe, unsubscribe]
}
