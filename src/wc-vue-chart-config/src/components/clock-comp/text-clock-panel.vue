<template>
    <div class="w-100% h-100% relative" ref="textBoxRef">
        <div ref="textContinerRef" id="clock-text" class="mb-0px absolute" :style="setStyle()">
            <div
                v-for="dateStr in nowDateArr"
                :key="dateStr"
                :style="{
                    height: `${textConfig.styleConfig.fontSize}px`
                }"
            >
                {{ dateStr }}
            </div>
        </div>
    </div>
</template>
<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { ClockTextConfig } from '@/types'
import { commonJustification, executeCode, getTextClockDefaultConfig } from '@plugin/lib/common'
import { formatToLocaleDateStr } from '@/adapters/package-shared'
import { defaultsDeep } from 'lodash-es'

interface Props {
    textConf: ClockTextConfig
}
const prop = defineProps<Props>()

const textBoxRef = ref()
const textContinerRef = ref()

// 获取当前设备时间与服务器时间的差值
const timeDiff = Number(localStorage.getItem('server_time_diff') || 0)

const nowDateArr = ref<string[]>([])
// 循环id 关闭循环使用
let requestId: number
// 上次触发时间 用作循环间隔
let lastTime = 0

/**
 * 合并用户配置与默认配置 防止数据结构更改 导致部分数据缺失报错
 */
const textConfig = computed<ClockTextConfig>(() =>
    defaultsDeep({}, prop.textConf, getTextClockDefaultConfig())
)

// 用 requestAnimationFrame 刷新时钟
function tick(timestamp: number) {
    // timestamp 是高精度时间戳，单位 ms
    // 节省性能 1s更新一次
    if (timestamp - lastTime >= 1000) {
        lastTime = timestamp

        /** 如果有自定义时钟配置 那么就执行编码器的方法,如果没有就走基本配置的格式 */
        if (textConfig.value.customTimeConfig.isCustomTime) {
            const rest = executeCode(textConfig.value.customTimeConfig.encoderStr, getServerNow())
            nowDateArr.value = [String(rest ?? '')]
        } else {
            nowDateArr.value = formatServerNow(textConfig.value.baseConfig.dateFormat)
        }
    }

    requestId = requestAnimationFrame(tick)
}

function startClock() {
    lastTime = performance.now() // 初始化时间
    requestId = requestAnimationFrame(tick)
}

function formatServerNow(format: string): string[] {
    const formatArr = format.split('\n')
    const dataArr = []

    formatArr.forEach(item => {
        dataArr.push(
            item
                ? formatToLocaleDateStr(
                      getServerNow(),
                      item,
                      textConfig.value.baseConfig.lang,
                      textConfig.value.baseConfig.timeZone
                  )
                : '\n'
        )
    })

    return dataArr
}

/**
 * 设置样式
 */
function setStyle() {
    const position = commonJustification(
        textConfig.value.styleConfig.alignItems,
        {
            width: textContinerRef.value?.clientWidth,
            height: textContinerRef.value?.clientHeight
        },
        {
            boxClientWidth: textBoxRef.value?.clientWidth,
            boxClientHeight: textBoxRef.value?.clientHeight
        }
    )
    return {
        'font-size': `${textConfig.value.styleConfig.fontSize}px`,
        color: textConfig.value.styleConfig.fontColor,
        'font-weight': textConfig.value.styleConfig.fontWeight ? 'bold' : 'normal',
        'line-height': `${textConfig.value.styleConfig.fontSize}px`,
        whiteSpace: 'pre',
        wordBreak: 'break-word',
        ...position
    }
}

// 获取服务器时间
function getServerNow() {
    return Date.now() + timeDiff
}

onMounted(() => {
    startClock()
})

onBeforeUnmount(() => {
    cancelAnimationFrame(requestId)
})
</script>
