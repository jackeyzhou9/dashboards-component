<template>
    <div
        class="fq-item-box"
        :class="[className, { 'is-add': isAdd, 'is-scale': isScale }]"
        :style="[boxStyle]"
    >
        <div class="fq-item-box__header" :style="headerStyle" ref="headerRef">
            <div class="fq-item-header" :class="{ 'fq-item-header--center': !isAdd }">
                <div v-if="!titleHide" class="fq-item-header__title">
                    <template v-if="isAdd">
                        <AddIcon :style="iconStyle" />
                        {{ t('addComponent') }}
                    </template>
                    <template v-else>
                        {{ title }}
                    </template>
                </div>
                <div class="fq-item-header__btn" @click.stop="onClickBtn" ref="btnRef" v-if="isEdit">
                    <CloseIcon v-if="isAdd" :style="iconStyle" />
                    <MoreIcon v-else :style="iconStyle" />
                </div>
            </div>
        </div>
        <template v-if="reRenderKey">
            <div
                class="fq-item-box__content"
                :style="contentStyle"
                :key="reRenderKey"
                ref="contentRef"
            >
                <slot />
            </div>
        </template>
    </div>
</template>

<script setup lang="ts">
import { computed, CSSProperties, PropType, reactive, ref } from 'vue'
import { useDashboardI18n } from '../composables/useDashboardStore'
import { useEmitter } from '../composables/useEmitter'
import { CloseIcon, MoreIcon, AddIcon } from './icons'
import type { GlobalConfigType, PanelConfigType, ConfigType } from '../types'

const emit = defineEmits(['clickMenu', 'close'])

const props = defineProps({
    id: {
        type: String,
        default: ''
    },
    globalPresetStyle: {
        type: Object as PropType<GlobalConfigType | null>,
        default: null
    },
    presetStyle: {
        type: Object as PropType<PanelConfigType | null>,
        default: null
    },
    item: {
        type: Object as PropType<ConfigType | null>,
        default: null
    },
    isAdd: {
        type: Boolean,
        default: false
    },
    isEdit: {
        type: Boolean,
        default: false
    },
    title: {
        type: String,
        default: ''
    },
    renderKey: {
        type: String,
        default: ''
    },
    zoom: {
        type: Number,
        default: 1
    },
    isScale: {
        type: Boolean,
        default: false
    }
})

const state = reactive({
    menuShow: false
})

const { t } = useDashboardI18n()

const headerRef = ref<HTMLElement>()
const contentRef = ref<HTMLElement>()
const btnRef = ref<HTMLElement>()

const titleHide = computed(() => props.presetStyle?.titleStyleVisible === false)

const className = computed(() => ({
    'is-edit': props.isEdit,
    'show-menu': state.menuShow,
    'hide-header': props.presetStyle?.titleStyleVisible === false
}))

const mergeProps = computed(() => {
    return {
        backgroundColor: props.globalPresetStyle?.backgroundColor,
        borderColor: props.presetStyle?.borderColor ?? props.globalPresetStyle?.borderColor,
        borderRadius: props.presetStyle?.borderRadius ?? props.globalPresetStyle?.borderRadius,
        borderStyle: props.presetStyle?.borderStyle ?? props.globalPresetStyle?.borderStyle,
        borderWidth: props.presetStyle?.borderWidth ?? props.globalPresetStyle?.borderWidth,
        contentColor: props.presetStyle?.contentColor ?? props.globalPresetStyle?.contentColor,
        titleColor: props.presetStyle?.titleColor ?? props.globalPresetStyle?.titleColor,
        titleBarColor: props.presetStyle?.titleBarColor ?? props.globalPresetStyle?.titleBarColor,
        titleIsBold: props.presetStyle?.titleIsBold ?? false,
        titleTextSize: props.presetStyle?.titleTextSize ?? 12
    }
})

const boxStyle = computed<CSSProperties>(() => {
    const presetStyle = mergeProps.value
    return {
        '--panel-bg-color': presetStyle?.contentColor || 'transparent',
        '--panel-zoom': props.zoom,
        '--panel-border-width': `${presetStyle?.borderWidth || 1}px`,
        ...(props.isScale && !titleHide.value ? { '--after-top': `${40 / props.zoom}px` } : {}),
        borderColor: presetStyle.borderColor || 'transparent',
        borderRadius: `${presetStyle.borderRadius ?? 1}px`,
        borderStyle: presetStyle.borderStyle || 'solid',
        borderWidth: `${presetStyle.borderWidth ?? 1}px`
    } as CSSProperties
})

const contentStyle = computed<CSSProperties>(() => {
    const presetStyle = mergeProps.value
    const style: CSSProperties = {}
    if (props.isScale) {
        style.transformOrigin = '0 0'
        style.transform = `scale(${props.zoom})`
    }
    return {
        backgroundColor: presetStyle?.contentColor || 'transparent',
        ...style
    }
})

const headerStyle = computed<CSSProperties>(() => {
    const presetStyle = mergeProps.value
    const style: CSSProperties = {}
    if (props.isAdd) {
        style.transformOrigin = '0 0'
        style.transform = `scale(${props.zoom})`
    }
    return {
        backgroundColor: presetStyle?.titleBarColor || 'transparent',
        color: presetStyle?.titleColor || '#000',
        fontWeight: presetStyle?.titleIsBold ? 'bold' : 'normal',
        fontSize: `${presetStyle?.titleTextSize || 12}px`,
        ...style
    }
})

const iconStyle = computed<CSSProperties>(() => {
    const presetStyle = mergeProps.value
    return {
        color: presetStyle?.titleColor || '#000',
        fill: presetStyle?.titleColor || '#000'
    }
})

const reRenderKey = computed(() =>
    props.renderKey ? `${props.renderKey}-${mergeProps.value.borderWidth}` : ''
)

const currentId = computed(() => props.id || '')

useEmitter('menuClick', menuClickHandler, { listenIds: currentId })
useEmitter('menuStatus', menuStatusHandler, { listenIds: currentId })
const [emitOpenMenu] = useEmitter('openMenu', { subId: currentId })
const [emitCloseMenu] = useEmitter('closeMenu', { subId: currentId })

function onClickBtn() {
    if (props.isAdd) {
        emitCloseMenu()
        emit('close', props.id)
        return
    }
    emitOpenMenu({ target: btnRef.value, type: 'body' })
}

function menuClickHandler(id: string, type: string) {
    emit('clickMenu', id, type)
}

function menuStatusHandler(_id: string, status: boolean) {
    state.menuShow = !!status
}
</script>

<style lang="scss" scoped>
.fq-item-box {
    width: 100%;
    height: 100%;
    overflow: hidden;
    box-sizing: border-box;
    position: relative;

    &::after {
        content: '';
        position: absolute;
        left: 0;
        top: 40px;
        width: 100%;
        height: 5px;
        margin-top: -3px;
        background-color: var(--panel-bg-color);
        z-index: 1;
        pointer-events: none;
    }

    &__header {
        position: absolute;
        left: 0;
        right: 0;
        top: 0;
        z-index: 10;
        color: #1b1d1f;
        height: 40px;
        font-weight: 500;
        font-size: 12px;

        .fq-item-header {
            height: 40px;
            box-sizing: border-box;
            padding: 10px 12px;
            display: flex;
            align-items: center;
            position: relative;
            z-index: 1;

            &--center {
                justify-content: center;
            }

            &__title {
                font-size: inherit;
                font-weight: inherit;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                flex: 1;
                text-align: center;
                padding-right: 20px;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 7px;

                svg {
                    width: 12px;
                    height: 12px;
                    flex-shrink: 0;
                }
            }

            &__btn {
                position: absolute;
                right: 10px;
                top: 10px;
                cursor: pointer;
                font-weight: 500;
                font-size: 20px;
                color: #1b1d1f;
                width: 20px;
                height: 20px;
                display: flex;
                align-items: center;
                justify-content: center;

                svg {
                    width: 20px;
                    height: 20px;
                }

                &:hover {
                    opacity: 0.8;
                }
            }
        }
    }

    &__content {
        box-sizing: border-box;
        height: calc(100% - 40px);
        margin-top: 40px;
        overflow: hidden;
        user-select: all;
        position: relative;
        z-index: 2;
    }

    &.is-add {
        .fq-item-box__header {
            width: calc(100% / var(--panel-zoom));
        }
    }

    &.is-scale {
        .fq-item-box__content {
            width: calc(100% / var(--panel-zoom));
            margin-top: 40px;
            height: calc((100% / var(--panel-zoom)) - (40px / var(--panel-zoom)));
        }

        &::after {
            top: calc(40px);
            width: calc(100%);
        }

        &.is-add {
            .fq-item-box__content {
                margin-top: calc(40px * var(--panel-zoom));
                height: calc((100% / var(--panel-zoom)) - 40px);
            }

            &::after {
                top: calc(40px * var(--panel-zoom));
            }
        }

        &.hide-header {
            .fq-item-box__content {
                height: calc((100% / var(--panel-zoom)));
                margin-top: 0;
            }
        }
    }

    &.hide-header {
        .fq-item-box__header {
            display: none;
            background-color: transparent !important;
            pointer-events: none;

            .fq-item-header {
                pointer-events: none;

                .fq-item-header__btn {
                    pointer-events: auto;
                }
            }

            &::after {
                display: none;
            }
        }

        .fq-item-box__content {
            height: 100%;
            margin-top: 0;
        }

        &::after {
            display: none;
        }

        &.is-edit:hover {
            .fq-item-box__header {
                display: block;
            }
        }

        &.show-menu {
            .fq-item-box__header {
                display: block;
            }
        }
    }
}
</style>
