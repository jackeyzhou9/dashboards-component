import { createContext, useContext } from '@/toolkit/useContext'
import { TabComponentOptionsType } from '../helpers/types'
import { InjectionKey, Ref } from 'vue'

export interface FormContextProps {
    formState: Ref<Partial<TabComponentOptionsType>>
    emitConfigChange: () => void
    validate: () => Promise<boolean>
}

const key: InjectionKey<FormContextProps> = Symbol()

export function createFormContext(context: FormContextProps) {
    return createContext<FormContextProps>(context, key, {
        readonly: false,
        native: true
    })
}

export function useFormContext() {
    return useContext<FormContextProps>(key)
}
