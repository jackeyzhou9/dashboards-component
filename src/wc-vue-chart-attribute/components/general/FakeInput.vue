<template>
    <div class="fake-content">
        <el-input
            v-if="inputStatus"
            v-model="modelValue"
            v-bind="$attrs"
            ref="myInput"
            @blur="handleInputBlur"
            @change="emit('change', modelValue)"
        />
        <div
            class="flex items-center h100% w100% fake-input"
            :class="{
                'placeholder-input': !modelValue
            }"
            v-else
        >
            <span @click="handleSwitchShowStatus">{{
                modelValue || $attrs.placeholder || ''
            }}</span>
        </div>
    </div>
</template>
<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { defineModel } from 'vue'
const emit = defineEmits<{
    (e: 'change', value: unknown): void
    (e: 'blur', value: unknown): void
}>()
const modelValue = defineModel('modelValue')
const inputStatus = ref(false)
const myInput = ref()
function handleInputBlur() {
    inputStatus.value = false
    emit('blur', modelValue)
}
async function handleSwitchShowStatus() {
    inputStatus.value = true
    await nextTick()
    myInput.value.focus()
}
</script>

<style lang="scss" scoped>
.fake-content {
    height: 33px;
    // 使用el-input的样式
    .fake-input {
        word-break: break-all;
        border-radius: 4px;
        border: 1px solid #dcdfe6;
        box-sizing: border-box;
        color: #1b1d1f;
        font-size: 14px;
        // outline: 0; // 使用原生input时需要加
        padding-left: 10px;
        padding-right: 6px;
        background-color: #fff;
        &.placeholder-input {
            color: var(--el-text-color-placeholder);
        }
        > span {
            width: 100%;
            white-space: nowrap;
            text-overflow: ellipsis;
            overflow: hidden;
        }
    }
}
</style>
