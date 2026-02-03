<template>
    <div
        class="uploader"
        :style="{
            width: `${boxWidth ?? 30}px`,
            height: `${boxHeight ?? 30}px`
        }"
        @click="uploadAvatar()"
    >
        <el-icon v-if="isLoading" color="#4166FF"><Loading /></el-icon>
        <el-image v-else-if="url" :src="url" fit="contain" />
        <el-icon v-else class="uploader-icon"> <img :src="uploadIcon" alt="" /></el-icon>
        <el-icon v-if="url" class="uploader-cancel" @click.stop="cancelUrl">
            <img :src="cancelIcon" alt="" />
        </el-icon>

        <input
            style="display: none"
            type="file"
            accept="image/jpeg, image/png, image/svg,image/svg+xml,image/gif"
            @change="e => setBackground(e)"
            ref="backgroundControl"
        />
    </div>
</template>

<script setup lang="ts">
import { inject, ref } from 'vue'
import { ElImage, ElIcon } from 'element-plus'
import { Loading } from '@element-plus/icons-vue'
import { putImage } from '@/lib/oss'
import uploadIcon from '@/components/icons/upload.svg'
import cancelIcon from '@/components/icons/cancel.svg'
interface Props {
    defaultValue?: any
    boxWidth?: number
    boxHeight?: number
}
const prop = defineProps<Props>()
const url = ref(prop.defaultValue || '')
const headerObj = inject<any>('headerObj')
const backgroundControl = ref()
const uploadAvatar = () => {
    backgroundControl.value.click()
}
interface Emits {
    (e: 'changeStyleConfig', value: string): void
    (
        e: 'getImgSize',
        value: {
            width: number
            height: number
        }
    ): void
}
const emit = defineEmits<Emits>()
const emitUrl = () => {
    emit('changeStyleConfig', url.value)
}
const isLoading = ref(false)
// 上传图片
const setBackground = async (e: any) => {
    if (e.currentTarget.files[0]) {
        isLoading.value = true
        const file = e.currentTarget.files[0]
        // const lineImg = URL.createObjectURL(file)
        // url.value = lineImg
        // emitUrl()
        // 创建一个新的URL对象，用于读取图片文件
        const imgUrl = URL.createObjectURL(file)
        // 创建一个新的Image对象
        const img = new Image()
        img.onload = function () {
            // 图片加载完成后，获取其宽度和高度
            const imgWidth = img.width
            const imgHeight = img.height
            // 释放URL对象
            URL.revokeObjectURL(imgUrl)
            emit('getImgSize', {
                width: imgWidth,
                height: imgHeight
            })
        }
        img.src = imgUrl

        const res = await putImage(file, headerObj.value)
        url.value = res.url
        isLoading.value = false
        emitUrl()
    }
}
const cancelUrl = () => {
    url.value = ''
    // 清空input已经选择的内容，从而避免无法重复选择一个图片
    backgroundControl.value.value = null
    emit('getImgSize', {
        width: 0,
        height: 0
    })
    emitUrl()
}
</script>
<style scoped lang="scss">
.uploader {
    border: 1px dashed var(--el-border-color);
    border-radius: 6px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: var(--el-transition-duration-fast);
    display: flex;
    justify-content: center;
    align-items: center;
    background-color: #fff;
    :deep(.el-image) {
        width: 100%;
        height: 100%;
    }
    &:hover {
        border-color: var(--el-color-primary);
        .uploader-cancel {
            visibility: visible;
        }
    }
    &-icon {
        font-size: 28px;
        color: #8c939d;
        text-align: center;
        width: 100%;
        height: 100%;
        > img {
            width: 50%;
            height: 50%;
        }
    }
    &-cancel {
        width: 40%;
        height: 40%;
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        visibility: hidden;
        > img {
            width: 100%;
            height: 100%;
        }
    }
}
</style>
