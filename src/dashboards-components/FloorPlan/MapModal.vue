<template>
    <div>
        <a-modal
            v-model:open="state.visible"
            :title="title"
            @ok="onOk"
            @cancel="reset"
            wrapClassName="floor-plan-map-modal"
        >
            <a-form labelAlign="right" autocomplete="off" :model="state">
                <a-form-item
                    v-if="state.mode === 'add' || state.mode === 'name'"
                    :label="`${t('mapTitle', true)}`"
                    name="name"
                    v-bind="validateInfos.name"
                >
                    <a-input
                        v-model:value="state.name"
                        :placeholder="`${t('mapTitle', true)}`"
                        allowClear
                    />
                </a-form-item>
                <a-form-item
                    v-if="state.mode === 'add' || state.mode === 'image'"
                    :label="`${t('uploadMap', true)}`"
                    name="fileList"
                    v-bind="validateInfos.fileList"
                    class="upload-wrapper"
                >
                    <a-upload
                        v-model:fileList="state.fileList"
                        list-type="picture-card"
                        name="file"
                        :multiple="false"
                        :maxCount="1"
                        :before-upload="beforeUpload"
                        @preview="onPreviewImage"
                        ref="uploadRef"
                    >
                        <LoadingOutlined v-if="imageState.loading" />
                        <div v-else-if="state.fileList.length < 1">
                            <PlusOutlined />
                            <div style="margin-top: 8px">Upload</div>
                        </div>
                    </a-upload>
                </a-form-item>
            </a-form>
        </a-modal>

        <a-modal
            :open="imageState.visible"
            :title="t('previewImage', true)"
            :footer="null"
            @cancel="previewCancel"
            wrapClassName="preview-img-modal"
            width="800px"
        >
            <div style="padding: 10px">
                <img alt="" style="width: 100%; display: block" :src="imageState.image" />
            </div>
        </a-modal>
    </div>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { reactive, computed } from 'vue'
import { LoadingOutlined, PlusOutlined } from '@ant-design/icons-vue'
import { useI18n } from '@/toolkit/translate'
import { Form } from 'ant-design-vue'
import { useRoute } from 'vue-router'
import { indoorApi } from '@/dashboards-components/FloorPlan/utils'
import { putOSSImage } from '@/service/initApi'
const route = useRoute()

const props = defineProps({
    dashboardId: {
        type: [Number, String]
    }
})

const { t } = useI18n()
const useForm = Form.useForm

const uploadRef = ref()
const state = reactive({
    visible: false,
    mode: 'add' as 'add' | 'image' | 'name',
    id: '' as string | number,
    name: '',
    fileList: [] as any[],
    _resolve: null as any,
    _reject: null as any
})
const imageState = reactive({
    visible: false,
    image: '',
    loading: false,
    url: '',
    error: ''
})
const formRules = computed(() => ({
    ...((state.mode === 'add' || state.mode === 'name') && {
        name: [
            {
                required: true,
                message: `${t('pleaseEnterAMapTitle', true)}`,
                trigger: ['change', 'blur']
            }
        ]
    }),
    fileList: [{ required: true, validator: checkFileList, trigger: ['change', 'blur'] }]
}))
const { validate, validateInfos, clearValidate } = useForm(state, formRules)

const title = computed(() => {
    if (state.mode === 'add') {
        return `${t('addMap', true)}`
    } else if (state.mode === 'image') {
        return `${t('changeMap', true)}`
    } else if (state.mode === 'name') {
        return `${t('changeTitle', true)}`
    } else {
        return `${t('changeMap', true)}`
    }
})

// 检查上传文件
function checkFileList(_rule, value) {
    const file = value?.[0]
    if (!file) {
        return Promise.reject(`${t('pleaseUploadMap', true)}`)
    }
    if (file.url) {
        return Promise.resolve()
    }
    const error = checkImage(value?.[0])
    if (error) {
        return Promise.reject(error)
    }
    return Promise.resolve()
}
// 转 base64
function getBase64(file: File) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.readAsDataURL(file)
        reader.onload = () => resolve(reader.result)
        reader.onerror = error => reject(error)
    })
}
// 预览图片
async function onPreviewImage(file: any) {
    if (!file.url && !file.preview) {
        file.preview = (await getBase64(file.originFileObj)) as string
    }
    imageState.image = file.url || file.preview
    imageState.visible = true
}
// 取消预览
function previewCancel() {
    imageState.visible = false
    imageState.image = ''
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
// 上传图片
const beforeUpload = async (file: any) => {
    if (!file) return
    const error = checkImage(file)
    if (error) return Promise.reject()
    imageState.loading = true
    try {
        const data = await putOSSImage(file)
        imageState.url = data.url
    } catch (error) {
        console.error(error)
    }
    imageState.loading = false
    return Promise.reject()
}
// 检查表单
async function checkForm() {
    try {
        await validate()
        return true
    } catch (_error) {
        return false
    }
}
// 重置数据
function reset() {
    state.id = ''
    state.mode = 'add'
    state.name = ''
    state.fileList = []
    state._resolve = null
    state._reject = null
    imageState.url = ''
    imageState.error = ''
    imageState.image = ''
    imageState.loading = false
    nextTick(() => {
        clearValidate()
    })
}
// 打开弹窗
function open(params: {
    id: string | number
    mode: 'add' | 'image' | 'name'
    name?: string
    image?: string
}) {
    state.visible = true
    reset()
    state.id = params.id || ''
    state.mode = params.mode || 'add'
    state.name = params.name || ''
    state.fileList = params.image ? [{ url: params.image, uid: `${Date.now()}` }] : []
    return new Promise((resolve, reject) => {
        state._resolve = resolve
        state._reject = reject
    })
}
// 确认
async function onOk() {
    const valid = await checkForm()
    if (!valid) return
    try {
        if (props.dashboardId) {
            if (state.mode === 'add') {
                // 添加地图
                const { data: res } = await indoorApi(route.query.source as string).createIndoorMap(
                    {
                        dashboardId: Number(props.dashboardId),
                        name: state.name,
                        image: imageState.url
                    }
                )
                state._resolve(res)
            } else {
                // 更新地图
                const { data: res } = await indoorApi(route.query.source as string).updateIndoorMap(
                    Number(state.id),
                    {
                        ...(state.mode === 'image' && { image: imageState.url }),
                        ...(state.mode === 'name' && { name: state.name })
                    }
                )
                state._resolve(res)
            }
        } else {
            state._resolve({
                image: imageState.url
            })
        }
        reset()
    } catch (error) {
        state._reject(error)
    }
    state.visible = false
}

defineExpose({ open })
</script>

<style lang="scss">
.floor-plan-map-modal {
    .ant-modal-header {
        .ant-modal-title {
            padding: 10px 30px;
        }
    }
    .ant-modal-body {
        padding: 10px 30px;
    }
    .upload-wrapper {
        height: 102px;
    }
    .ant-upload-wrapper {
        width: 102px;
        height: 102px;
        .ant-upload {
            width: 100%;
            height: 100%;
        }
    }
}
.preview-img-modal {
    .ant-modal-header {
        .ant-modal-title {
            padding: 10px 30px;
        }
    }
}
</style>
