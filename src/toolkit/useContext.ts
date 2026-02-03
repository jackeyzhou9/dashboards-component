import { InjectionKey, UnwrapRef, readonly as defineReadonly } from 'vue'

/** 创建注入参数 */
export interface CreateContextOptions {
    /** 是否只读 */
    readonly?: boolean
    /** 是否创建 provider */
    createProvider?: boolean
    /** 是否原生注入 */
    native?: boolean
}

/** 浅层解包 */
type ShallowUnwrap<T> = {
    [P in keyof T]: UnwrapRef<T[P]>
}

/** 创建注入参数 */
export function createContext<T>(
    context: any,
    key: InjectionKey<T> = Symbol(),
    options: CreateContextOptions = {}
) {
    const { readonly = true, createProvider = true, native = false } = options
    const state = reactive(context)
    const provideData = readonly ? defineReadonly(state) : state
    createProvider && provide(key, native ? context : provideData)

    return { state }
}

/** 使用注入参数 */
export function useContext<T>(key: InjectionKey<T>, native?: boolean): T
export function useContext<T>(
    key: InjectionKey<T> = Symbol(),
    defaultValue?: any
): ShallowUnwrap<T> {
    return inject(key, defaultValue || {})
}
