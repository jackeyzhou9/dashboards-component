<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { TextOptionsType } from '@/types'

interface Props {
    class: string
    TextOptions?: TextOptionsType
    edit?: boolean
    defaultRect: {
        width: number
        height: number
    }
}
type AlignType = 'left' | 'right' | 'center'
const prop = defineProps<Props>()
const preRef = ref()
const isScroll = ref(false)
// 当出现滚动条是上下对齐设置只能说顶端对齐(align-items)，否则无法出现滚动条。
onMounted(() => {
    isScroll.value = preRef.value.scrollHeight === preRef.value.offsetHeight
})
watch(
    () => prop.TextOptions,
    () => {
        isScroll.value = preRef.value.scrollHeight === preRef.value.offsetHeight
    }
)
</script>

<template>
    <div class="wc-chart-text text-panel" :class="prop.class">
        <div
            :style="
                prop.edit
                    ? {
                          width: `${prop.defaultRect.width}px`,
                          height: `${prop.defaultRect.height}px`,
                          backgroundColor: `#F9F9F9`
                      }
                    : {}
            "
        >
            <p
                ref="preRef"
                :style="{
                    color: prop.TextOptions?.style.color || '',
                    'font-size': (prop.TextOptions?.style?.fontSize || 12) + 'px',
                    'line-height': (prop.TextOptions?.style?.fontSize || 12) + 8 + 'px',
                    'font-family': prop.TextOptions?.style?.fontFamily || '',
                    'font-weight': prop.TextOptions?.style?.fontWeight ? 'bold' : 'normal',
                    'justify-content': prop.TextOptions?.style?.justifyContent || '',
                    'align-items': isScroll
                        ? prop.TextOptions?.style?.alignItems || ''
                        : 'flex-start',
                    'text-align': prop.TextOptions?.style?.justifyContent as AlignType
                }"
            >
                {{ prop.TextOptions?.text }}
            </p>
        </div>
    </div>
</template>
<style scoped>
.wc-chart-text.text-panel {
    height: 100%;
    width: 100%;
    box-sizing: border-box;
    display: flex;
    justify-content: center;
    align-items: center;
}
.wc-chart-text.text-panel > div {
    width: 100%;
    height: 100%;
}
.wc-chart-text.text-panel p {
    display: flex;
    height: 100%;
    width: 100%;
    white-space: pre-wrap;
    word-break: break-all;
}
</style>
