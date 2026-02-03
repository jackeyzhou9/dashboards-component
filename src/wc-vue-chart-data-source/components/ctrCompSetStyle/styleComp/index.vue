<template>
    <div class="style-box">
        <p v-if="title">{{ $t(title) }}</p>
        <div v-for="item in configList" :key="item.key">
            <component
                v-show="!(item?.hidingMethod && item.hidingMethod(setObj))"
                :is="returnComponent(item.componentName)"
                v-bind="item?.config || {}"
                @changeStyleConfig="changeValue($event, item.key)"
                style="margin-right: 12px"
            />
            <dec
                v-if="item.dec && !(item?.hidingMethod && item.hidingMethod(setObj))"
                :tips="item.dec"
            />
        </div>
    </div>
</template>

<script setup lang="ts">
import commonColor from './comp/color.vue'
import numberSize from './comp/numberSize.vue'
import sel from './comp/sel.vue'
import uploadCom from './comp/uploadCom.vue'
import dec from './comp/dec.vue'
import segmented from './comp/segmented.vue'
import checkBox from './comp/checkBox.vue'
import textInput from './comp/textInput.vue'
import boldBtn from './comp/boldBtn.vue'
import { ref } from 'vue'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()
export type StyleType = {
    componentName:
        | 'numberSize'
        | 'sel'
        | 'commonColor'
        | 'uploadCom'
        | 'segmented'
        | 'checkBox'
        | 'textInput'
        | 'bold'
    key: string
    config?: {
        defaultValue?: any
        options?: { label: string; value: any }[]
        [key: string]: any
    }
    dec?: string
    hidingMethod?: Function
}
interface Props {
    title?: string
    configList: StyleType[]
}
const prop = defineProps<Props>()
interface Emits {
    (e: 'changeData', value: Record<string, any>): void
    (e: 'initData', value: Record<string, any>): void
}
const emit = defineEmits<Emits>()
const setObj = ref<Record<string, any>>({})
prop.configList.forEach(element => {
    setObj.value[element.key] = element.config?.defaultValue
})
emit('initData', setObj.value)
const changeValue = (val: any, key: string) => {
    setObj.value[key] = val
    emit('changeData', setObj.value)
}
const returnComponent = (name: string) => {
    switch (name) {
        case 'numberSize':
            return numberSize
        case 'sel':
            return sel
        case 'commonColor':
            return commonColor
        case 'uploadCom':
            return uploadCom
        case 'segmented':
            return segmented
        case 'checkBox':
            return checkBox
        case 'textInput':
            return textInput
        case 'bold':
            return boldBtn
    }
}
</script>
<style scoped lang="scss">
.style-box {
    display: flex;
    > p {
        min-width: 60px;
        padding: 0;
        margin: 0;
        margin-right: 8px;
        line-height: 34px;
    }
}
</style>
