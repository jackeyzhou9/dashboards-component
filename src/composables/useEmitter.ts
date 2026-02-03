import type { Emitter } from 'mitt'
import mitt from 'mitt'
import { computed, unref, onBeforeUnmount, getCurrentInstance, type ComputedRef } from 'vue'

type CommonEventType<T = any> = {
    id: string
    data: T
    event: string
}

/** 可接收事件 */
type Events = {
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

const emitter: Emitter<Events> = mitt<Events>()

/**
 * 事件总线 Hook
 * 用于组件间通信
 */
export function useEmitter(
    event: keyof Events,
    callback?: EmitterCallback<Events[typeof event]['data']> | EmitterOptions,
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
    function eventHandler(params: Events[typeof event]) {
        const id = params.id
        if (!options?.listenAll && !listenIds.value?.includes(id)) return
        if (event !== params.event) return
        const data = params.data
        typeof callback === 'function' && callback(id, data)
    }

    /** 订阅事件 */
    function subscribe(data?: Events[typeof event]['data']) {
        emitter.emit(event, { id: subId.value, data: data || null, event } as Events[typeof event])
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

    return [subscribe, unsubscribe] as const
}

export { emitter }
