<template>
    <a-select
        v-bind="$attrs"
        :options="options"
        v-model:value="currentValue"
        :open="state.visible"
        @click="onClickSelect"
        @blur="onBlur"
        :showSearch="false"
        mode="multiple"
        popupClassName="select-gateway-popup"
        allowClear
        showArrow
    >
        <template #dropdownRender v-if="options.length">
            <div class="select-gateway">
                <a-checkbox
                    class="gateway-list-header"
                    v-model:checked="state.checkAll"
                    :indeterminate="indeterminate"
                    @change="onCheckAllChange"
                    >{{ t('allType', true) }}</a-checkbox
                >
                <div class="gateway-list-content">
                    <a-checkbox-group v-model:value="currentValue">
                        <template v-for="v in options" :key="v.value">
                            <div :title="v.label">
                                <a-checkbox :value="v.value">{{ v.label }}</a-checkbox>
                            </div>
                        </template>
                    </a-checkbox-group>
                </div>
            </div>
        </template>
    </a-select>
</template>

<script setup lang="ts">
import { PropType, reactive } from 'vue'
import { useI18n } from '@/toolkit/translate'
import { useInjectFormItemContext } from 'ant-design-vue/es/form'

const formItemContext = useInjectFormItemContext()
const { t } = useI18n()
const emit = defineEmits(['update:modelValue'])
const props = defineProps({
    options: {
        type: Array as PropType<{ label: string; value: string }[]>,
        required: true
    },
    modelValue: {
        type: Array as PropType<string[]>,
        required: true
    }
})
const state = reactive({
    visible: false,
    checkAll: false
})

const currentValue = computed({
    get: () => props.modelValue,
    set: value => {
        emit('update:modelValue', value)
    }
})
const indeterminate = computed(() => {
    return currentValue.value?.length > 0 && currentValue.value?.length < props.options.length
})

watch(
    () => currentValue.value,
    (val, oldVal) => {
        state.checkAll = !!(props.options?.length && val?.length === props.options?.length)
        if (!oldVal) return
        formItemContext.onFieldChange()
    },
    { immediate: true, deep: true }
)

// 全选
function onCheckAllChange() {
    const list = state.checkAll ? props.options.map(v => v.value) : []
    currentValue.value = list
}
// 点击下拉框
function onClickSelect() {
    state.visible = !state.visible
    if (state.visible) {
        document.addEventListener('click', closeMenu)
    }
}
// 关闭下拉框
function closeMenu(e: MouseEvent) {
    const target = e.target as HTMLElement
    if (target.closest('.select-gateway-popup') || target.closest('.ant-select')) return
    state.visible = false
    document.removeEventListener('click', closeMenu)
}
// 失焦
function onBlur() {
    formItemContext.onFieldBlur()
}
</script>

<style lang="scss">
.select-gateway-popup {
    padding: 0;
    .select-gateway {
        padding: 4px;
        .gateway-list-header.ant-checkbox-wrapper {
            background: #f6f6f6;
            padding: 4px 12px;
            border-radius: 4px;
        }
        .ant-checkbox-wrapper {
            font-weight: 500;
            font-size: 12px;
            color: #1b1d1f;
            line-height: 18px;
            user-select: none;
            display: flex;
            flex-direction: row-reverse;
            padding: 8px 12px;
            background: transparent;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            border-radius: 6px;
            .ant-checkbox {
                flex: none;
            }
            & > span {
                flex: 1;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            &:hover {
                background: rgba(0, 0, 0, 0.04);
            }
            &.is-selected,
            &.ant-checkbox-wrapper-checked {
                background: #f6f8ff;
            }
            &.is-disabled {
                opacity: 0.8;
                color: #868b91;
                cursor: not-allowed;
            }
        }
        .gateway-list-content {
            max-height: 200px;
            overflow-y: auto;
            overflow-x: hidden;
            .ant-checkbox-group {
                display: block;
                width: 100%;
                overflow: hidden;
            }
        }
    }
}
</style>
