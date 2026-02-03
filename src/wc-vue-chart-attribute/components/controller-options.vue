<script setup lang="ts">
import { onMounted, ref, watch, inject } from 'vue'
// import { FormOptionsCss } from '../style'
import {
    ControllerOptionsType,
    ObjectType,
    ObjectSourceType,
    max_width,
    max_height,
    DataTransferType
} from '@/types'
import { putImage, deleteImage } from '@/lib/oss'
import { generateRandomUID } from '@/lib/common'
import { ElCollapse, ElCollapseItem } from 'element-plus'

interface Props {
    config?: string
}
const prop = defineProps<Props>()

interface Emits {
    (e: 'configChange', value: ControllerOptionsType): void
}
const emit = defineEmits<Emits>()
const configObj = ref<ControllerOptionsType>(
    JSON.parse(prop.config || 'null') || {
        width: 1000,
        height: 1000,
        ObjectList: [],
        ObjectSourceList: [],
        ObjectActiveId: '',
        GroupInstructions: []
    }
)
const rootElement = ref()
const inputWidth = ref<HTMLInputElement>()
const inputHeight = ref<HTMLInputElement>()
const fileControl = ref<HTMLInputElement>()
const backgroundControl = ref<HTMLInputElement>()
const backgroundImage = ref<HTMLImageElement>()

const activeName = ref(['panel'])

const headerObj = inject<any>('headerObj')

/*上传图片*/
const uploadImageFile = async () => {
    if (fileControl.value?.files?.length) {
        const file = fileControl.value?.files[0]
        const name = 'image'
        const res = await putImage(file, headerObj.value)

        const url = res.url
        const path = res.name
        if (configObj.value && !configObj.value.ObjectSourceList) {
            configObj.value.ObjectSourceList = []
        }
        const id: string = generateRandomUID()

        const img: ObjectSourceType = { name, path, url, id }
        configObj.value?.ObjectSourceList?.push(img)
        emitConfigChange()
    }
}
/** 删除 Image */
const removeImage = (img: ObjectSourceType) => {
    if (configObj.value?.ObjectSourceList) {
        configObj.value.ObjectSourceList = configObj.value.ObjectSourceList.filter(
            item => item.id != img.id
        )
    }
    if (configObj.value?.ObjectList) {
        configObj.value.ObjectList = configObj.value.ObjectList.filter(item => item.sid != img.id)
    }
    emitConfigChange()
}
/** 设置Background */
const setBackground = async (e: any) => {
    if (e.currentTarget.files[0]) {
        const file = e.currentTarget.files[0]
        const name = file.name
        const res = await putImage(file, headerObj.value)

        const url = res.url
        const path = res.name

        const id: string = generateRandomUID()
        const width = 100
        const height = 100
        const img: ObjectType = {
            id,
            name,
            path,
            url,
            left: 0,
            top: 0,
            width,
            height,
            zoomX: 1,
            zoomY: 1,
            opacity: 1,
            angle: 0,
            scaleX: 1,
            scaleY: 1
        }
        if (configObj.value) configObj.value.background = img
        // this.configObj = { ...this.configObj };
        // this.configChange?.emit(this.configObj)
        emitConfigChange()
    }
    // if (backgroundControl.value) backgroundControl.value = ''
}
//删除背景
const removeBackground = () => {
    if (configObj.value?.background) {
        // await deleteImage(configObj.value.background.path, headerObj.value)
        delete configObj.value?.background
        emitConfigChange()
    }
}
/** 开始拖拽 */
const handDragstart = (e: any, ObjectSource: ObjectSourceType) => {
    const data: DataTransferType = {
        offsetX: e.offsetX,
        offsetY: e.offsetY,
        width: e.currentTarget.clientWidth,
        height: e.currentTarget.clientHeight,
        naturalWidth: e.currentTarget.naturalWidth,
        naturalHeight: e.currentTarget.naturalHeight,
        ObjectSource
    }
    e.dataTransfer.setData('data', JSON.stringify(data))
}
const updateAttributeChange = (val: any, attr: string) => {
    configObj.value![attr] = val
    emitConfigChange()
}
const emitConfigChange = () => {
    const EventConfigObj: ControllerOptionsType = { ...configObj.value }
    emit('configChange', EventConfigObj)
}
watch(
    () => prop.config,
    () => {
        setConfigObj()
    }
)
const setConfigObj = () => {
    configObj.value =
        JSON.parse(prop.config || 'null') ||
        ({
            width: 0,
            height: 0,
            isDefaultRect: false,
            ObjectList: [],
            ObjectSourceList: [],
            ObjectActiveId: '',
            GroupInstructions: [],
            DeviceInstructions: []
        } as ControllerOptionsType)
}
onMounted(async () => {
    setConfigObj()
    inputWidth.value!.value = (configObj?.value.width || max_width).toString()
    inputHeight.value!.value = (configObj?.value.height || max_height).toString()
})
</script>
<template>
    <div class="controller-options" ref="rootElement">
        <el-collapse v-model="activeName">
            <el-collapse-item title="Controller Options" name="panel">
                <div class="item">
                    <div class="label">Width</div>
                    <div class="enter">
                        <div class="top min">10</div>
                        <input
                            type="range"
                            class="text-input"
                            ref="inputWidth"
                            :min="10"
                            :max="max_width"
                            @change="
                                (e: any) => updateAttributeChange(e.currentTarget?.value, 'width')
                            "
                        />
                        <div class="top max">1000</div>
                        <div class="current-value">{{ configObj?.width }}</div>
                    </div>
                    <div class="ext">px</div>
                </div>
                <div class="item">
                    <div class="label">Height</div>
                    <div class="enter">
                        <div class="top min">10</div>
                        <input
                            type="range"
                            class="text-input"
                            ref="inputHeight"
                            :min="0"
                            :max="max_height"
                            @change="
                                (e: any) => updateAttributeChange(e.currentTarget?.value, 'height')
                            "
                        />
                        <div class="top max">1000</div>
                        <div class="current-value">{{ configObj?.height }}</div>
                    </div>
                    <div class="ext">px</div>
                </div>
                <div class="item">
                    <div class="label">背景</div>
                    <div class="enter">
                        <div class="upload-image background">
                            <div class="image-box" v-if="configObj?.background">
                                <img :src="configObj.background.url" ref="backgroundImage" />
                                <i class="bi bi-x delete" @click="() => removeBackground()">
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
                                </i>
                            </div>

                            <button type="button" class="wc-button btn" v-else>
                                <div>添加背景</div>
                            </button>

                            <input
                                class="form-control"
                                type="file"
                                @change="e => setBackground(e)"
                                ref="backgroundControl"
                            />
                        </div>
                    </div>
                </div>
                <div class="item" style="margin-bottom: 10px">
                    <div class="label">图片：</div>
                    <div class="enter-img">
                        <div class="img-list">
                            <div class="img" v-for="img in configObj?.ObjectSourceList">
                                <img
                                    :src="img.url"
                                    draggable="true"
                                    @dragstart="evnt => handDragstart(evnt, img)"
                                />
                                <i class="bi bi-x delete" @click="() => removeImage(img)">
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
                                </i>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="item" style="margin-top: 0px">
                    <div class="label">&nbsp;</div>
                    <div class="enter-img">
                        <div class="upload-image">
                            <button type="button" class="wc-button btn">
                                <div>增加图标</div>
                            </button>
                            <input
                                class="form-control"
                                type="file"
                                @change="() => uploadImageFile()"
                                ref="fileControl"
                            />
                        </div>
                    </div>
                </div>
            </el-collapse-item>
        </el-collapse>
    </div>
</template>
<style scoped>
.controller-options .item {
    margin: 20px 10px;
    display: flex;
}
.controller-options .item > .label {
    width: 65px;
    display: flex;
    align-items: center;
}
.controller-options .item .enter {
    flex: 1;
    display: flex;
    align-items: center;
    position: relative;
}
.controller-options .item .enter .text-input {
    width: 100%;
    box-sizing: border-box;
}
.controller-options .item .enter .top {
    position: absolute;
    top: -12px;
    font-size: 12px;
    font-weight: bold;
    color: #838383;
}
.controller-options .item .enter .max {
    right: 0px;
}
.controller-options .item .ext {
    display: flex;
    align-items: center;
    padding: 0px 10px;
}
.form-control {
    border: 1px solid #dbdbdb;
}
.img-list {
    border: 1px solid #f1f1f1;
    padding: 15px;
    border-radius: 5px;
    background-color: #fff;
    width: 100%;
    min-height: 55px;
}
.img-list .img {
    width: 60px;
    height: 60px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: move;
    border: 1px solid transparent;
    position: relative;
    padding: 8px;
}
.img-list .img .delete {
    position: absolute;
    right: 5px;
    top: 5px;
    cursor: pointer;
    position: absolute;
    right: 0px;
    top: 0px;
    cursor: pointer;
    display: flex;
    width: 16px;
    height: 16px;
    opacity: 0;
}

.img-list .img:hover img {
    box-shadow: 0px 0px 10px -5px #000;
}
.img-list .img:hover .delete {
    opacity: 1;
    color: red;
}
.img-list .img img {
    max-width: 100%;
}
.upload-image {
    position: relative;
    display: inline-block;
    cursor: pointer;
}
.upload-image input[type='file'] {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    opacity: 0.001;
}
.upload-image:hover {
    opacity: 0.7;
}
.image-box {
    position: relative;
    border: 1px solid #dbdbdb;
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
.enter-img {
    flex: 1;
}
.background .image-box {
    padding: 1px;
    background-color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
}
.background .image-box img {
    max-height: 150px;
    max-width: 90%;
}
.current-value {
    color: #000;
    font-size: 14px;
    font-weight: bold;
    top: -10px;
    left: 50%;
    position: absolute;
    transform: translateX(-50%);
}
</style>
