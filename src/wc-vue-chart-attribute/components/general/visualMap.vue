<template>
    <div>
        <open-base
            v-model="configObj.isOpen"
            openType="open"
            titleKey="warningArea"
            @config-change="setChange"
        ></open-base>
        <template v-if="configObj.isOpen">
            <div v-for="(item, index) in configObj.areaList" :key="index" class="area-box">
                <el-input
                    v-model="item.start"
                    type="text"
                    @blur="areIntervalsOverlapping(item, index, 'start')"
                />
                <span class="area-box-line"></span>
                <el-input
                    v-model="item.end"
                    type="text"
                    @blur="areIntervalsOverlapping(item, index, 'end')"
                />
                <colorPicker v-model="item.color" style="margin-left: 10px" @change="setChange" />
                <div
                    v-if="configObj.areaList.length === index + 1"
                    class="area-box-add"
                    @click="addArea(true)"
                >
                    <img :src="addSvg" alt="" />
                </div>
                <img
                    v-if="configObj.areaList.length > 1 && configObj.areaList.length === index + 1"
                    :src="icon_delete"
                    class="ml10px"
                    @click="configObj.areaList.pop(), emit('getVisualMap', configObj)"
                />
            </div>
        </template>
    </div>
</template>
<script setup lang="ts">
import icon_delete from '@/components/icons/icon-delete.svg'
import colorPicker from '@/wc-vue-grid-style-sider/components/colorPicker.vue'
import { ref, watch } from 'vue'
import openBase from './openBase.vue'
import { ElInput, ElMessage, ElNotification } from 'element-plus'
import addSvg from '@/components/icons/add.svg'
import { VisualMapType } from '@/types'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()
interface Props {
    defaultObj?: VisualMapType
}
const prop = defineProps<Props>()
const configObj = ref<VisualMapType>({
    isOpen: prop.defaultObj?.isOpen || false,
    areaList: prop.defaultObj?.areaList || []
})
interface Emits {
    (e: 'getVisualMap', value: VisualMapType): void
}
const emit = defineEmits<Emits>()
const setChange = () => {
    if (validateArray()) {
        emit('getVisualMap', configObj.value)
    }
}
// 判断区间是否合理
const areIntervalsOverlapping = (item, index, key) => {
    if (item[key] === '') {
        return
    }
    const start = item.start
    const end = item.end
    let flag = false
    if (+start >= +end && end) {
        item[key] = ''
        flag = true
    }
    if (index > 0 && start < +configObj.value.areaList[index - 1].end) {
        item[key] = ''
        flag = true
    }
    flag &&
        ElNotification({
            title: 'Error',
            message: $t('intervalOverlap'),
            type: 'error'
        })
    !flag && setChange()
}
const validateArray = () => {
    const arr = configObj.value.areaList
    if (
        !Array.isArray(arr) ||
        arr.length === 0 ||
        (arr.length === 1 && arr.some(ele => ele.start === '' && ele.end === ''))
    ) {
        return false
    }
    for (let i = 0; i < arr.length; i++) {
        const obj = arr[i]
        // 允许第一个对象的 start 为空
        const firstFLag = i === 0 && obj.start === ''
        // 允许最后一个对象的 end 为空
        const lastFLag = i === arr.length - 1 && obj.end === ''
        // 检查 start 和 end 是否为空
        if ((obj.start === '' && !firstFLag) || (obj.end === '' && !lastFLag) || obj.color === '') {
            return false
        }
    }
    return true
}
const addArea = bol => {
    if (bol && !validateArray()) {
        ElMessage({
            message: $t(
                'pleaseFillInTheCompleteRangeAndSelectTheColorAndEnsureThatTheRangeIsReasonable'
            ),
            type: 'warning'
        })
        return
    }
    configObj.value.areaList.push({
        start: '',
        end: '',
        color: ''
    })
}
watch(
    () => prop.defaultObj,
    () => {
        configObj.value = {
            isOpen: prop.defaultObj?.isOpen || false,
            areaList: prop.defaultObj?.areaList || []
        }
        !configObj.value.areaList.length && addArea(false)
    },
    { immediate: true }
)
</script>
<style scoped lang="scss">
.area-box {
    display: flex;
    align-items: center;
    margin-top: 12px;
    margin-bottom: 4px;
    &-line {
        width: 8px;
        height: 1px;
        border: 1px solid #e2e4f0;
        margin: 0 4px;
    }
    :deep(.el-input) {
        width: 94px;
    }
    &-add {
        width: 26px;
        height: 26px;
        background: #e7ecff;
        border-radius: 5px;
        display: flex;
        justify-content: center;
        align-items: center;
        margin-left: 10px;
        cursor: pointer;
        > img {
            width: 10px;
            height: 10px;
        }
    }
}
</style>
