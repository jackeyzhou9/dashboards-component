import { ExtractPropTypes, Ref } from 'vue'
import { basicProps } from './props'

export type Mode = 'normal' | 'diff' | 'review'
export type Theme = 'light' | 'dark'

export interface Decoration {
    lineNumber: number
    icon?: string
    customClasses?: string
    glyphClassName?: string
}

export interface Comment {
    lineNumber: number
    isExpanded: boolean
    domNode?: HTMLElement
    heightInPx?: number
    allowEditorOverflow?: boolean
    offsetLeft?: number
}

export type CodeEditorProps = ExtractPropTypes<typeof basicProps>

export interface UseCodeEditor {
    editorEl: Ref<HTMLElement | null>
}

export interface PositionInfo {
    top?: number
    height?: number
}

export interface LayoutInfo extends PositionInfo {
    minimapWidth?: number
    offsetLeft?: number
}
