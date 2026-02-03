import { ComputedRef, ExtractPublicPropTypes, InjectionKey, Ref, inject, provide } from 'vue'
import { layoutProps } from './props'
import { LayoutItem } from './types'

const key: InjectionKey<ContextProps> = Symbol('LAYOUT_KEY')

export interface ContextProps {
    layout: Ref<LayoutItem[]> // 布局
    currentKeys: Ref<string[]> // 当前选中的 key
    layoutProps: ExtractPublicPropTypes<typeof layoutProps>
    layoutState: Record<string, any>
    layoutWidth: ComputedRef<number>
    layoutHeight: ComputedRef<number>
    getWidthRatio: ComputedRef<number>
    increaseItem: (item: any) => void
    decreaseItem: (item: any) => void
}

/** 创建注入参数 */
export function createContext(context: ContextProps) {
    provide(key, context)
}

/** 使用注入参数 */
export function useContext<T extends ContextProps>(defaultValue?: any): T {
    return inject(key, defaultValue || {})
}
