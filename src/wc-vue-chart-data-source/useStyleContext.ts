import type { InjectionKey } from 'vue'
import { createContext, useContext } from '@/hook/useContext'

export interface ContextProps {
    updateCurStyle: () => any // 设置当前项
}

const key: InjectionKey<ContextProps> = Symbol()

export function createStyleContext(context: ContextProps) {
    return createContext<ContextProps>(context, key, {
        readonly: false,
        native: true
    })
}

export function useStyleContext() {
    return useContext<ContextProps>(key)
}
