<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { CanvasOptionsType } from '@/types'
import { ElImage } from 'element-plus'
import { calculateScale } from './common'
interface Props {
    class: string
    CanvasOptions?: CanvasOptionsType
    defaultRect: {
        width: number
        height: number
    }
    edit?: boolean
    header?: any
    dataViewList: any[]
}
const prop = defineProps<Props>()

const style = ref<any>({ width: '100%', height: '100%' })

const rootElement = ref<HTMLDivElement>()
const bcUrl = ref('')
const loadBackground = (first: boolean) => {
    if (
        (prop.edit && prop.CanvasOptions?.background && prop.CanvasOptions?.background.isLoading) ||
        !prop.edit ||
        first
    ) {
        bcUrl.value = (prop.CanvasOptions?.background?.url as string) ?? ''
    }
}
watch(
    () => JSON.stringify(prop.CanvasOptions?.background),
    () => {
        loadBackground(false)
    }
)
const scaleZoom = ref(1)
onMounted(async () => {
    loadBackground(true)
    scaleZoom.value = calculateScale(
        {
            width: rootElement.value.clientWidth,
            height: rootElement.value.clientHeight
        },
        prop.defaultRect
    )
})
</script>

<template>
    <div class="flex flex-col" :style="style">
        <!-- 编辑场景显示宽高 -->
        <div v-if="prop.edit" class="flex justify-center m-t-8px">
            <p class="flex items-center m-r-20px">
                <span class="m-r-16px">{{ $t('width') }}</span>
                <span
                    class="w-155px h-30px bg-[#F6F6F6] rounded-[6px] flex items-center p-l-12px text-12px text-[#868B91]"
                    >{{ prop.defaultRect?.width }}</span
                >
            </p>
            <p class="flex items-center">
                <span class="m-r-16px">{{ $t('height') }}</span>
                <span
                    class="w-155px h-30px bg-[#F6F6F6] rounded-[6px] flex items-center p-l-12px text-12px text-[#868B91]"
                    >{{ prop.defaultRect?.height }}</span
                >
            </p>
        </div>
        <div class="wc-chart-canvas flex-1" :edit="prop.edit" ref="rootElement" :class="prop.class">
            <div
                class="canvas-container"
                :style="{
                    width: prop.edit ? `${prop.defaultRect.width * scaleZoom}px` : '100%',
                    height: prop.edit ? `${prop.defaultRect.height * scaleZoom}px` : '100%'
                }"
            >
                <el-image
                    v-if="bcUrl"
                    style="width: 100%; height: 100%"
                    :src="bcUrl"
                    :fit="prop.CanvasOptions!.background!.layout"
                />
            </div>
        </div>
    </div>
</template>
<style scoped>
.wc-chart-canvas {
    display: flex;
    justify-content: center;
    align-items: center;
    box-sizing: border-box;
}
.wc-chart-canvas[edit='true'] {
    overflow: auto;
}
.wc-chart-canvas[edit='true'] .canvas-container {
    border: 1px solid #e2e4f0;
    /* background-color: rgba(255, 255, 255, 0.1);
    background-image: radial-gradient(circle, #c4c4c4 1px, rgba(0, 0, 0, 0.02) 1px);
    background-size: 1rem 1rem; */
}
.resze-box {
    position: relative;
}
.resze-box em.resize-right {
    display: none;
    position: absolute;
    width: 4px;
    height: 100%;
    right: 1px;
    top: 0px;
    cursor: col-resize;
}
.resze-box em.resize-right:before,
.resze-box em.resize-right:after {
    width: 1px;
    display: block;
    content: '';
    height: 40px;
    background: #00000026;
    top: 50%;
    position: absolute;
    transform: translateY(-50%);
}
.resze-box em.resize-right:after {
    margin-left: 3px;
}
.resze-box em.resize-right:before {
    margin-right: 0px;
}
.resze-box em.resize-bottom {
    display: none;
    position: absolute;
    width: 100%;
    height: 2px;
    bottom: 5px;
    left: 0px;
    cursor: row-resize;
}
.resze-box em.resize-bottom:before,
.resze-box em.resize-bottom:after {
    width: 40px;
    display: block;
    content: '';
    height: 1px;
    background: #00000026;
    left: 50%;
    position: absolute;
    transform: translateX(-50%);
}
.resze-box em.resize-bottom:after {
    margin-top: 2px;
}
.resze-box em.resize-bottom:before {
    margin-bottom: 0px;
}
.wc-chart-canvas[edit='true'] .resze-box em {
    display: block;
}
</style>
