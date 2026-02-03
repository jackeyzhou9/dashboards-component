<template>
    <div>
        <!-- 上传图片 -->
        <div
            class="w-100% h-100% bg-[#FFFFFF] rounded-[6px] border-1px border-solid border-[#E2E4F0] flex justify-center items-center cursor-pointer [&:hover]-op-50 relative"
            :style="prop.boxStyle ?? ''"
            @click="openUploadBg"
        >
            <template v-if="showUrl">
                <img :src="showUrl" class="max-h-100% max-w-100%" ref="backgroundImage" />
                <i
                    class="iconfont icon-a-shibai1 absolute right--8px top--10px color-#BEBEBE text-12px"
                    @click.stop="deleteUploadBg"
                ></i>
                <div
                    v-if="!sucUrl"
                    class="w100% h100% absolute l-0 t-0 flex justify-center items-center bg-#fff op-50"
                >
                    <img
                        src="@/wc-vue-chart-config/src/components/icons/loading.gif"
                        class="w15px h15px"
                    />
                </div>
            </template>
            <slot v-else>
                <div class="text-center">
                    <i class="iconfont icon-shangchuantupian color-#4166FF" :class="iconClass"></i>
                    <slot name="decSlot"></slot>
                </div>
            </slot>
        </div>
        <input
            class="hidden"
            type="file"
            accept="image/jpeg, image/png, image/svg,image/svg+xml,image/gif"
            ref="backgroundControl"
            @change="upload"
        />
    </div>
</template>

<script setup lang="ts">
import { inject, ref, watch } from 'vue'
import { debounce } from 'lodash'
import { ComBackGrounType, setBackground } from '../imgTextOptions/uploadImg'
interface Props {
    url?: string
    boxStyle?: Record<string, any>
    uploadConfig?: any
    iconClass?: string
}
const sucUrl = defineModel<string>()
const prop = defineProps<Props>()
const showUrl = ref(prop.url ?? '')
watch(
    () => prop.url,
    () => {
        showUrl.value = prop.url
    }
)
const backgroundControl = ref()
const openUploadBg = () => {
    backgroundControl.value && backgroundControl.value.click()
}
const deleteUploadBg = () => {
    // 清空input的选择文件
    if (backgroundControl.value) {
        backgroundControl.value.value = ''
    }
    sucUrl.value = ''
    showUrl.value = ''
    emitConfigChange()
}
const headerObj = prop.uploadConfig ?? inject<any>('headerObj')
let uploadId = ''
const upload = e => {
    setBackground(e, headerObj, (background: ComBackGrounType, uploadUUid: string) => {
        if (background.isLoading) {
            uploadId = uploadUUid
            showUrl.value = background.url
            sucUrl.value = ''
        } else if (uploadId === uploadUUid) {
            sucUrl.value = background.url
            emitConfigChange()
        }
    })
}
interface Emits {
    (e: 'updateUrl', value: string): void
}
const emit = defineEmits<Emits>()
const emitConfigChange = debounce(() => {
    emit('updateUrl', sucUrl.value)
}, 300)
</script>
<style scoped lang="scss"></style>
