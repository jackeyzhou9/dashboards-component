<template>
    <el-form class="dir-form form-panel" :model="formData">
        <div class="box-flex">
            <el-form-item label="X" prop="x">
                <el-input-number
                    :placeholder="$t('xCoordinate')"
                    class="ctr-number"
                    v-model="formData.x"
                    :min="0"
                    :max="maxX"
                    :precision="0"
                    controls-position="right"
                >
                    <template #decrease-icon>
                        <el-icon>
                            <ArrowDown />
                        </el-icon>
                    </template>
                    <template #increase-icon>
                        <el-icon>
                            <ArrowUp />
                        </el-icon>
                    </template>
                </el-input-number>
            </el-form-item>
            <el-form-item label="Y" prop="y">
                <el-input-number
                    :placeholder="$t('yCoordinate')"
                    class="ctr-number"
                    v-model="formData.y"
                    :min="0"
                    :max="maxY"
                    :precision="0"
                    controls-position="right"
                >
                    <template #decrease-icon>
                        <el-icon>
                            <ArrowDown />
                        </el-icon>
                    </template>
                    <template #increase-icon>
                        <el-icon>
                            <ArrowUp />
                        </el-icon>
                    </template>
                </el-input-number>
            </el-form-item>
        </div>
    </el-form>
</template>

<script lang="ts" setup>
import { ElForm, ElFormItem, ElInputNumber, ElIcon } from 'element-plus'
import { ArrowDown, ArrowUp } from '@element-plus/icons-vue'
import { PropType, computed, nextTick, reactive, watch } from 'vue'
import { DirConfigType, SizeInfoType } from '../helpers/types'
import { DEFAULT_DIR_CONFIG } from '../helpers/contents'
import { cloneDeep } from 'lodash'
import { isEqualObject } from '../helpers/utils'
import useTranslate from '@/hook/useTranslate'

const { $t } = useTranslate()
const emit = defineEmits(['update:modelValue', 'restore'])
const props = defineProps({
    modelValue: {
        type: Object as PropType<DirConfigType | null>,
        default: null
    },
    sizeInfo: {
        type: Object as PropType<SizeInfoType | null>,
        default: null
    }
})

const formData = reactive<any>({
    ...DEFAULT_DIR_CONFIG(),
    x: 0,
    y: 0
})

const dirInfoKeys = computed(() => Object.keys(props.modelValue ?? {}))

let updatingConfig = true // 是否正在更新配置
watch(
    () => props.modelValue,
    val => {
        if (val === null) {
            updatingConfig = false
            Object.keys(formData).forEach(key => {
                if (dirInfoKeys.value.includes(key)) return
                formData[key] = props.modelValue?.[key as keyof DirConfigType] ?? (DEFAULT_DIR_CONFIG() as any)[key] ?? formData[key]
            })
        } else {
            Object.assign(formData, { ...val })
        }
        nextTick(() => {
            updatingConfig = true
        })
    },
    { deep: true, immediate: true }
)

// 因为需要对比是否有变化，所以需要深拷贝一份
const cloneFormData = computed(() => cloneDeep(formData))
// const maxX = computed(() => 10000000)
// const maxY = computed(() => 10000000)
const maxX = computed(() => (props.sizeInfo?.width ?? 0) - formData.w)
const maxY = computed(() => (props.sizeInfo?.height ?? 0) - formData.h)
// const maxW = computed(() => props.sizeInfo?.width - formData.x)
// const maxH = computed(() => props.sizeInfo?.height - formData.y)

watch(
    () => cloneFormData.value,
    (val, oldVal) => {
        if (!updatingConfig) return
        const { x, y, ...rest } = val
        const { x: oldX, y: oldY, ...OldRest } = oldVal
        const OldVal = OldRest
        if (x !== oldX || y !== oldY) {
            emit('update:modelValue', { ...val, x, y })
        }
        // 如果配置没有变化则不触发更新
        if (!isEqualObject(OldVal, rest)) {
            emit('update:modelValue', { ...val, ...rest })
        }
    },
    { deep: true }
)
</script>
