<template>
    <div class="uploader" @click="uploadAvatar()">
        <el-icon v-if="isLoading" color="#4166FF"><Loading /></el-icon>
        <el-image v-else-if="url" :src="url" fit="contain" />
        <el-icon v-else class="uploader-icon">
            <i class="iconfont icon-tianjiatupian color-#ffffff"></i>
        </el-icon>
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
import { ref } from 'vue'
import { ElImage, ElIcon } from 'element-plus'
import { Loading } from '@element-plus/icons-vue'
import { putOSSImage } from '@/service/initApi'
import cancelIcon from '../assets/cancel.svg'
interface Props {
    defaultValue?: any
}
const prop = defineProps<Props>()
const url = ref(prop.defaultValue || '')
const backgroundControl = ref()
const uploadAvatar = () => {
    backgroundControl.value.click()
}
interface Emits {
    (e: 'change', value: string): void
}
const emit = defineEmits<Emits>()
const emitUrl = () => {
    emit('change', url.value)
}
const isLoading = ref(false)
// 上传图片
const setBackground = async (e: any) => {
    if (e.currentTarget.files[0]) {
        isLoading.value = true
        const file = e.currentTarget.files[0]
        const res = await putOSSImage(file)
        url.value = res.url
        isLoading.value = false
        emitUrl()
    }
}
const cancelUrl = () => {
    url.value = ''
    backgroundControl.value.value = null
    emitUrl()
}
</script>
<style scoped lang="scss">
.uploader {
    background: rgba(118, 118, 118, 0.46);
    border: 1px dashed #868b91;
    border-radius: 6px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    width: 76px;
    height: 30px;
    transition: var(--el-transition-duration-fast);
    display: flex;
    justify-content: center;
    align-items: center;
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
