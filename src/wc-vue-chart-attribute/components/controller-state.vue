<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { ControllerOptionsType, max_width, max_height } from '../../types'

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
        nterpolation: 'smooth',
        lineWidth: 1,
        lineColor: '',
        fillOpacity: 1,
        fillColor: ''
    }
)
const rootElement = ref()
const emitConfigChange = () => {
    const newConfigObj: ControllerOptionsType = { ...configObj.value }
    emit('configChange', newConfigObj)
}
const getCurrentActiveObject = () => {
    if (configObj.value?.ObjectActiveId) {
        return configObj.value?.ObjectList?.find(
            item => item.id === configObj.value?.ObjectActiveId
        )
    }
}
/** 删除当前的Object */
const removeCurrentObject = () => {
    if (configObj.value?.ObjectActiveId && configObj.value?.ObjectList) {
        const index = configObj.value.ObjectList.findIndex(
            img => img.id === configObj.value.ObjectActiveId
        )
        configObj.value.ObjectList.splice(index, 1)
        configObj.value.GroupInstructions = configObj.value.GroupInstructions.filter(
            item => item.objectId !== configObj.value?.ObjectActiveId
        )
        emitConfigChange()
        configObj.value.ObjectActiveId = ''
    }
}
watch(
    () => prop.config,
    () => {
        setConfigObj()
    }
)
const setConfigObj = () => {
    configObj.value = JSON.parse(prop.config || 'null')
}
onMounted(() => {
    setConfigObj()
})
</script>
<template>
    <div class="controller-state" ref="rootElement">
        <div class="state-list" v-if="getCurrentActiveObject()">
            <div class="item box-middle pic">
                <div class="label">当前对像:</div>
                <div class="enter">
                    <input
                        v-if="getCurrentActiveObject()?.name === 'text'"
                        type="text"
                        :value="getCurrentActiveObject()!.text"
                        @change="
                            (e: any) => {
                                getCurrentActiveObject()!.text = e.currentTarget?.value
                                emitConfigChange()
                            }
                        "
                    />
                    <img v-else :src="getCurrentActiveObject()?.url" class="state-img" />
                </div>
                <div class="delete">
                    <button class="wc-button btn" @click="() => removeCurrentObject()">删除</button>
                </div>
            </div>
            <div class="line"></div>
            <div class="item box-middle">
                <div class="label">Width:</div>
                <div class="enter box-middle">
                    <input
                        type="range"
                        class="text-input"
                        :value="getCurrentActiveObject()!.text"
                        :min="10"
                        :max="max_width"
                    />
                    <span class="num">
                        {{ Math.round(getCurrentActiveObject()!.width) }}
                    </span>
                </div>
            </div>
            <div class="item box-middle">
                <div class="label">height:</div>
                <div class="enter box-middle">
                    <input
                        type="range"
                        class="text-input"
                        :value="getCurrentActiveObject()!.height"
                        :min="10"
                        :max="max_height"
                    />
                    <span class="num">
                        {{ Math.round(getCurrentActiveObject()!.height) }}
                    </span>
                </div>
            </div>
            <div class="item box-middle">
                <div class="label">left:</div>
                <div class="enter">
                    <input
                        type="range"
                        class="text-input"
                        :value="getCurrentActiveObject()!.left"
                        :min="0"
                        :max="max_height"
                    />
                    <span class="num">{{ Math.round(getCurrentActiveObject()!.left) }}</span>
                </div>
            </div>
            <div class="item box-middle">
                <div class="label">top:</div>
                <div class="enter box-middle">
                    <input
                        type="range"
                        class="text-input"
                        :value="getCurrentActiveObject()!.top"
                        :min="0"
                        :max="max_height"
                    />
                    <span class="num">{{ Math.round(getCurrentActiveObject()!.top) }}</span>
                </div>
            </div>
            <div class="item box-middle">
                <div class="label">scaleX:</div>
                <div class="enter box-middle">
                    <input
                        type="range"
                        class="text-input"
                        :value="getCurrentActiveObject()!.scaleX"
                        :min="0"
                        :max="10"
                    />
                    <span class="num">
                        {{ getCurrentActiveObject()!.scaleX.toFixed(2) }}
                    </span>
                </div>
            </div>
            <div class="item box-middle">
                <div class="label">scaleY:</div>
                <div class="enter box-middle">
                    <input
                        type="range"
                        class="text-input"
                        :value="getCurrentActiveObject()!.scaleY"
                        :min="0"
                        :max="10"
                    />
                    <span class="num">
                        {{ getCurrentActiveObject()!.scaleY.toFixed(2) }}
                    </span>
                </div>
            </div>
            <div class="item box-middle">
                <div class="label">angle:</div>
                <div class="enter box-middle">
                    <input
                        type="range"
                        class="text-input"
                        :value="getCurrentActiveObject()!.angle"
                        :min="0"
                        :max="360"
                    />
                    <span class="num">{{ getCurrentActiveObject()!.angle.toFixed(2) }}</span>
                </div>
            </div>
        </div>
    </div>
</template>
<style scoped>
.state-list .label {
    width: 65px;
}
.state-list .item {
    margin: 5px 0px;
    display: inline-flex;
    width: 228px;
}
.state-list .item.pic {
    width: 100%;
}
.state-list .enter {
    flex: 1;
    padding: 0px 10px;
    display: flex;
}
.line {
    width: 100%;
    height: 1px;
    background: #dbdbdb;
}
.num {
    font-size: 12px;
    margin-left: 5px;
    color: #333;
    width: 25px;
}
.state-list .item.instruct {
    width: 100%;
}
.state-img {
    max-width: 50px;
    max-height: 50px;
}
</style>
