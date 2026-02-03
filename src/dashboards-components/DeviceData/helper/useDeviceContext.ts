import type { InjectionKey, Ref } from 'vue'
import { createContext, useContext } from '@/hooks/useContext'
import { HistoryItem } from './types'

export interface ContextProps {
    currentItem: Ref<HistoryItem> // 当前项
    setCurrentItem: (item: HistoryItem | null) => void // 设置当前项
}

const key: InjectionKey<ContextProps> = Symbol()

export function createDeviceContext(context: ContextProps) {
    return createContext<ContextProps>(context, key, {
        readonly: false,
        native: true
    })
}

export function useDeviceContext() {
    return useContext<ContextProps>(key)
}
