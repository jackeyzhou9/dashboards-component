<template>
    <el-collapse v-model="activeName">
        <el-collapse-item :title="$t('baseConfig')" name="baseConfig">
            <baseItem titleKey="timezoneSettings">
                <el-select
                    v-model="configObj.baseConfig.timeZone"
                    style="flex: 2; margin-right: 20px"
                    @change="emitConfigChange"
                >
                    <el-option
                        v-for="item in timeZoneOptions"
                        :value="item.value"
                        :label="item.label"
                        :key="item.value"
                    />
                </el-select>
            </baseItem>
        </el-collapse-item>
        <el-collapse-item :title="$t('clockStyle')" name="panel">
            <div class="m-10px">
                <a-radio-group
                    class="w-100% flex justify-around"
                    v-model:value="configObj.dialType"
                    @change="emitConfigChange"
                >
                    <a-radio value="template">{{ $t('clockTemplate') }}</a-radio>
                    <a-radio value="custom">{{ $t('customUpload') }}</a-radio>
                </a-radio-group>
            </div>
            <!-- 时钟模板 -->
            <template v-if="configObj.dialType === 'template'">
                <div class="flex gap-20px justify-around">
                    <div class="dial-temp-item cursor-pointer" @click="changeTemp('arabic')">
                        <div>{{ $t('template') }}1</div>
                        <img src="./img/temp1.svg" alt="" />
                        <i
                            v-if="configObj.templateConfig.dial === 'arabic'"
                            class="iconfont icon-chenggong color-#4166FF w-16px h-16px"
                        ></i>
                        <div
                            v-else
                            class="w-16px h-16px border-1px border-solid border-[#000] rounded-[50%]"
                        ></div>
                    </div>
                    <div class="dial-temp-item cursor-pointer" @click="changeTemp('roman')">
                        <div>{{ $t('template') }}2</div>
                        <img src="./img/temp2.svg" alt="" />
                        <i
                            v-if="configObj.templateConfig.dial === 'roman'"
                            class="iconfont icon-chenggong color-#4166FF w-16px h-16px"
                        ></i>
                        <div
                            v-else
                            class="w-16px h-16px border-1px border-solid border-[#000] rounded-[50%]"
                        ></div>
                    </div>
                </div>
            </template>
            <!-- 自定义上传 -->
            <template v-else>
                <div class="custom-dial-container">
                    <!-- 白天开始 -->
                    <div class="bg-#f6f6f6 p-12px rounded-10px flex flex-col gap-10px">
                        <baseItem titleKey="daytimeStart">
                            <a-time-picker
                                class="w-164px"
                                v-model:value="configObj.customConfig.dayTime.time"
                                format="HH:mm"
                                valueFormat="HH:mm"
                                :showNow="false"
                                :getPopupContainer="getPopupContainer"
                                @change="emitConfigChange"
                            >
                            </a-time-picker>
                        </baseItem>
                        <div class="flex gap-40px">
                            <UploadPic
                                class="w-108px h-108px"
                                v-model="configObj.customConfig.dayTime.dialUrl"
                                :url="configObj.customConfig.dayTime.dialUrl"
                                iconClass="text-26px"
                                @updateUrl="emitConfigChange"
                            >
                                <template #decSlot>
                                    <p>{{ $t('uploadDialImage') }}</p>
                                </template>
                            </UploadPic>
                            <div class="flex flex-col gap-16px justify-center">
                                <div class="flex justify-between items-center gap-4px">
                                    <span>{{ $t('secondHand') }}</span>
                                    <colorPicker
                                        v-model="configObj.customConfig.dayTime.secondColor"
                                        class="color-item"
                                        @change="emitConfigChange"
                                    />
                                </div>
                                <div class="flex justify-between items-center gap-4px">
                                    <span>{{ $t('hour-minuteHand') }}</span>
                                    <colorPicker
                                        v-model="configObj.customConfig.dayTime.hmColor"
                                        class="color-item"
                                        @change="emitConfigChange"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    <!-- 晚上开始 -->
                    <div class="bg-#f6f6f6 p-12px rounded-10px flex flex-col gap-10px">
                        <baseItem titleKey="nighttimeStart">
                            <a-time-picker
                                class="w-164px"
                                v-model:value="configObj.customConfig.nightTime.time"
                                format="HH:mm"
                                valueFormat="HH:mm"
                                :showNow="false"
                                :getPopupContainer="getPopupContainer"
                                @change="emitConfigChange"
                            >
                            </a-time-picker>
                        </baseItem>
                        <div class="flex gap-40px">
                            <UploadPic
                                class="w-108px h-108px"
                                v-model="configObj.customConfig.nightTime.dialUrl"
                                :url="configObj.customConfig.nightTime.dialUrl"
                                iconClass="text-26px"
                                @updateUrl="emitConfigChange"
                            >
                                <template #decSlot>
                                    <p>{{ $t('uploadDialImage') }}</p>
                                </template>
                            </UploadPic>
                            <div class="flex flex-col gap-16px justify-center">
                                <div class="flex justify-between items-center gap-4px">
                                    <span>{{ $t('secondHand') }}</span>
                                    <colorPicker
                                        v-model="configObj.customConfig.nightTime.secondColor"
                                        class="color-item"
                                        @change="emitConfigChange"
                                    />
                                </div>
                                <div class="flex justify-between items-center gap-4px">
                                    <span>{{ $t('hour-minuteHand') }}</span>
                                    <colorPicker
                                        v-model="configObj.customConfig.nightTime.hmColor"
                                        class="color-item"
                                        @change="emitConfigChange"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </template>
        </el-collapse-item>

        <el-collapse-item :title="$t('styleConfig')" name="style">
            <template v-if="configObj.dialType === 'template'">
                <!-- 白天开始 -->
                <div class="bg-#F6F6F6 flex flex-col gap-20px p-12px mt-10px mb-10px rounded-[8px]">
                    <baseItem titleKey="daytimeStart">
                        <a-time-picker
                            class="w-164px"
                            v-model:value="configObj.templateConfig.dayTime.time"
                            format="HH:mm"
                            valueFormat="HH:mm"
                            :showNow="false"
                            :getPopupContainer="getPopupContainer"
                            @change="emitConfigChange"
                        >
                        </a-time-picker>
                    </baseItem>
                    <div class="flex gap-24px" v-if="configObj.dialType === 'template'">
                        <baseItem titleKey="number">
                            <div class="flex gap-20px items-center">
                                <OpenBase
                                    v-model="configObj.templateConfig.dayTime.showNumber"
                                    openType="open"
                                    @configChange="emitConfigChange"
                                />

                                <colorPicker
                                    v-if="configObj.templateConfig.dayTime.showNumber"
                                    v-model="configObj.templateConfig.dayTime.numberColor"
                                    class="color-item"
                                    @change="emitConfigChange"
                                />
                            </div>
                        </baseItem>

                        <baseItem titleKey="scale">
                            <div class="flex gap-20px items-center">
                                <OpenBase
                                    v-model="configObj.templateConfig.dayTime.showScale"
                                    openType="open"
                                    @configChange="emitConfigChange"
                                />
                                <colorPicker
                                    v-if="configObj.templateConfig.dayTime.showScale"
                                    v-model="configObj.templateConfig.dayTime.scaleColor"
                                    class="color-item"
                                    @change="emitConfigChange"
                                />
                            </div>
                        </baseItem>
                    </div>
                    <div class="flex gap-30px">
                        <div
                            class="flex gap-20px items-center"
                            v-if="configObj.dialType === 'template'"
                        >
                            <span>{{ $t('dialBackground') }}</span>
                            <colorPicker
                                v-model="configObj.templateConfig.dayTime.backgroundColor"
                                class="color-item"
                                @change="emitConfigChange"
                            />
                        </div>
                        <div class="flex gap-20px items-center">
                            <span>{{ $t('secondHand') }}</span>
                            <colorPicker
                                v-model="configObj.templateConfig.dayTime.secondColor"
                                @change="emitConfigChange"
                                class="color-item"
                            />
                        </div>
                        <div class="flex gap-20px items-center">
                            <span>{{ $t('hour-minuteHand') }}</span>
                            <colorPicker
                                v-model="configObj.templateConfig.dayTime.hmColor"
                                @change="emitConfigChange"
                                class="color-item"
                            />
                        </div>
                    </div>
                </div>

                <!-- 晚上开始 -->
                <div class="bg-#F6F6F6 flex flex-col gap-20px p-12px mt-10px mb-10px rounded-[8px]">
                    <baseItem titleKey="nighttimeStart">
                        <a-time-picker
                            class="w-164px"
                            v-model:value="configObj.templateConfig.nightTime.time"
                            format="HH:mm"
                            valueFormat="HH:mm"
                            :showNow="false"
                            :getPopupContainer="getPopupContainer"
                            @change="emitConfigChange"
                        >
                        </a-time-picker>
                    </baseItem>
                    <div class="flex gap-24px" v-if="configObj.dialType === 'template'">
                        <baseItem titleKey="number">
                            <div class="flex gap-20px items-center">
                                <OpenBase
                                    v-model="configObj.templateConfig.nightTime.showNumber"
                                    openType="open"
                                    @configChange="emitConfigChange"
                                />

                                <colorPicker
                                    v-if="configObj.templateConfig.nightTime.showNumber"
                                    v-model="configObj.templateConfig.nightTime.numberColor"
                                    class="color-item"
                                    @change="emitConfigChange"
                                />
                            </div>
                        </baseItem>

                        <baseItem titleKey="scale">
                            <div class="flex gap-20px items-center">
                                <OpenBase
                                    v-model="configObj.templateConfig.nightTime.showScale"
                                    openType="open"
                                    @configChange="emitConfigChange"
                                />
                                <colorPicker
                                    v-if="configObj.templateConfig.nightTime.showScale"
                                    v-model="configObj.templateConfig.nightTime.scaleColor"
                                    class="color-item"
                                    @change="emitConfigChange"
                                />
                            </div>
                        </baseItem>
                    </div>
                    <div class="flex gap-30px">
                        <div
                            class="flex gap-20px items-center"
                            v-if="configObj.dialType === 'template'"
                        >
                            <span>{{ $t('dialBackground') }}</span>
                            <colorPicker
                                v-model="configObj.templateConfig.nightTime.backgroundColor"
                                class="color-item"
                                @change="emitConfigChange"
                            />
                        </div>
                        <div class="flex gap-20px items-center">
                            <span>{{ $t('secondHand') }}</span>
                            <colorPicker
                                v-model="configObj.templateConfig.nightTime.secondColor"
                                @change="emitConfigChange"
                                class="color-item"
                            />
                        </div>
                        <div class="flex gap-20px items-center">
                            <span>{{ $t('hour-minuteHand') }}</span>
                            <colorPicker
                                v-model="configObj.templateConfig.nightTime.hmColor"
                                @change="emitConfigChange"
                                class="color-item"
                            />
                        </div>
                    </div>
                </div>

                <baseItem titleKey="clockSize">
                    <el-input-number
                        v-model="configObj.templateConfig.dialSize"
                        controls-position="right"
                        @change="emitConfigChange"
                    />
                </baseItem>
            </template>

            <template v-else>
                <baseItem titleKey="pointerSize" v-if="configObj.dialType === 'custom'">
                    <el-input-number
                        v-model="configObj.customConfig.pointerSize"
                        controls-position="right"
                        @change="emitConfigChange"
                    />
                </baseItem>

                <div class="flex gap-30px">
                    <baseItem titleKey="dialWidth">
                        <el-input-number
                            v-model="configObj.customConfig.dialWidth"
                            controls-position="right"
                            @change="emitConfigChange"
                        />
                    </baseItem>
                    <baseItem titleKey="dialHeight">
                        <el-input-number
                            v-model="configObj.customConfig.dialHeight"
                            controls-position="right"
                            @change="emitConfigChange"
                        />
                    </baseItem>
                </div>
            </template>

            <el-divider />

            <Alignment
                :defaultConfig="configObj.alignItems"
                :hideTitle="true"
                @configChange="onAlignConfigChange"
            />
        </el-collapse-item>
    </el-collapse>
</template>
<script setup lang="ts">
import { ElCollapse, ElCollapseItem } from 'element-plus'

import useTranslate from '@/hook/useTranslate'
import baseItem from './../general/baseItem.vue'
import Alignment from './../imgTextOptions/alignment.vue'
import { ref, watch } from 'vue'
import OpenBase from '../general/openBase.vue'
import colorPicker from '@/wc-vue-grid-style-sider/components/colorPicker.vue'
import { ClockDialConfig } from '@/types'
import { cloneDeep, defaultsDeep } from 'lodash'
import UploadPic from '../general/uploadPic.vue'
import { TimeZoneList } from '@/adapters/package-shared'
import { getDialDefaultConfig } from '@plugin/lib/common'
const { $t } = useTranslate()

const activeName = ref(['baseConfig', 'panel', 'style'])

interface Props {
    dialConfig?: ClockDialConfig
}
const prop = defineProps<Props>()

interface Emits {
    (e: 'dialConfigChange', value: ClockDialConfig): void
}
const emit = defineEmits<Emits>()
const configObj = ref<ClockDialConfig>(defaultsDeep({}, prop.dialConfig, getDialDefaultConfig()))

const emitConfigChange = () => {
    emit('dialConfigChange', cloneDeep(configObj.value))
}

watch(
    () => prop.dialConfig,
    newVal => {
        configObj.value = defaultsDeep({}, newVal, getDialDefaultConfig())
    }
)

/**
 * 选择模版
 * @param temp
 */
function changeTemp(temp) {
    configObj.value.templateConfig.dial = temp
    emitConfigChange()
}

/**
 * 对齐方式变化
 * @param val
 */
function onAlignConfigChange(val) {
    const {
        alignUpAndDown = 'top',
        justified = 'left',
        left = 0,
        right = 0,
        top = 0,
        bot = 0
    } = val
    configObj.value.alignItems = {
        alignUpAndDown,
        justified,
        left,
        right,
        top,
        bot
    }
    emitConfigChange()
}

/**
 * 时区设置
 */
const timeZoneOptions = TimeZoneList.map(tz => {
    const lang = localStorage.getItem('fusquare:locale') || 'en'
    return {
        value: tz.id,
        label: tz[lang]
    }
})

// fix: 选项框乱跑
const getPopupContainer = (triggerNode: HTMLElement) => {
    // default document.body
    return triggerNode.parentNode as HTMLElement
}
</script>

<style scoped lang="scss">
.dial-temp-item {
    border-radius: 10px;
    background: #f6f6f6;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 10px;
    width: 180px;
}

.icon-chenggong {
    position: relative;
    display: block;
    /* overflow: hidden; */
}

.icon-chenggong::before {
    left: 0;
    top: -6px;
    position: absolute;
}

.custom-dial-container {
    display: flex;
    flex-direction: column;
    gap: 10px;
}
</style>

<style lang="scss"></style>
