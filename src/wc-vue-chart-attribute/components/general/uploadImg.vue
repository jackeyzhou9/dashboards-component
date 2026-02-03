<template>
    <div>
        <baseItem titleKey="userDefinedIcon">
            <div class="uploader" @click="uploadAvatar()">
                <el-image
                    v-if="sucImg"
                    :src="sucImg"
                    style="width: 48px; height: 48px"
                    fit="contain"
                />

                <el-icon v-else class="uploader-icon"> <img :src="uploadIcon" alt="" /></el-icon>
            </div>
        </baseItem>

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
import { ElImage, ElIcon } from 'element-plus'
import { ref, inject, watch } from 'vue'
import baseItem from './baseItem.vue'
import { putImage } from '@/lib/oss'
import uploadIcon from '@/components/icons/upload.svg'
const headerObj = inject<any>('headerObj')
const backgroundControl = ref()
const uploadAvatar = () => {
    backgroundControl.value.click()
}
const prop = defineProps<{
    img: string
}>()
const sucImg = ref()
watch(
    () => prop.img,
    () => {
        sucImg.value = prop.img || ''
    },
    {
        immediate: true
    }
)
interface Emits {
    (e: 'uploadImg', value: string): void
}
const emit = defineEmits<Emits>()
const emitImg = () => {
    emit('uploadImg', sucImg.value)
}
// 上传图片
const setBackground = async (e: any) => {
    if (e.currentTarget.files[0]) {
        const file = e.currentTarget.files[0]
        const lineImg = URL.createObjectURL(file)
        sucImg.value = lineImg
        emitImg()
        const res = await putImage(file, headerObj.value)
        sucImg.value = res.url
        emitImg()
    }
}
</script>
<style scoped lang="scss">
.el-icon.uploader-icon {
    font-size: 28px;
    color: #8c939d;
    width: 48px;
    height: 48px;
    text-align: center;
}
.uploader {
    border: 1px dashed var(--el-border-color);
    border-radius: 6px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    width: 48px;
    height: 48px;
    transition: var(--el-transition-duration-fast);
}

.uploader:hover {
    border-color: var(--el-color-primary);
}
</style>
