<template>
    <a-upload
        class="icon-upload"
        v-model:fileList="state.fileList"
        list-type="picture"
        :showUploadList="false"
        name="file"
        :multiple="false"
        :maxCount="1"
        :before-upload="onBeforeUpload"
    >
        <div class="upload-btn">
            <a-spin :indicator="indicator" v-if="state.loading" />
            <img :src="imgUrl" v-else-if="imgUrl" />
            <i class="iconfont icon-tianjiatupian" v-else></i>
        </div>
    </a-upload>
</template>

<script setup lang="ts">
import { LoadingOutlined } from '@ant-design/icons-vue'
import { h } from 'vue'
import { useUploadStore } from '../helpers/useUploadStore'

const indicator = h(LoadingOutlined, { style: { fontSize: '14px' }, spin: true })
const { beforeUpload } = useUploadStore()

const emit = defineEmits<{
    (e: 'update:modelValue', value: string): void
    (e: 'change', value: string): void
}>()
const props = defineProps({
    modelValue: {
        type: String,
        default: ''
    }
})

const state = reactive({
    fileList: [] as any[],
    loading: false
})

const imgUrl = computed({
    get() {
        return props.modelValue
    },
    set(val) {
        emit('update:modelValue', val)
        emit('change', val)
    }
})

// 上传图片
async function onBeforeUpload(file: any) {
    state.loading = true
    try {
        const url = await beforeUpload(file)
        if (url) {
            imgUrl.value = url
        }
    } catch (error) {
        console.error(error)
    }
    state.loading = false
}
</script>

<style scoped lang="scss">
.icon-upload {
    display: block;
    line-height: 1;
    .upload-btn {
        width: 30px;
        height: 30px;
        background: #ffffff;
        border-radius: 4px;
        border: 1px dashed #e2e4f0;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        .iconfont {
            font-size: 14px !important;
        }
        img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
        }
        &:hover {
            border-color: #4166ff;
        }
    }
}
</style>
