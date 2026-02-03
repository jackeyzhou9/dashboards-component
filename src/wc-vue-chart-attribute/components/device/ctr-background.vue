<script setup lang="ts">
import { onMounted, ref, watch, computed, inject } from 'vue'
import { ElInputNumber } from 'element-plus'
import { ControllerOptionsType, ObjectType, max_height, max_width } from '@/types'
import { putImage } from '@/lib/oss'
import { generateRandomUID } from '@/lib/common'
import { ElRadioGroup, ElRadioButton } from 'element-plus'
interface Props {
    config?: string
}
const headerObj = inject<any>('headerObj')
const prop = defineProps<Props>()
const configObj = ref<ControllerOptionsType>(
    JSON.parse(prop.config || 'null') || {
        width: 0,
        height: 0,
        ObjectList: [],
        ObjectSourceList: [],
        ObjectActiveId: '',
        GroupInstructions: []
    }
)
const rootElement = ref()
interface Emits {
    (e: 'configChange', value: ControllerOptionsType): void
}
const emit = defineEmits<Emits>()
const emitConfigChange = () => {
    const EventConfigObj: ControllerOptionsType = { ...configObj.value }
    emit('configChange', EventConfigObj)
}
const removeBackground = () => {
    if (configObj.value?.background) {
        delete configObj.value?.background
        emitConfigChange()
    }
}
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
        emitConfigChange()
    }
}
const setConfigObj = () => {
    configObj.value =
        JSON.parse(prop.config || 'null') ||
        ({
            width: 0,
            height: 0,
            ObjectList: [],
            ObjectSourceList: [],
            ObjectActiveId: '',
            GroupInstructions: [],
            DeviceInstructions: []
        } as ControllerOptionsType)
}
watch(
    () => prop.config,
    () => {
        setConfigObj()
    }
)
onMounted(async () => {
    setConfigObj()
})
</script>
<template>
    <div class="controller-background" ref="rootElement">
        <div class="item">
            <b>Size</b>
            <div class="line">
                <div class="ctr">
                    <label>width</label
                    ><el-input-number
                        v-model="configObj.width"
                        :controls="false"
                        controls-position="right"
                        @change="emitConfigChange"
                    />
                </div>
                <div class="ctr">
                    <label>height</label
                    ><el-input-number
                        v-model="configObj.height"
                        :controls="false"
                        controls-position="right"
                        @change="emitConfigChange"
                    />
                </div>
            </div>
        </div>
        <div class="item">
            <b>背景</b>
            <div class="box-enter">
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
                <div class="tool" v-if="configObj.background">
                    <el-radio-group
                        v-model="configObj.background.layout"
                        size="large"
                        @change="emitConfigChange"
                    >
                        <el-radio-button label="center" value="center">居中</el-radio-button>
                        <el-radio-button label="full" value="full">铺满</el-radio-button>
                    </el-radio-group>
                </div>
            </div>
        </div>
    </div>
</template>
<style scoped>
.controller-background .item {
    margin: 20px 0px;
}
.controller-background .item > b {
    font-weight: normal;
    margin-left: 5px;
}
.controller-background .item .line {
    display: flex;
}
.controller-background .item .ctr {
    padding: 5px;
    display: flex;
    align-items: center;
    position: relative;
}
.controller-background .item .ctr .el-input {
    margin-left: 0px;
    text-align: right;
}
.controller-background .item .ctr .el-input .el-input__inner {
    text-align: right;
}
.controller-background .item .ctr > label {
    position: absolute;
    left: 13px;
    z-index: 1;
    color: #868b91;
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
    border-radiu: 3px;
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

.box-enter {
    padding: 10px 7px;
    display: flex;
    justify-content: space-between;
}
</style>
