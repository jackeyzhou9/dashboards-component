<template>
    <div class="panel-empty">
        <div
            class="absolute inset-0 flex items-center justify-center bg-[#fff] opacity-40 z-1"
            v-if="imageState.loading"
        >
            <a-spin />
        </div>
        <div class="flex-c flex-col">
            <div class="w-[102px] h-[86px]">
                <img src="./assets/empty-icon.svg" class="block size-full" />
            </div>
            <div class="mt-[50px]">
                <a-upload
                    v-model:fileList="fileList"
                    list-type="picture"
                    :showUploadList="false"
                    name="file"
                    :multiple="false"
                    :maxCount="1"
                    :before-upload="beforeUpload"
                    ref="uploadRef"
                >
                    <a-button
                        type="primary"
                        class="upload-btn"
                        :loading="imageState.loading"
                        :disabled="imageState.loading"
                    >
                        <template #icon>
                            <PlusOutlined />
                        </template>
                        {{ t('addMap', true) }}
                    </a-button>
                </a-upload>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { PlusOutlined } from '@ant-design/icons-vue'
import { FloorPlanOptionsType } from '@/types'
import { PropType } from 'vue'
import { useI18n } from '@/toolkit/translate'
import { putOSSImage } from '@/service/initApi'
import { message } from 'ant-design-vue'

const { t } = useI18n()
const emit = defineEmits<{
    (e: 'change', value: FloorPlanOptionsType | null): void
}>()
const prop = defineProps({
    config: {
        type: Object as PropType<FloorPlanOptionsType>,
        default: null
    }
})

const fileList = ref([])
const imageState = reactive({
    loading: false,
    url: ''
})

// 发布配置变化
function emitConfigChange() {
    nextTick(() => {
        let params: FloorPlanOptionsType | null = null
        if (fileList.value) {
            params = {
                pointList: [],
                descList: [],
                ...prop.config,
                mapUrl: imageState.url || ''
            }
        }
        emit('change', params)
    })
}
// 上传图片
async function beforeUpload(file: any) {
    if (!file) return
    const error = checkImage(file)
    if (error) {
        message.error(error)
        return Promise.reject()
    }
    imageState.loading = true
    try {
        const data = await putOSSImage(file)
        imageState.url = data.url
        emitConfigChange()
    } catch (error) {
        console.error(error)
    }
    imageState.loading = false
    return Promise.reject()
}
// 检查图片
function checkImage(file: any) {
    // 判断是否是图片 jpg png svg
    if (!['image/jpeg', 'image/png', 'image/svg+xml'].includes(file.type)) {
        return t('imageFormatError', true)
    }
    const isLt5M = file.size / 1024 / 1024 < 5
    if (!isLt5M) {
        return t('imageMustSmallerThanFiveMb', true)
    }
    return ''
}
// 设置配置对象
function setConfigObj() {
    const options: FloorPlanOptionsType = prop.config
    fileList.value = options?.mapUrl ? [{ url: options.mapUrl, uid: `${Date.now()}` }] : []
}

onMounted(() => {
    setConfigObj()
})
</script>

<style lang="scss" scoped>
.panel-empty {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    position: relative;
    border: 1px solid #e2e4f0;
    background: #ffffff;
    :deep(.upload-btn) {
        width: 90px;
        height: 32px;
        background: #4166ff;
        border-radius: 6px;
        font-weight: 400;
        font-size: 12px;
        color: #ffffff;
        padding: 0;
    }
}
</style>
