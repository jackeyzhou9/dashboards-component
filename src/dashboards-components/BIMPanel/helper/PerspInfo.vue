<!-- 视角信息 -->
<template>
    <div class="pt-20px persp-info-from">
        <a-form
            layout="horizontal"
            :colon="false"
            :model="perspeInfo"
            labelAlign="left"
            :labelCol="{ span: 6 }"
        >
            <a-form-item :label="t('name')">
                <a-input v-model:value="perspeInfo.name" @blur="changePerspInfo('name')" />
            </a-form-item>
            <a-form-item :label="t('description')">
                <a-input v-model:value="perspeInfo.desc" @blur="changePerspInfo('desc')" />
            </a-form-item>
            <!-- <a-form-item :label="t('category')">
                <a-select
                    v-model:value="perspeInfo.category"
                    :options="[
                        {
                            label: 'ArcRotateCamera',
                            value: 'ArcRotateCamera'
                        },
                        {
                            label: 'FreeCamera',
                            value: 'FreeCamera'
                        }
                    ]"
                >
                </a-select>
            </a-form-item> -->
            <a-form-item :label="t('nearPlane')">
                <a-input-number
                    @change="changePerspInfo('minZ')"
                    :step="0.01"
                    class="w-100%"
                    v-model:value="perspeInfo.minZ"
                />
            </a-form-item>
            <a-form-item :label="t('farPlane')">
                <a-input-number
                    @change="changePerspInfo('maxZ')"
                    :step="0.01"
                    class="w-100%"
                    v-model:value="perspeInfo.maxZ"
                />
            </a-form-item>
            <a-form-item :label="t('autoRotate')">
                <div class="flex justify-between items-center opacity-slider">
                    <a-switch
                        @change="changePerspInfo('autoRotateData')"
                        v-model:checked="perspeInfo.autoRotateData.enabled"
                    />
                    <div class="flex items-center">
                        <div class="mr-10px">{{ t('speed') }}</div>
                        <a-input-number
                            :step="0.01"
                            :min="0"
                            :max="5"
                            @change="changePerspInfo('autoRotateData')"
                            v-model:value="perspeInfo.autoRotateData.idleRotationSpeed"
                        />
                    </div>
                </div>
            </a-form-item>

            <a-divider />
            <!-- 位置 -->
            <div class="persp-op-info">
                <div class="material-label">
                    <div>{{ t('position') }}</div>
                    <div class="cursor-pointer" @click="getCurPositionAndTarget()">
                        <i class="iconfont icon-a-3d-zhongzhi"></i>
                    </div>
                </div>
                <div class="flex justify-between">
                    <a-form-item label="positionX" :labelCol="{ span: 24 }">
                        <a-input-number
                            @change="changePerspInfo('position')"
                            class="persp-pos-ipt-num"
                            v-model:value="perspeInfo.position.x"
                            :step="0.001"
                        ></a-input-number>
                    </a-form-item>
                    <a-form-item label="positionY" :labelCol="{ span: 24 }">
                        <a-input-number
                            @change="changePerspInfo('position')"
                            class="persp-pos-ipt-num"
                            v-model:value="perspeInfo.position.y"
                            :step="0.001"
                        ></a-input-number>
                    </a-form-item>
                    <a-form-item label="positionZ" :labelCol="{ span: 24 }">
                        <a-input-number
                            @change="changePerspInfo('position')"
                            class="persp-pos-ipt-num"
                            v-model:value="perspeInfo.position.z"
                            :step="0.001"
                        ></a-input-number>
                    </a-form-item>
                </div>
                <div class="flex justify-between">
                    <a-form-item label="targetX" :labelCol="{ span: 24 }">
                        <a-input-number
                            @change="changePerspInfo('target')"
                            class="persp-pos-ipt-num"
                            v-model:value="perspeInfo.target.x"
                            :step="0.001"
                        ></a-input-number>
                    </a-form-item>
                    <a-form-item label="targetY" :labelCol="{ span: 24 }">
                        <a-input-number
                            @change="changePerspInfo('target')"
                            class="persp-pos-ipt-num"
                            v-model:value="perspeInfo.target.y"
                            :step="0.001"
                        ></a-input-number>
                    </a-form-item>
                    <a-form-item label="targetZ" :labelCol="{ span: 24 }">
                        <a-input-number
                            @change="changePerspInfo('target')"
                            class="persp-pos-ipt-num"
                            v-model:value="perspeInfo.target.z"
                            :step="0.001"
                        ></a-input-number>
                    </a-form-item>
                </div>
            </div>

            <a-divider />
            <!-- 鼠标灵敏度  -->
            <div class="persp-op-info">
                <div class="material-label">{{ t('sensitivity') }}</div>
                <div class="flex justify-between">
                    <a-form-item label="angularSensibilityX" :labelCol="{ span: 24 }">
                        <a-input-number
                            @change="changePerspInfo('angularSensibility')"
                            class="persp-limit-ipt-num"
                            v-model:value="perspeInfo.angularSensibility.x"
                            :step="0.001"
                        ></a-input-number>
                    </a-form-item>
                    <a-form-item label="angularSensibilityY" :labelCol="{ span: 24 }">
                        <a-input-number
                            @change="changePerspInfo('angularSensibility')"
                            class="persp-limit-ipt-num"
                            v-model:value="perspeInfo.angularSensibility.y"
                            :step="0.001"
                        ></a-input-number>
                    </a-form-item>
                </div>
                <div class="flex justify-between">
                    <a-form-item label="panningSensibility" :labelCol="{ span: 24 }">
                        <a-input-number
                            @change="changePerspInfo('panningSensibility')"
                            class="persp-limit-ipt-num"
                            v-model:value="perspeInfo.panningSensibility"
                            :step="1"
                        ></a-input-number>
                    </a-form-item>
                    <a-form-item label="wheelPrecision" :labelCol="{ span: 24 }">
                        <a-input-number
                            @change="changePerspInfo('wheelPrecision')"
                            class="persp-limit-ipt-num"
                            v-model:value="perspeInfo.wheelPrecision"
                            :step="0.1"
                        ></a-input-number>
                    </a-form-item>
                </div>
            </div>
            <a-divider />
            <div class="persp-op-info">
                <div class="material-label">{{ t('limit') }}</div>
                <!-- 上下角度限制 -->
                <div class="flex justify-between">
                    <a-form-item label="lowerBetalimit" :labelCol="{ span: 24 }">
                        <a-input-number
                            @change="changePerspInfo('betaLimit')"
                            class="persp-limit-ipt-num"
                            v-model:value="perspeInfo.betaLimit.lower"
                            :step="0.001"
                        ></a-input-number>
                    </a-form-item>
                    <a-form-item label="upperBetalimit" :labelCol="{ span: 24 }">
                        <a-input-number
                            @change="changePerspInfo('betaLimit')"
                            class="persp-limit-ipt-num"
                            v-model:value="perspeInfo.betaLimit.upper"
                            :step="0.001"
                        ></a-input-number>
                    </a-form-item>
                </div>

                <!-- 左右角度限制 -->
                <div class="flex justify-between">
                    <a-form-item label="lowerAlphaLimit" :labelCol="{ span: 24 }">
                        <a-input-number
                            @change="changePerspInfo('alphaLimit')"
                            class="persp-limit-ipt-num"
                            v-model:value="perspeInfo.alphaLimit.lower"
                            :step="0.001"
                        ></a-input-number>
                    </a-form-item>
                    <a-form-item label="upperAlphaLimit" :labelCol="{ span: 24 }">
                        <a-input-number
                            @change="changePerspInfo('alphaLimit')"
                            class="persp-limit-ipt-num"
                            v-model:value="perspeInfo.alphaLimit.upper"
                            :step="0.001"
                        ></a-input-number>
                    </a-form-item>
                </div>
                <!-- 远近距离限制 -->
                <!-- <div class="flex justify-between">
                    <a-form-item label="lowerRadiusLimit" :labelCol="{ span: 24 }">
                        <a-input-number
                            @change="changePerspInfo('radiusLimit')"
                            class="persp-limit-ipt-num"
                            v-model:value="perspeInfo.radiusLimit.lower"
                            :step="0.001"
                        ></a-input-number>
                    </a-form-item>
                    <a-form-item label="upperRadiusLimit" :labelCol="{ span: 24 }">
                        <a-input-number
                            @change="changePerspInfo('radiusLimit')"
                            class="persp-limit-ipt-num"
                            v-model:value="perspeInfo.radiusLimit.upper"
                            :step="0.001"
                        ></a-input-number>
                    </a-form-item>
                </div>

                <a-form-item label="lowerTargetYLimit">
                    <a-input-number
                        @change="changePerspInfo('lowerTargetYLimit')"
                        class="w-100%"
                        v-model:value="perspeInfo.lowerTargetYLimit"
                        :step="0.001"
                    />
                </a-form-item> -->
            </div>
        </a-form>
    </div>
</template>

<script setup lang="ts">
import { PerspectiveDataType, PerspectiveList, getDefaultPerspInfo } from './modelTypes'
import { cloneDeep } from 'lodash'
import { useI18n } from '@/toolkit/translate'
const { t } = useI18n()

const props = defineProps<{
    curPersp: PerspectiveList
}>()

const emit = defineEmits<{
    (
        e: 'changePerspInfo',
        data: {
            id: string
            attr: string
            val: any
        }
    ): void
    (e: 'getCurPositionAndTarget', data: { id: string; cb: Function }): void
}>()

const perspeInfo = reactive<PerspectiveDataType>({ ...getDefaultPerspInfo() })

watch(
    () => props.curPersp,
    newVal => {
        const info = cloneDeep(newVal.perspectiveData)

        perspeInfo.id = info.id
        perspeInfo.category = info.category
        perspeInfo.name = info.name
        perspeInfo.desc = info.desc
        perspeInfo.alpha = info.alpha
        perspeInfo.beta = info.beta
        perspeInfo.radius = info.radius
        perspeInfo.target = info.target
        perspeInfo.position = info.position
        perspeInfo.minZ = info.minZ
        perspeInfo.maxZ = info.maxZ
        perspeInfo.autoRotateData = {
            enabled: info.autoRotateData.enabled,
            idleRotationSpeed: info.autoRotateData.idleRotationSpeed
        }
        perspeInfo.angularSensibility = info.angularSensibility
        perspeInfo.betaLimit = info.betaLimit
        perspeInfo.alphaLimit = info.alphaLimit
        perspeInfo.radiusLimit = info.radiusLimit
        perspeInfo.lowerTargetYLimit = info.lowerTargetYLimit || -Infinity
    },
    {
        immediate: true
    }
)

/**
 * 修改视角信息
 * @param attr
 * @param value
 */
function changePerspInfo(attr: string) {
    const info = cloneDeep(perspeInfo)
    const val = info[attr]
    emit('changePerspInfo', { attr, val, id: info.id })
}

/**
 * 获取当前视角位置 和 目标位置
 */
function getCurPositionAndTarget() {
    emit('getCurPositionAndTarget', {
        id: perspeInfo.id,
        cb: info => {
            const { position, target } = info
            perspeInfo.position = {
                x: position.x,
                y: position.y,
                z: position.z
            }
            perspeInfo.target = {
                x: target.x,
                y: target.y,
                z: target.z
            }
        }
    })
}
</script>
<style lang="scss" scoped>
.persp-op-info {
    .material-label {
        font-family: AlibabaPuHuiTi_2_65_Medium;
        font-size: 12px;
        color: #1b1d1f;
        font-style: normal;
        display: flex;
        align-items: center;
        justify-content: space-between;
    }
    .persp-pos-ipt-num {
        width: calc((400px - 22px - 20px * 2) / 3);
    }
    .persp-limit-ipt-num {
        width: calc((400px - 22px - 20px * 2) / 2);
    }
    .persp-pos-btn {
        cursor: pointer;
        padding: 5px;

        &.btn-active {
            color: #4166ff;
        }
    }
}
</style>

<style lang="scss">
.persp-info-from {
    .ant-form-item {
        margin-bottom: 12px;
    }
    .ant-input {
        background: rgba(255, 255, 255, 0.8);
        font-family: AlibabaPuHuiTi_2_55_Regular;
        font-size: 12px;
        color: #1b1d1f;
        font-style: normal;
    }
    .ant-input-number .ant-input-number-input {
        background-color: rgba(255, 255, 255, 0.8);
    }
}
.persp-op-info {
    .ant-row {
        flex-direction: column;
    }
    .ant-form-item {
        height: 60px;
        .ant-form-item-label {
            padding: 0;
        }
    }
}
</style>
