import { PropType } from 'vue'
import { Comment, Decoration, Mode, Theme } from './types'

export const basicProps = {
    modelValue: {
        type: String,
        default: ''
    },
    mode: {
        type: String as PropType<Mode>,
        default: 'normal'
    },
    originalText: {
        type: String,
        default: ''
    },
    theme: {
        type: String as PropType<Theme>,
        default: 'light'
    },
    autoHeight: {
        type: Boolean,
        default: false
    },
    refreshAll: {
        type: Boolean,
        default: false
    },
    offsetLeft: {
        type: Number
    },
    addCommentIcon: {
        type: String,
        default: ''
    },
    expandCommentIcon: {
        type: String,
        default: ''
    },
    options: {
        type: Object,
        default: () => ({})
    },
    mouseTargetTypes: {
        type: Array as PropType<number[]>,
        default: () => [2, 4]
    },
    editorDecorations: {
        type: Array as PropType<Decoration[]>,
        default: () => []
    },
    comments: {
        type: Array as PropType<Comment[]>,
        default: () => []
    }
}
