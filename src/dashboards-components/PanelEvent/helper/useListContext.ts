import { createContext, useContext } from '@/toolkit/useContext'
import { InjectionKey, WritableComputedRef } from 'vue'
import { PanelClickEventItemType } from './types'

export interface ListContextProps {
    formState: WritableComputedRef<{ eventList: PanelClickEventItemType[] }>
}

const key: InjectionKey<ListContextProps> = Symbol()

export function createListContext(context: ListContextProps) {
    return createContext<ListContextProps>(context, key, {
        readonly: false,
        native: true
    })
}

export function useListContext() {
    return useContext<ListContextProps>(key)
}
