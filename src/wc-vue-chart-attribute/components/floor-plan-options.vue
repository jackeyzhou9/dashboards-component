<template>
    <div v-if="configObj.mapUrl" class="floor-plan-options" ref="rootElement">
        <el-form ref="formRef" :model="configObj" class="form-wrap" label-position="top">
            <el-form-item prop="isShowZoom" :label="$t('isShowZoom', true)">
                <template #label>
                    <div class="flex-cs gap-[10px]">
                        <span>{{ $t('isShowZoom', true) }}</span>
                        <a-tooltip placement="bottom">
                            <template #title>{{ $t('isShowMapLeftZoomIcon', true) }}</template>
                            <QuestionCircleOutlined />
                        </a-tooltip>
                    </div>
                </template>
                <el-segmented
                    v-model="configObj.isShowZoom"
                    :options="showHideOptions"
                    @change="emitConfigChange"
                />
            </el-form-item>
            <el-form-item prop="isShowSearch" :label="$t('isShowSearch', true)">
                <template #label>
                    <div class="flex-cs gap-[10px]">
                        <span>{{ $t('isShowSearch', true) }}</span>
                        <a-tooltip placement="bottom">
                            <template #title>{{ $t('isShowMapLeftSearchIcon', true) }}</template>
                            <QuestionCircleOutlined />
                        </a-tooltip>
                    </div>
                </template>
                <el-segmented
                    v-model="configObj.isShowSearch"
                    :options="showHideOptions"
                    @change="emitConfigChange"
                />
            </el-form-item>
            <el-form-item prop="isShowLabel" :label="$t('isShowLabel', true)">
                <template #label>
                    <div class="flex-cs gap-[10px]">
                        <span>{{ $t('isShowLabel', true) }}</span>
                        <a-tooltip placement="bottom">
                            <template #title>{{ $t('isShowMapLeftLabelIcon', true) }}</template>
                            <QuestionCircleOutlined />
                        </a-tooltip>
                    </div>
                </template>
                <el-segmented
                    v-model="configObj.isShowLabel"
                    :options="showHideOptions"
                    @change="emitConfigChange"
                />
            </el-form-item>
            <el-form-item
                prop="isShowLabelImmediately"
                :label="$t('isShowLabelImmediately', true)"
                v-if="configObj.isShowLabel"
            >
                <template #label>
                    <div class="flex-cs gap-[10px]">
                        <span>{{ $t('isShowLabelImmediately', true) }}</span>
                        <a-tooltip placement="bottom">
                            <!-- 如果有图例，则立即显示图例列表 -->
                            <template #title>{{
                                $t('isShowLabelImmediatelyTooltip', true)
                            }}</template>
                            <QuestionCircleOutlined />
                        </a-tooltip>
                    </div>
                </template>
                <el-segmented
                    v-model="configObj.isShowLabelImmediately"
                    :options="yesNoOptions"
                    @change="emitConfigChange"
                />
            </el-form-item>
            <!-- 初始化选中点 -->
            <el-form-item prop="defaultSelectPoint" :label="$t('initSelectPoint', true)">
                <el-select
                    v-model="configObj.defaultSelectPoint"
                    :placeholder="$t('pleaseSelectAPoint', true)"
                    @change="emitConfigChange"
                    filterable
                    popper-class="floor-plan-select-popper"
                    clearable
                >
                    <el-option
                        v-for="v in pointList"
                        :value="v.value"
                        :label="v.label"
                        :key="v.value"
                    />
                </el-select>
            </el-form-item>
            <!-- 是否可以缩放 -->
            <el-form-item prop="isCanZoom" :label="$t('isCanZoom', true)">
                <el-segmented
                    v-model="configObj.isCanZoom"
                    :options="yesNoOptions"
                    @change="emitConfigChange"
                />
            </el-form-item>
            <!-- 是否可以平移 -->
            <el-form-item prop="isCanPan" :label="$t('isCanPan', true)">
                <el-segmented
                    v-model="configObj.isCanPan"
                    :options="yesNoOptions"
                    @change="emitConfigChange"
                />
            </el-form-item>
            <!-- 选中是否平移 -->
            <el-form-item prop="selectIsPan" :label="$t('selectIsPan', true)">
                <el-segmented
                    v-model="configObj.selectIsPan"
                    :options="yesNoOptions"
                    @change="emitConfigChange"
                />
            </el-form-item>
            <!-- 点图标大小 -->
            <el-form-item prop="pointIconSize" :label="$t('pointIconSize', true)">
                <el-input-number
                    v-model="configObj.pointIconSize"
                    :min="1"
                    :max="100"
                    @change="emitConfigChange"
                />
            </el-form-item>
        </el-form>
    </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { FloorPlanOptionsType } from '@/types'
import useTranslate from '@/hook/useTranslate'
import { ElForm, ElFormItem, FormInstance } from 'element-plus'
import { QuestionCircleOutlined } from '@ant-design/icons-vue'

const defaultModel: FloorPlanOptionsType = {
    isShowZoom: true,
    isShowSearch: true,
    isShowLabel: true,
    isShowLabelImmediately: true,
    isCanZoom: true,
    isCanPan: true,
    selectIsPan: true,
    pointIconSize: 22,
    defaultSelectPoint: '',
    mapUrl: '',
    descList: [],
    pointList: []
}

const emit = defineEmits<{
    (e: 'configChange', value: FloorPlanOptionsType | null): void
}>()
const prop = defineProps({
    config: {
        type: String,
        default: ''
    }
})

const { $t } = useTranslate()
const formRef = ref<FormInstance>()
const rootElement = ref()
const configObj = ref<FloorPlanOptionsType>(defaultModel)
const showHideOptions = computed(() => [
    { label: $t('show', true), value: true },
    { label: $t('hide', true), value: false }
])
const yesNoOptions = computed(() => [
    { label: $t('yes', true), value: true },
    { label: $t('no', true), value: false }
])
const pointList = computed(() => {
    return configObj.value.pointList.map(v => ({ label: v.name, value: v.uuid }))
})

// 发布配置变化
function emitConfigChange() {
    nextTick(() => {
        let params: FloorPlanOptionsType | null = null
        if (configObj.value) {
            const options: FloorPlanOptionsType = JSON.parse(prop.config || 'null')
            params = {
                ...options,
                isShowZoom: configObj.value.isShowZoom,
                isShowSearch: configObj.value.isShowSearch,
                isShowLabel: configObj.value.isShowLabel,
                isShowLabelImmediately: configObj.value.isShowLabelImmediately,
                defaultSelectPoint: configObj.value.defaultSelectPoint,
                isCanZoom: configObj.value.isCanZoom,
                isCanPan: configObj.value.isCanPan,
                selectIsPan: configObj.value.selectIsPan,
                pointIconSize: configObj.value.pointIconSize
            }
        }
        emit('configChange', params)
    })
}
// 设置配置对象
function setConfigObj() {
    const options: FloorPlanOptionsType = JSON.parse(prop.config || 'null')
    configObj.value = {
        ...defaultModel,
        ...options
    }
}
// 校验表单
async function validate() {
    let valid = false
    try {
        await formRef.value?.validate()
        valid = true
    } catch (_error) {
        valid = false
    }
    return valid
}

watch(
    () => prop.config,
    () => {
        setConfigObj()
    }
)
onMounted(() => {
    setConfigObj()
})

defineExpose({ validate })
</script>

<style scoped lang="scss">
.floor-plan-options {
    .form-wrap {
        margin-top: 10px;
        :deep(.el-segmented) {
            user-select: none;
        }
    }
    :deep(.el-select) {
        width: 200px;
        .el-select__input {
            &:focus {
                box-shadow: none;
            }
        }
    }
}
</style>
