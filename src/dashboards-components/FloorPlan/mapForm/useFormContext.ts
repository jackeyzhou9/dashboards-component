import { createContext, useContext } from '@/toolkit/useContext'
import { ComputedRef } from 'vue'
import { InjectionKey, Ref } from 'vue'

export interface FormContextProps {
    baseState: Record<string, any>
    formState: Record<string, any>
    mapFormRef: Ref<any>
    formProps: ComputedRef<Record<string, any>>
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
