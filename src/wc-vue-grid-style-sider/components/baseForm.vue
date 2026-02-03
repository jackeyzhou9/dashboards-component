<template>
    <el-form class="base-form" :model="formData">
        <el-form-item :label="$t('name')" prop="name">
            <el-input v-model="formData.name" :placeholder="$t('name')" />
        </el-form-item>
        <el-form-item :label="$t('describe')" prop="desc">
            <el-input v-model="formData.describe" :placeholder="$t('describe')" />
        </el-form-item>
        <el-form-item :label="$t('position')" prop="path" v-if="pathStr">
            <el-input :value="pathStr" :placeholder="$t('position')" disabled />
        </el-form-item>
    </el-form>
</template>

<script lang="ts" setup>
import { ElForm, ElFormItem, ElInput } from 'element-plus'
import { PropType, computed, reactive, watch } from 'vue'
import { BaseInfoType } from '../helpers/types'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()
const emit = defineEmits(['update:modelValue'])
const props = defineProps({
    modelValue: {
        type: Object as PropType<BaseInfoType | null>,
        default: null
    }
})

const formData = reactive({
    name: '',
    describe: '',
    path: ''
})
// 去除空格
const pathStr = computed(() => formData.path.replace(/\s+/g, ''))
watch(
    () => props.modelValue,
    val => {
        Object.assign(formData, val)
    },
    { deep: true, immediate: true }
)
watch(
    () => formData,
    val => {
        emit('update:modelValue', val)
    },
    { deep: true }
)
</script>
