<!-- 滤镜页面 -->

<template>
    <!-- <div class="filter-tips"></div> -->
    <div style="width: 270px">
        <el-segmented
            class="filter-segmented"
            v-model="filterState.enable"
            @change="onHueRotateChange"
            :options="[
                { label: $t('closure', true), value: false },
                { label: $t('turnOn', true), value: true }
            ]"
        />
        <el-slider
            :min="0"
            :max="360"
            v-model="filterState.hueRotate"
            @change="onHueRotateChange"
            class="gradient-slider"
        >
        </el-slider>
        <div style="display: flex; justify-content: flex-end; margin-top: 4px">
            <span
                style="
                    width: 13px;
                    height: 13px;
                    background: #4166ff;
                    border-radius: 3px;
                    margin-right: 2px;
                "
            ></span>
            <span style="font-size: 12px; color: #868b91">
                {{ $t('backgroundColor') }}#4166FF
            </span>
        </div>
    </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue'
import { computed } from 'vue'
import { cloneDeep } from 'lodash'
import { ControllerOptionsType } from '@/types'
import { ElSegmented, ElSlider } from 'element-plus'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()

const props = defineProps<{
    config: ControllerOptionsType
}>()

interface Emits {
    (e: 'configChange', value: any): void
}
const emit = defineEmits<Emits>()
/**
 * 当前object
 */
const currentObject = computed(() => {
    return cloneDeep(
        props.config.ObjectList?.find(
            (item: { id: any }) => item.id === props.config.ObjectActiveId
        )
    )
})

const filterState = reactive({
    hueRotate: currentObject.value?.filter?.hueRotate || 0,
    enable: currentObject.value?.filter?.enable || false
})

watch(
    () => currentObject.value,
    val => {
        filterState.hueRotate = val?.filter?.hueRotate || 0
        filterState.enable = val?.filter?.enable || false
    }
)
const onHueRotateChange = () => {
    const cloneObj = cloneDeep(props.config)
    const obj = cloneObj.ObjectList?.find(
        (item: { id: any }) => item.id === props.config.ObjectActiveId
    )
    if (obj) {
        obj.filter = cloneDeep({ ...filterState })
    }
    emit('configChange', cloneObj)
}

function updateGradient() {
    // 基准颜色：#4166FF（hsl(240, 100%, 50%)）
    const baseHue = 240 // 初始色相
    const hueSteps = 360 // 色相总步数（-360° 到 +360°）
    const stepInterval = 1 // 每步增加的色相角度
    const gradientStops = []

    // 动态生成控制点
    for (let i = 0; i <= 360; i += stepInterval) {
        const hue = (baseHue + i + 360) % 360 // 确保色相值在 [0, 360) 范围内
        const position = (i / hueSteps) * 100 // 计算百分比位置
        gradientStops.push(`hsl(${hue}, 100%, 50%) ${position.toFixed(2)}%`)
    }

    // 将控制点添加到 CSS 中
    const gradientCSS = `linear-gradient(to right, ${gradientStops.join(', ')})`
    const hueBar = document.querySelector('.gradient-slider > .el-slider__runway') as HTMLElement
    hueBar.style.background = gradientCSS
}

onMounted(() => {
    // 初始化渐变条
    updateGradient()
})
</script>
<style lang="scss">
/* 渐变背景 */
.gradient-slider {
    .el-slider__runway {
        height: 26px; /* 调整背景条高度 */
        border-radius: 4px;
        .el-slider__bar {
            display: none;
        }
    }
    .el-slider__button-wrapper {
        width: 16px;
        height: 16px;
        position: absolute;
        top: 4px;
    }
    .el-slider__button {
        width: 100%;
        height: 100%;
        background-color: transparent;
        border: 2px #fff solid;
    }
}

.filter-segmented {
    margin-bottom: 10px;
}
</style>
