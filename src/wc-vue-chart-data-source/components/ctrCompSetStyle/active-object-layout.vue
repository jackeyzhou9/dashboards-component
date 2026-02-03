<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'

// import { ControllerOptionsType, max_width, max_height } from '@/types'
import iconWidth from '../../icon/icon-width.vue'
import iconHeight from '../../icon/icon-height.vue'
import iconLeft from '../../icon/icon-left.vue'
import { ElInputNumber } from 'element-plus'

import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()
interface Props {
    config?: any
}
const prop = defineProps<Props>()

interface Emits {
    (e: 'configChange', value: any): void
}

const emit = defineEmits<Emits>()
const configObj = ref<any>(prop.config)
const rootElement = ref()
const emitConfigChange = () => {
    const newConfigObj: any = { ...configObj.value }
    currentInputId.value = ''
    emit('configChange', newConfigObj)
}

const getCurrentActiveObject = (id?: string | undefined) => {
    const ObjectActiveId = id || configObj.value?.ObjectActiveId
    if (ObjectActiveId) {
        return configObj.value?.ObjectList?.find((item: { id: any }) => item.id === ObjectActiveId)
    }
}
const parseNumber = (num: number): number => {
    return Number(num.toFixed(2))
}

const transformLeft = (left: number, width: number) => {
    return parseNumber(left - width / 2)
}
const transformTop = (top: number, height: number) => {
    return parseNumber(top - height / 2)
}
const formData = ref<any>({
    width: parseNumber(getCurrentActiveObject().width * getCurrentActiveObject().scaleX),
    height: parseNumber(getCurrentActiveObject().height * getCurrentActiveObject().scaleY),
    left: transformLeft(
        getCurrentActiveObject().left,
        parseNumber(getCurrentActiveObject().width * getCurrentActiveObject().scaleX)
    ),
    top: transformTop(
        getCurrentActiveObject().top,
        getCurrentActiveObject().height * getCurrentActiveObject().scaleY
    ),
    angle: parseNumber(getCurrentActiveObject().angle),
    hueRotate: parseNumber(getCurrentActiveObject().hueRotate || 0)
})
const upCurrentObject = () => {
    if (configObj.value?.ObjectActiveId && configObj.value?.ObjectActiveId) {
        const index = configObj.value.ObjectList.findIndex(
            (obj: { id: any }) => obj.id === configObj.value.ObjectActiveId
        )
        if (index >= configObj.value.ObjectList.length - 1) return
        const item = configObj.value.ObjectList.splice(index, 1)[0]
        configObj.value.ObjectList.splice(configObj.value.ObjectList.length, 0, item)
        emitConfigChange()
    }
}
const downCurrentObject = () => {
    if (configObj.value?.ObjectActiveId && configObj.value?.ObjectActiveId) {
        const index = configObj.value.ObjectList.findIndex(
            (obj: { id: any }) => obj.id === configObj.value.ObjectActiveId
        )
        if (index <= 0) return
        const item = configObj.value.ObjectList.splice(index, 1)[0]
        configObj.value.ObjectList.splice(0, 0, item)
        emitConfigChange()
    }
}
watch(
    () => prop.config,
    () => {
        setConfigObj()
    }
)
// 宽高比
const setBaseForm = () => {
    formData.value = {
        width: parseNumber(getCurrentActiveObject().width * getCurrentActiveObject().scaleX),
        height: parseNumber(getCurrentActiveObject().height * getCurrentActiveObject().scaleY),
        left: transformLeft(
            getCurrentActiveObject().left,
            parseNumber(getCurrentActiveObject().width * getCurrentActiveObject().scaleX)
        ),
        top: transformTop(
            getCurrentActiveObject().top,
            getCurrentActiveObject().height * getCurrentActiveObject().scaleY
        ),
        angle: parseNumber(getCurrentActiveObject().angle),
        hueRotate: parseNumber(getCurrentActiveObject().hueRotate || 0)
    }
}
watch(
    () => getCurrentActiveObject(),
    () => {
        setBaseForm()
    }
)
const setConfigObj = () => {
    configObj.value = prop.config
}
const currentInputId = ref('')
const currentAspectatio = ref()
const signId = () => {
    currentInputId.value = configObj.value?.ObjectActiveId
    currentAspectatio.value = (formData.value.width / formData.value.height)
        .toString()
        .replace(/(\.\d\d)\d*/, '$1')
}
const editSizeChange = (key = 'width') => {
    switch (key) {
        case 'width':
            formData.value.height = (formData.value.width / +currentAspectatio.value)
                .toString()
                .replace(/(\.\d\d)\d*/, '$1')
            break
        case 'height':
            formData.value.width = (formData.value.height * +currentAspectatio.value)
                .toString()
                .replace(/(\.\d\d)\d*/, '$1')
            break
    }

    getCurrentActiveObject(currentInputId.value).scaleX =
        formData.value.width / getCurrentActiveObject(currentInputId.value).width
    getCurrentActiveObject(currentInputId.value).scaleY =
        formData.value.height / getCurrentActiveObject(currentInputId.value).height
    emitConfigChange()
}
const onLeftChange = (e: number | undefined) => {
    const left = e || 0
    getCurrentActiveObject(currentInputId.value).left =
        left +
        (getCurrentActiveObject(currentInputId.value).width / 2) *
            getCurrentActiveObject(currentInputId.value).scaleX
    emitConfigChange()
}
const onTopChange = (e: number | undefined) => {
    const top = e || 0
    getCurrentActiveObject(currentInputId.value).top =
        top +
        (getCurrentActiveObject(currentInputId.value).height / 2) *
            getCurrentActiveObject(currentInputId.value).scaleY
    emitConfigChange()
}
const loadActiveObjectdUrl = (): string => {
    const url: string = getCurrentActiveObject()?.url || ''
    return url
}

onMounted(() => {
    setConfigObj()
    setBaseForm()
})
</script>
<template>
    <div class="controller-state" ref="rootElement">
        <div class="state-list" v-if="getCurrentActiveObject()">
            <div class="item box-middle pic">
                <div class="label">{{ $t('currentImage') }}:</div>
                <div class="enter">
                    <img :src="loadActiveObjectdUrl()" class="state-img" />
                </div>
            </div>
            <div class="line"></div>
            <div class="position-box">
                <div class="read-input">
                    <i><iconWidth /></i>
                    <el-input-number
                        :controls="false"
                        type="number"
                        v-model="formData.width"
                        :min="0"
                        @focus="signId"
                        @change="editSizeChange('width')"
                    />
                </div>
                <div class="read-input">
                    <i><iconHeight /></i>

                    <el-input-number
                        :controls="false"
                        type="number"
                        v-model="formData.height"
                        :min="0"
                        @focus="signId"
                        @change="editSizeChange('height')"
                    />
                </div>
                <div class="read-input">
                    <i><iconLeft /></i>

                    <el-input-number
                        :controls="false"
                        type="number"
                        v-model="formData.left"
                        :min="0"
                        @focus="signId"
                        @change="onLeftChange"
                    />
                </div>
                <div class="read-input">
                    <i style="transform: rotate(90deg)"><iconLeft /></i>

                    <el-input-number
                        :controls="false"
                        type="number"
                        v-model="formData.top"
                        :min="0"
                        @focus="signId"
                        @change="onTopChange"
                    />
                </div>
                <div class="zIndex-btn">
                    <button class="btn up" type="button" @click="upCurrentObject">
                        <svg
                            width="16px"
                            height="16px"
                            viewBox="0 0 13 13"
                            version="1.1"
                            xmlns="http://www.w3.org/2000/svg"
                            xmlns:xlink="http://www.w3.org/1999/xlink"
                            style="transform: rotate(180deg)"
                        >
                            <g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
                                <g
                                    transform="translate(-741.000000, -751.000000) "
                                    fill="#868B91"
                                    fill-rule="nonzero"
                                >
                                    <g transform="translate(741.000000, 751.000000)">
                                        <g
                                            transform="translate(6.500000, 6.500000) scale(-1, -1) translate(-6.500000, -6.500000) "
                                        >
                                            <path
                                                d="M12.1395399,3.87065972 C11.8207465,3.1188151 11.3665365,2.44314236 10.7853733,1.86338976 C10.2056207,1.28363715 9.52994792,0.828016493 8.7781033,0.50922309 C7.99945747,0.180555556 7.17285156,0.0126953125 6.31944444,0.0126953125 C5.46603733,0.0126953125 4.63943142,0.180555556 3.86078559,0.50922309 C3.10894097,0.828016493 2.43326823,1.28222656 1.85351563,1.86338976 C1.27376302,2.44314236 0.818142361,3.1188151 0.499348958,3.87065972 C0.169270833,4.64930556 0.00282118056,5.47732205 0.00282118056,6.32931858 C0.00282118056,7.1813151 0.169270833,8.0093316 0.499348958,8.78797743 C0.818142361,9.53982205 1.27235243,10.2154948 1.85351563,10.7952474 C2.43326823,11.375 3.10894097,11.8306207 3.86078559,12.1494141 C4.63943142,12.4794922 5.46744792,12.6459418 6.31944444,12.6459418 C7.17144097,12.6459418 7.99945747,12.4794922 8.7781033,12.1494141 C9.52994792,11.8306207 10.2056207,11.3764106 10.7853733,10.7952474 C11.3651259,10.2154948 11.8207465,9.53982205 12.1395399,8.78797743 C12.4696181,8.0093316 12.6360677,7.1813151 12.6360677,6.32931858 C12.6360677,5.47732205 12.4696181,4.64930556 12.1395399,3.87065972 L12.1395399,3.87065972 Z M6.31944444,11.5047743 C3.46582031,11.5047743 1.14398872,9.18294271 1.14398872,6.32931858 C1.14398872,3.47569444 3.46582031,1.15386285 6.31944444,1.15386285 C9.17306858,1.15386285 11.4949002,3.47569444 11.4949002,6.32931858 C11.4949002,9.18294271 9.17447917,11.5047743 6.31944444,11.5047743 Z"
                                            ></path>
                                            <path
                                                d="M6.77083333,3.37695313 C6.71299913,3.31065538 6.64388021,3.26128472 6.56770833,3.22743056 C6.56629774,3.22743056 6.56488715,3.22601997 6.56347656,3.22601997 L6.54231771,3.21755642 C6.53949653,3.21614583 6.53667535,3.21473524 6.53385417,3.21473524 C6.52821181,3.21191406 6.52256944,3.21050347 6.51692708,3.20909288 C6.51269531,3.20768229 6.50846354,3.2062717 6.50564236,3.20486111 C6.50141059,3.20345052 6.49576823,3.20203993 6.49153646,3.20062934 C6.48730469,3.19921875 6.48166233,3.19780816 6.47743056,3.19639757 C6.47319878,3.19498698 6.46896701,3.19357639 6.46473524,3.19357639 C6.45909288,3.1921658 6.45345052,3.19075521 6.44921875,3.18934462 C6.44498698,3.18793403 6.44075521,3.18793403 6.43793403,3.18652344 C6.43229167,3.18511285 6.42664931,3.18370226 6.42100694,3.18370226 C6.41677517,3.18370226 6.41395399,3.18229167 6.40972222,3.18229167 C6.40407986,3.18088108 6.3984375,3.18088108 6.39279514,3.17947049 C6.38856337,3.17947049 6.3843316,3.1780599 6.38151042,3.1780599 C6.37586806,3.1780599 6.37022569,3.17664931 6.36458333,3.17664931 C6.36035156,3.17664931 6.35611979,3.17664931 6.35188802,3.17523872 L6.29264323,3.17523872 C6.28841146,3.17523872 6.28417969,3.17523872 6.27994792,3.17664931 C6.27430556,3.17664931 6.26866319,3.1780599 6.26302083,3.1780599 C6.25878906,3.1780599 6.25455729,3.17947049 6.25173611,3.17947049 C6.24609375,3.17947049 6.24045139,3.18088108 6.23480903,3.18229167 C6.23057726,3.18229167 6.22775608,3.18370226 6.22352431,3.18370226 C6.21788194,3.18511285 6.21223958,3.18511285 6.20659722,3.18652344 C6.20236545,3.18793403 6.19813368,3.18793403 6.1953125,3.18934462 C6.18967014,3.19075521 6.18402778,3.1921658 6.17979601,3.19357639 C6.17556424,3.19498698 6.17133247,3.19498698 6.16710069,3.19639757 C6.16286892,3.19780816 6.15722656,3.19921875 6.15299479,3.20062934 C6.14876302,3.20203993 6.14312066,3.20345052 6.13888889,3.20486111 C6.13465712,3.2062717 6.13042535,3.20768229 6.12760417,3.20909288 C6.12196181,3.21050347 6.11631944,3.21332465 6.11067708,3.21473524 C6.1078559,3.21614583 6.10503472,3.21755642 6.10221354,3.21755642 L6.08105469,3.22601997 C6.0796441,3.22601997 6.07823351,3.22743056 6.07682292,3.22743056 C6.00206163,3.26128472 5.93153212,3.31065538 5.87369792,3.37695313 L4.1344401,5.34331597 C3.90874566,5.59157986 3.93272569,5.97526042 4.18098958,6.19390191 C4.42925347,6.41395399 4.81152344,6.38997396 5.03157552,6.14171007 L5.72558594,5.35601128 L5.72558594,8.3422309 C5.72558594,8.36056858 5.72699653,8.38031684 5.72840712,8.39865451 C5.72699653,8.41840278 5.72558594,8.43956163 5.72558594,8.46072049 L5.72558594,8.88812934 C5.72558594,9.21538628 5.99359809,9.48339844 6.32085503,9.48339844 C6.64811198,9.48339844 6.91612413,9.21538628 6.91612413,8.88812934 L6.91612413,8.46072049 C6.91612413,8.43815104 6.91471354,8.41699219 6.91189236,8.39442274 C6.91330295,8.37749566 6.91471354,8.36056858 6.91471354,8.3422309 L6.91471354,5.35742188 L7.60872396,6.14171007 C7.82877604,6.38997396 8.21104601,6.41395399 8.4593099,6.19390191 C8.70757378,5.97384983 8.73155382,5.59157986 8.51150174,5.34331597 L6.77083333,3.37695313 Z"
                                            ></path>
                                        </g>
                                    </g>
                                </g>
                            </g>
                        </svg>
                        {{ $t('up') }}
                    </button>
                    <button class="btn" @click="downCurrentObject">
                        <svg
                            width="16px"
                            height="16px"
                            viewBox="0 0 13 13"
                            version="1.1"
                            xmlns="http://www.w3.org/2000/svg"
                            xmlns:xlink="http://www.w3.org/1999/xlink"
                        >
                            <g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
                                <g
                                    transform="translate(-741.000000, -751.000000)"
                                    fill="#868B91"
                                    fill-rule="nonzero"
                                >
                                    <g transform="translate(741.000000, 751.000000)">
                                        <g
                                            transform="translate(6.500000, 6.500000) scale(-1, -1) translate(-6.500000, -6.500000) "
                                        >
                                            <path
                                                d="M12.1395399,3.87065972 C11.8207465,3.1188151 11.3665365,2.44314236 10.7853733,1.86338976 C10.2056207,1.28363715 9.52994792,0.828016493 8.7781033,0.50922309 C7.99945747,0.180555556 7.17285156,0.0126953125 6.31944444,0.0126953125 C5.46603733,0.0126953125 4.63943142,0.180555556 3.86078559,0.50922309 C3.10894097,0.828016493 2.43326823,1.28222656 1.85351563,1.86338976 C1.27376302,2.44314236 0.818142361,3.1188151 0.499348958,3.87065972 C0.169270833,4.64930556 0.00282118056,5.47732205 0.00282118056,6.32931858 C0.00282118056,7.1813151 0.169270833,8.0093316 0.499348958,8.78797743 C0.818142361,9.53982205 1.27235243,10.2154948 1.85351563,10.7952474 C2.43326823,11.375 3.10894097,11.8306207 3.86078559,12.1494141 C4.63943142,12.4794922 5.46744792,12.6459418 6.31944444,12.6459418 C7.17144097,12.6459418 7.99945747,12.4794922 8.7781033,12.1494141 C9.52994792,11.8306207 10.2056207,11.3764106 10.7853733,10.7952474 C11.3651259,10.2154948 11.8207465,9.53982205 12.1395399,8.78797743 C12.4696181,8.0093316 12.6360677,7.1813151 12.6360677,6.32931858 C12.6360677,5.47732205 12.4696181,4.64930556 12.1395399,3.87065972 L12.1395399,3.87065972 Z M6.31944444,11.5047743 C3.46582031,11.5047743 1.14398872,9.18294271 1.14398872,6.32931858 C1.14398872,3.47569444 3.46582031,1.15386285 6.31944444,1.15386285 C9.17306858,1.15386285 11.4949002,3.47569444 11.4949002,6.32931858 C11.4949002,9.18294271 9.17447917,11.5047743 6.31944444,11.5047743 Z"
                                            ></path>
                                            <path
                                                d="M6.77083333,3.37695313 C6.71299913,3.31065538 6.64388021,3.26128472 6.56770833,3.22743056 C6.56629774,3.22743056 6.56488715,3.22601997 6.56347656,3.22601997 L6.54231771,3.21755642 C6.53949653,3.21614583 6.53667535,3.21473524 6.53385417,3.21473524 C6.52821181,3.21191406 6.52256944,3.21050347 6.51692708,3.20909288 C6.51269531,3.20768229 6.50846354,3.2062717 6.50564236,3.20486111 C6.50141059,3.20345052 6.49576823,3.20203993 6.49153646,3.20062934 C6.48730469,3.19921875 6.48166233,3.19780816 6.47743056,3.19639757 C6.47319878,3.19498698 6.46896701,3.19357639 6.46473524,3.19357639 C6.45909288,3.1921658 6.45345052,3.19075521 6.44921875,3.18934462 C6.44498698,3.18793403 6.44075521,3.18793403 6.43793403,3.18652344 C6.43229167,3.18511285 6.42664931,3.18370226 6.42100694,3.18370226 C6.41677517,3.18370226 6.41395399,3.18229167 6.40972222,3.18229167 C6.40407986,3.18088108 6.3984375,3.18088108 6.39279514,3.17947049 C6.38856337,3.17947049 6.3843316,3.1780599 6.38151042,3.1780599 C6.37586806,3.1780599 6.37022569,3.17664931 6.36458333,3.17664931 C6.36035156,3.17664931 6.35611979,3.17664931 6.35188802,3.17523872 L6.29264323,3.17523872 C6.28841146,3.17523872 6.28417969,3.17523872 6.27994792,3.17664931 C6.27430556,3.17664931 6.26866319,3.1780599 6.26302083,3.1780599 C6.25878906,3.1780599 6.25455729,3.17947049 6.25173611,3.17947049 C6.24609375,3.17947049 6.24045139,3.18088108 6.23480903,3.18229167 C6.23057726,3.18229167 6.22775608,3.18370226 6.22352431,3.18370226 C6.21788194,3.18511285 6.21223958,3.18511285 6.20659722,3.18652344 C6.20236545,3.18793403 6.19813368,3.18793403 6.1953125,3.18934462 C6.18967014,3.19075521 6.18402778,3.1921658 6.17979601,3.19357639 C6.17556424,3.19498698 6.17133247,3.19498698 6.16710069,3.19639757 C6.16286892,3.19780816 6.15722656,3.19921875 6.15299479,3.20062934 C6.14876302,3.20203993 6.14312066,3.20345052 6.13888889,3.20486111 C6.13465712,3.2062717 6.13042535,3.20768229 6.12760417,3.20909288 C6.12196181,3.21050347 6.11631944,3.21332465 6.11067708,3.21473524 C6.1078559,3.21614583 6.10503472,3.21755642 6.10221354,3.21755642 L6.08105469,3.22601997 C6.0796441,3.22601997 6.07823351,3.22743056 6.07682292,3.22743056 C6.00206163,3.26128472 5.93153212,3.31065538 5.87369792,3.37695313 L4.1344401,5.34331597 C3.90874566,5.59157986 3.93272569,5.97526042 4.18098958,6.19390191 C4.42925347,6.41395399 4.81152344,6.38997396 5.03157552,6.14171007 L5.72558594,5.35601128 L5.72558594,8.3422309 C5.72558594,8.36056858 5.72699653,8.38031684 5.72840712,8.39865451 C5.72699653,8.41840278 5.72558594,8.43956163 5.72558594,8.46072049 L5.72558594,8.88812934 C5.72558594,9.21538628 5.99359809,9.48339844 6.32085503,9.48339844 C6.64811198,9.48339844 6.91612413,9.21538628 6.91612413,8.88812934 L6.91612413,8.46072049 C6.91612413,8.43815104 6.91471354,8.41699219 6.91189236,8.39442274 C6.91330295,8.37749566 6.91471354,8.36056858 6.91471354,8.3422309 L6.91471354,5.35742188 L7.60872396,6.14171007 C7.82877604,6.38997396 8.21104601,6.41395399 8.4593099,6.19390191 C8.70757378,5.97384983 8.73155382,5.59157986 8.51150174,5.34331597 L6.77083333,3.37695313 Z"
                                            ></path>
                                        </g>
                                    </g>
                                </g>
                            </g>
                        </svg>
                        {{ $t('down') }}
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<style lang="css">
.state-list .label {
    width: 43px;
    white-space: nowrap;
}
.state-list .item {
    padding: 10px 11px;
    box-sizing: border-box;
    display: inline-flex;
}
.state-list .item.pic {
    width: 100%;
}
.state-list .item.pic .label {
    margin-right: 20px;
    width: auto;
}
.state-list .enter {
    flex: 1;
    padding: 0px 10px;
    display: flex;
    align-items: center;
}
.line {
    width: 100%;
    height: 1px;
    background: #dbdbdb;
    margin-bottom: 15px;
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
    background: #fafafa;
    border-radius: 6px;
}
.read-input {
    border: 1px solid #e2e4f0;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 30px;
    padding: 0px 0px 0px 10px;
    flex: 1;
    width: 100%;
    max-width: 200px;
}
.read-input .el-input-number {
    width: 100%;
}
.read-input .el-input .el-input__inner {
    text-align: right;
    padding-right: 15px;
}
.read-input .el-input__wrapper {
    box-shadow: none;
    background: none;
    padding-left: 5px;
    padding-right: 5px;
}
.controller-state .btn {
    width: 84px;
    height: 32px;
    border: 1px solid #e2e4f0;
    background: #fff;
    border-radius: 6px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
}
.controller-state .btn svg {
    margin-right: 5px;
}
.controller-state .btn + .btn {
    margin-left: 5px;
}
.controller-state .btn.primary {
    color: #fff;
    background: #4166ff;
    border: 1px solid #4166ff;
}
.controller-state .btn:hover {
    opacity: 0.6;
}
.font {
    margin-left: 50px;
}
.state-list .item.pic .font {
    width: 180px;
}
.state-list .item.pic .font .label {
    width: auto;
    white-space: nowrap;
    margin-right: 10px;
}
.switch {
    margin-right: 10px;
}
.select-serie {
    width: 300px;
}
.select-fun {
    margin-left: 10px;
}
.position-box {
    display: flex;
    align-items: center;
}
.position-box > div {
    margin-right: 10px;
}
.zIndex-btn {
    display: flex;
}
</style>
