<template>
    <div class="w-100% h-100% relative" ref="dialBoxRef">
        <div class="absolute" :style="setStyle()">
            <template v-if="dialConfig.dialType === 'custom'">
                <img
                    v-if="customImg"
                    class="absolute"
                    :style="{
                        width: `${dialConfig.customConfig.dialWidth * zoom}px`,
                        height: `${dialConfig.customConfig.dialHeight * zoom}px`
                    }"
                    :src="customImg"
                />
            </template>
            <canvas class="absolute" ref="canvas"></canvas>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, onBeforeUnmount } from 'vue'
import { drawClock, drawCustClock, isDayTime } from './drawClock'
import { ClockDialConfig } from '@/types'
import { commonJustification, getDialDefaultConfig } from '@plugin/lib/common'
import { getNowByTimeZone } from '@/adapters/package-shared'
import { defaultsDeep } from 'lodash-es'

interface Props {
    dialConf: ClockDialConfig
    scaleZoom: number
}
const prop = defineProps<Props>()

const dialBoxRef = ref()

/**
 * 合并用户配置与默认配置 防止数据结构更改 导致部分数据缺失报错
 */
const dialConfig = computed<ClockDialConfig>(() =>
    defaultsDeep({}, prop.dialConf, getDialDefaultConfig())
)

// 获取当前设备时间与服务器时间的差值
const timeDiff = Number(localStorage.getItem('server_time_diff') || 0)

const customImg = ref<string>('')

let requestId

const zoom = computed(() => prop.scaleZoom || 1)

const canvas = ref<HTMLCanvasElement>()

const dialPixelSize = computed(() => {
    const z = zoom.value
    if (dialConfig.value.dialType === 'template') {
        const size = dialConfig.value.templateConfig.dialSize * z
        return { width: size, height: size }
    }

    return {
        width: dialConfig.value.customConfig.dialWidth * z,
        height: dialConfig.value.customConfig.dialHeight * z
    }
})
function tick() {
    if (!canvas.value) return
    const ctx = canvas.value.getContext('2d')!
    const curDate = getNowByTimeZone(timeDiff, dialConfig.value.baseConfig.timeZone)
    if (dialConfig.value.dialType === 'template') {
        const isDay = isDayTime(
            dialConfig.value.templateConfig.dayTime.time,
            dialConfig.value.templateConfig.nightTime.time,
            curDate.format('HH:mm')
        )
        let tempOptions: {
            showNumbers: boolean
            numberColor: string
            tickColor: string
            showTicks: boolean
            backgroundColor: string
            hourHandColor: string
            minuteHandColor: string
            secondHandColor: string
        }
        // 如果是白天
        if (isDay) {
            tempOptions = {
                showNumbers: dialConfig.value.templateConfig.dayTime.showNumber,
                numberColor: dialConfig.value.templateConfig.dayTime.numberColor,
                tickColor: dialConfig.value.templateConfig.dayTime.scaleColor,
                showTicks: dialConfig.value.templateConfig.dayTime.showScale,
                backgroundColor: dialConfig.value.templateConfig.dayTime.backgroundColor,
                hourHandColor: dialConfig.value.templateConfig.dayTime.hmColor,
                minuteHandColor: dialConfig.value.templateConfig.dayTime.hmColor,
                secondHandColor: dialConfig.value.templateConfig.dayTime.secondColor
            }
        } else {
            tempOptions = {
                showNumbers: dialConfig.value.templateConfig.nightTime.showNumber,
                numberColor: dialConfig.value.templateConfig.nightTime.numberColor,
                tickColor: dialConfig.value.templateConfig.nightTime.scaleColor,
                showTicks: dialConfig.value.templateConfig.nightTime.showScale,
                backgroundColor: dialConfig.value.templateConfig.nightTime.backgroundColor,
                hourHandColor: dialConfig.value.templateConfig.nightTime.hmColor,
                minuteHandColor: dialConfig.value.templateConfig.nightTime.hmColor,
                secondHandColor: dialConfig.value.templateConfig.nightTime.secondColor
            }
        }
        drawClock(ctx, {
            timeDiff,
            timeZone: dialConfig.value.baseConfig.timeZone,
            size: dialConfig.value.templateConfig.dialSize * zoom.value,
            showNumbers: tempOptions.showNumbers,
            numberType: dialConfig.value.templateConfig.dial, // 'arabic' 或 'roman'
            numberColor: tempOptions.numberColor,
            tickColor: tempOptions.tickColor,
            showTicks: tempOptions.showTicks,
            backgroundColor: tempOptions.backgroundColor,
            borderColor: '#000',
            borderWidth: dialConfig.value.templateConfig.dial === 'arabic' ? 2 : 0,
            hourHandColor: tempOptions.hourHandColor,
            minuteHandColor: tempOptions.minuteHandColor,
            secondHandColor: tempOptions.secondHandColor,
            smoothSeconds: true // true 平滑 / false 跳动
        })
    } else {
        let customOptions: {
            hourHandColor: string
            minuteHandColor: string
            secondHandColor: string
        }
        const isDay = isDayTime(
            dialConfig.value.customConfig.dayTime.time,
            dialConfig.value.customConfig.nightTime.time,
            curDate.format('HH:mm')
        )

        if (isDay) {
            customOptions = {
                hourHandColor: dialConfig.value.customConfig.dayTime.hmColor,
                minuteHandColor: dialConfig.value.customConfig.dayTime.hmColor,
                secondHandColor: dialConfig.value.customConfig.dayTime.secondColor
            }
            customImg.value = dialConfig.value.customConfig.dayTime.dialUrl
        } else {
            customOptions = {
                hourHandColor: dialConfig.value.customConfig.nightTime.hmColor,
                minuteHandColor: dialConfig.value.customConfig.nightTime.hmColor,
                secondHandColor: dialConfig.value.customConfig.nightTime.secondColor
            }
            customImg.value = dialConfig.value.customConfig.nightTime.dialUrl
        }

        // 清除 canvas

        drawCustClock(ctx, {
            timeDiff,
            timeZone: dialConfig.value.baseConfig.timeZone,
            dialUrl: '',
            imgW: dialConfig.value.customConfig.dialWidth * zoom.value,
            imgH: dialConfig.value.customConfig.dialHeight * zoom.value,
            hourHandColor: customOptions.hourHandColor,
            minuteHandColor: customOptions.minuteHandColor,
            secondHandColor: customOptions.secondHandColor,
            pointerSize: dialConfig.value.customConfig.pointerSize * zoom.value,
            smoothSeconds: true
        })
    }

    requestId = requestAnimationFrame(tick)
}

function setStyle() {
    const position = commonJustification(
        dialConfig.value.alignItems,
        {
            width: dialPixelSize.value.width,
            height: dialPixelSize.value.height
        },
        {
            boxClientWidth: dialBoxRef.value?.clientWidth,
            boxClientHeight: dialBoxRef.value?.clientHeight
        }
    )

    return {
        ...position
    }
}

onMounted(() => {
    tick()
})

onBeforeUnmount(() => {
    cancelAnimationFrame(requestId)
})
</script>
<style scoped>
canvas {
    width: unset;
    height: unset;
}
</style>
