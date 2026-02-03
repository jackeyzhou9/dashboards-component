<script setup lang="ts">
import { onMounted, ref, inject, watch } from 'vue'
import { CanvasOptionsType, backgroundType } from '@/types'
import { ElCollapse, ElCollapseItem, ElMessage, ElSegmented } from 'element-plus'
import { putImage } from '@/lib/oss'
import { generateRandomUID } from '@/lib/common'
import useTranslate from '@/hook/useTranslate'
import { bcLayoutDefault } from "@/defaultDefine"
const { $t } = useTranslate()
interface Props {
    config?: string
}
const prop = defineProps<Props>()
interface Emits {
    (e: 'configChange', value: CanvasOptionsType): void
}
const emit = defineEmits<Emits>()
const headerObj = inject<any>('headerObj')
const configObj = ref<CanvasOptionsType>(JSON.parse(prop.config || '{}'))
const rootElement = ref<any>()
const activeName = ref(['panel'])
watch(
    () => prop.config,
    () => {
        configObj.value = JSON.parse(prop.config || '{}')
    }
)
const layoutList: {
    label: string
    value: string
}[] = [
    { value: 'contain', label: $t('adaptive') },
    { value: 'fill', label: $t('stretch') },
    { value: 'cover', label: $t('tailor') },
    { value: 'none', label: $t('none') }
]
const showUrl = ref('')
const setBackground = async (e: any) => {
    if (e.currentTarget.files[0]) {
        const file = e.currentTarget.files[0]
        const name = file.name
        const id: string = generateRandomUID()
        // 用临时url 加快显示效果
        let background: backgroundType = {
            id,
            name,
            path: name,
            url: URL.createObjectURL(file),
            isLoading: true,
            layout: bcLayoutDefault
        }
        showUrl.value = URL.createObjectURL(file)
        if (configObj.value) configObj.value.background = background
        emitConfigChange()
        try {
            const res = await putImage(file, headerObj.value)
            const url = res.url
            const path = res.name
            background = {
                id,
                name,
                path,
                url,
                layout: configObj.value.background?.layout || bcLayoutDefault
            }
            if (configObj.value) configObj.value.background = background
            emitConfigChange()
        } catch (_) {
            delete configObj.value.background
            emitConfigChange()
            ElMessage.error($t('uploadFailed'))
        }
    }
}
const emitConfigChange = () => {
    const EventConfigObj: CanvasOptionsType = { ...configObj.value }
    emit('configChange', EventConfigObj)
}
// const removeBackground = () => {
//     delete configObj.value.background
//     emitConfigChange()
// }
onMounted(async () => {
    configObj.value = JSON.parse(prop.config || '{}')
    showUrl.value = configObj.value.background?.url || ''
})
</script>
<template>
    <div class="canvas-options" ref="rootElement">
        <el-collapse v-model="activeName">
            <el-collapse-item :title="$t('background')" name="panel">
                <div class="background item">
                    <div class="box-enter">
                        <div class="upload-image background">
                            <div class="image-box" v-if="configObj?.background">
                                <img :src="showUrl" ref="backgroundImage" />
                                <div
                                    class="w100% h100% absolute l-0 t-0 flex justify-center items-center bg-#fff op-50"
                                    v-if="configObj?.background?.isLoading"
                                >
                                    <img
                                        src="@/wc-vue-chart-config/src/components/icons/loading.gif"
                                        class="w20px h20px"
                                    />
                                </div>
                                <!-- <i class="delete" @click="removeBackground">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="currentColor"
                                        class="bi bi-x"
                                        viewBox="0 0 16 16"
                                    >
                                        <path
                                            d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"
                                        />
                                    </svg>
                                </i> -->
                            </div>
                            <button
                                type="button"
                                class="wc-button btn"
                                style="margin-top: 10px"
                                v-else
                            >
                                <div>{{ $t('addBackground') }}</div>
                            </button>
                            <input
                                class="form-control"
                                type="file"
                                accept="image/jpeg, image/png, image/svg,image/svg+xml,image/gif"
                                @change="e => setBackground(e)"
                                ref="backgroundControl"
                            />
                        </div>
                        <div v-if="configObj.background">
                            <div class="common-head">
                                <div class="name">{{ $t('imageAdaptationMode') }}</div>
                            </div>
                            <el-segmented
                                v-model="configObj.background.layout"
                                :options="layoutList"
                                @change="emitConfigChange"
                            />
                        </div>
                    </div>
                </div>
            </el-collapse-item>
        </el-collapse>
    </div>
</template>
<style scoped>
/* .delete {
    width: 25px;
    height: 25px;
}
.delete > svg {
    width: 100%;
    height: 100%;
} */

.upload-image {
    position: relative;
    display: inline-block;
    cursor: pointer;
    width: 60%;
}
.upload-image input[type='file'] {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    opacity: 0.001;
    cursor: pointer;
}
.upload-image:hover {
    opacity: 0.5;
}
.image-box {
    position: relative;
    border: 1px solid #f1f1f1;
    border-radius: 3px;
    width: 120px;
    margin-bottom: 10px;
}
.image-box .delete {
    position: absolute;
    width: 22px;
    height: 20px;
    top: 50%;
    right: -20px;
    cursor: pointer;
    right: -31px;
    transform: translate(0, -50%);
}
.image-box .delete:hover {
    color: red;
}
.background .image-box {
    margin-top: 10px;
    padding: 1px;
    background-color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
}
.background .image-box img {
    max-height: 150px;
    max-width: 100%;
}
</style>
