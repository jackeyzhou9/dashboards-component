<template>
    <div class="query-tab--item" :class="{ 'is-active': isActive, 'is-error': isError }">
        <a-input
            v-if="isEdit"
            class="w-[100px]"
            allowClear
            v-model:value="value"
            :maxlength="12"
            @blur="onBlur"
            ref="inputRef"
        />
        <template v-else>
            <div class="item-text" :title="value">{{ value }}</div>
            <EditIcon @click.stop="onEdit" />
            <CloseOutlined @click.stop="onDelete" />
        </template>
    </div>
</template>

<script setup lang="ts">
import { nextTick } from 'vue'
import { computed, ref } from 'vue'
import EditIcon from './icons/EditIcon.vue'
import { CloseOutlined } from '@ant-design/icons-vue'

const emit = defineEmits(['update:modelValue', 'delete'])
const props = defineProps({
    modelValue: {
        type: String,
        default: ''
    },
    isActive: {
        type: Boolean,
        default: false
    },
    isError: {
        type: Boolean,
        default: false
    }
})

const isEdit = ref(false)
const inputRef = ref<any>()

const value = computed({
    get: () => props.modelValue,
    set: (val: string) => emit('update:modelValue', val)
})

// 编辑查询标题
function onEdit() {
    isEdit.value = true
    nextTick(() => {
        inputRef.value?.focus()
    })
}
// 编辑查询标题输入框失去焦点
function onBlur() {
    isEdit.value = false
}
// 删除
function onDelete() {
    emit('delete')
}
</script>

<style scoped lang="scss">
.query-tab--item {
    min-width: 70px;
    max-width: 200px;
    height: 36px;
    background: #f6f6f6;
    border-radius: 6px;
    padding: 10px;
    box-sizing: border-box;
    font-weight: 500;
    font-size: 12px;
    color: #1b1d1f;
    line-height: 16px;
    display: flex;
    align-items: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    cursor: pointer;
    border: 1px solid #f6f6f6;
    .item-text {
        text-overflow: ellipsis;
        white-space: nowrap;
        overflow: hidden;
        flex: 1;
    }
    .anticon {
        margin-left: 6px;
        cursor: pointer;
        &:hover {
            opacity: 0.6;
        }
    }
    &.is-active {
        border: 1px solid #4166ff !important;
    }
    &.is-error {
        border: 1px solid #ff4d4f;
    }
}
</style>
