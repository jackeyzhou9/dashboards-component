import { inject, provide, readonly, ref, InjectionKey } from 'vue'

export function createContext<T>(defaultValue: T, key?: InjectionKey<T> | string, options?: any) {
    const contextKey = key || Symbol()
    const Provider = (value: T) => {
        provide(contextKey, readonly(ref(value)))
    }
    return {
        Provider,
        contextKey,
        defaultValue
    }
}

export function useContext<T>(context: { contextKey: symbol | string | InjectionKey<T>; defaultValue: T } | InjectionKey<T>) {
    if ('contextKey' in (context as any)) {
        return inject((context as any).contextKey, (context as any).defaultValue)
    }
    return inject(context as InjectionKey<T>)
}
