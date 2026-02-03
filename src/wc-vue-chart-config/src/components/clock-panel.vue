<template>
    <div
        class="w100% h100% overflow-auto"
        :class="prop.edit ? ' overflow-auto' : ' overflow-hidden'"
        ref="rootElement"
    >
        <div
            class="w100%"
            :class="prop.edit ? 'flex items-center justify-center flex-col' : 'h100%'"
        >
            <!-- 编辑场景显示宽高 -->
            <div v-if="prop.edit" class="flex m-t-8px">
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
            <div :class="prop.edit ? 'bg-#F6F6F6' : ''" :style="bgStyle()">
                <template v-if="sizeRefresh">
                    <text-clock-panel
                        v-if="configObj.type === 'text'"
                        :textConf="textConfig"
                    ></text-clock-panel>
                    <dial-clock-panel
                        :dialConf="dialConfig"
                        :scaleZoom="scaleZoom"
                        v-else
                    ></dial-clock-panel>
                </template>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { calculateScale } from './common'
import { ClockDialConfig, ClockOptionsType, ClockTextConfig } from '@/types'
import {
    getTextClockDefaultConfig,
    getDialDefaultConfig,
    getClockDefaultConfig
} from '@/lib/common'

import textClockPanel from './clock-comp/text-clock-panel.vue'
import dialClockPanel from './clock-comp/dial-clock-panel.vue'

interface Props {
    edit: boolean
    defaultRect: {
        width: number
        height: number
    }
    clockConfig: ClockOptionsType
}
const prop = defineProps<Props>()

const configObj = ref<ClockOptionsType>(prop.clockConfig || getClockDefaultConfig())
const textConfig = ref<ClockTextConfig>(prop.clockConfig?.textConfig || getTextClockDefaultConfig())
const dialConfig = ref<ClockDialConfig>(prop.clockConfig?.dialConfig || getDialDefaultConfig())
const sizeRefresh = ref<boolean>(false)
watch(
    () => prop.clockConfig,
    (newVal: ClockOptionsType) => {
        configObj.value = newVal
        textConfig.value = newVal.textConfig
        dialConfig.value = newVal.dialConfig
    }
)

const scaleZoom = ref(1)

const rootElement = ref()

function bgStyle() {
    return {
        width: prop.edit ? `${prop.defaultRect.width * scaleZoom.value}px` : '100%',
        height: prop.edit ? `${prop.defaultRect.height * scaleZoom.value}px` : '100%'
    }
}

onMounted(async () => {
    setTimeout(() => {
        scaleZoom.value = prop.edit
            ? calculateScale(
                  {
                      width: rootElement.value.clientWidth,
                      height: rootElement.value.clientHeight - 50
                  },
                  prop.defaultRect
              )
            : 1
        sizeRefresh.value = true
    }, 500)
})
</script>
