<template>
    <!-- 文本标签线 -->
    <open-base v-model="config!.showSymbol" titleKey="displayPoint" @configChange="changePoint" />
    <template v-if="config!.showSymbol">
        <div class="common-item">
            <div class="common-head">
                <div class="name">{{ $t('pointSize') }}</div>
            </div>
            <el-slider
                v-model="config!.symbolSize"
                show-input
                size="small"
                :max="20"
                :min="1"
                :step="1"
                @change="changePoint"
            />
        </div>
        <div class="common-item">
            <div class="common-head">
                <div class="name">{{ $t('pointType') }}</div>
            </div>
            <icon-choose v-model="config!.symbol" @change="changePoint"></icon-choose>
        </div>
    </template>
</template>

<script setup lang="ts">
import { ElSlider } from 'element-plus'
import { PointType } from '@/types'
import { DefaultIcon } from "@/defaultDefine"
import { ref } from 'vue'
import iconChoose from './iconChoose.vue'
import openBase from './openBase.vue'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()
type PropsType = {
    sendShowSymbol?: PointType['showSymbol']
    sendSymbolSize?: PointType['symbolSize']
    sendSymbol?: PointType['symbol']
}

const prop = defineProps<PropsType>()
const config = ref<PointType>({
    showSymbol: prop.sendShowSymbol || false,
    symbolSize: prop.sendSymbolSize || 1,
    symbol: prop.sendSymbol || DefaultIcon
})
interface Emits {
    (e: 'emitPoint', value: PointType): void
}
const emit = defineEmits<Emits>()
const changePoint = () => {
    emit('emitPoint', config.value)
}
</script>
<style scoped lang="scss"></style>
