<template>
    <div ref="rootElement">
        <!-- 警戒设置 -->
        <base-item :titleKey="NoTitleRequired ? null : (titleKey ?? 'warningValue')" class="alert">
            <div v-if="!NoTitleRequired" style="display: flex; align-items: center">
                <open-base
                    v-model="config.alertSetting"
                    openType="open"
                    @change="changeAlertSetting"
                ></open-base>
                <div
                    v-if="config.alertSetting"
                    style="
                        width: 24px;
                        height: 24px;
                        background: #e7ecff;
                        border-radius: 4px;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        margin-left: 10px;
                        cursor: pointer;
                    "
                    @click="addAlertSet"
                >
                    <img :src="addIcon" alt="" />
                </div>
            </div>
            <div v-if="config.alertSetting">
                <div v-for="(item, index) in config?.alertList" :key="index" class="out-alert-box">
                    <div class="alert-box">
                        <div class="alert-box-area">
                            <p
                                @click="item.isExpand = !item.isExpand"
                                style="
                                    display: flex;
                                    align-items: center;
                                    justify-content: cneter;
                                    margin: 0;
                                    margin-top: 6px;
                                    margin-left: 6px;
                                "
                            >
                                <el-icon size="10">
                                    <ArrowDownBold v-if="item.isExpand" />
                                    <ArrowRightBold v-else />
                                </el-icon>
                            </p>
                            <div class="area-title">
                                <div class="title-tips">
                                    <el-select
                                        v-model="item.limit"
                                        style="width: 30px"
                                        class="limit-select"
                                        @change="changeAlertStatus"
                                    >
                                        <el-option
                                            v-for="item in limitList"
                                            :key="item.label"
                                            :label="item.label"
                                            :value="item.value"
                                        />
                                    </el-select>
                                    <div style="position: relative; flex: 1; margin-left: 10px">
                                        <el-input
                                            v-model="item.value"
                                            :class="[
                                                'alertInput',
                                                {
                                                    limitInput: isInterval(item.limit)
                                                }
                                            ]"
                                            style="min-width: 120px; height: 32px"
                                            @blur="changeAlertStatus()"
                                        />
                                        <div
                                            v-if="isInterval(item.limit)"
                                            style="
                                                position: absolute;
                                                top: 1px;
                                                right: 1px;
                                                display: flex;
                                                align-items: center;
                                                width: 50%;
                                            "
                                            class="limt-end"
                                        >
                                            <el-icon>
                                                <img :src="comeIcon" alt="" />
                                            </el-icon>
                                            <el-input
                                                v-model="item.endValue"
                                                class="endvalue-input"
                                                style="width: calc(100% - 14px); height: 30px"
                                                @blur="changeAlertStatus"
                                            />
                                        </div>
                                    </div>
                                    <slot
                                        name="alerValueSlot"
                                        :item="item"
                                        :index="index"
                                        :changeConfigVal="changeConfigVal"
                                    ></slot>
                                    <iconConfig
                                        v-if="!noUpload && NoAlarmContent"
                                        class="ml-10px"
                                        noSetSize
                                        noUrlType
                                        :defaultConfig="{
                                            iconWidth: 32,
                                            iconHeight: 32,
                                            url: item.img
                                        }"
                                        @configChange="setUrl(index, $event)"
                                    />

                                    <el-icon
                                        v-if="config.alertList.length > 1"
                                        class="delete-icon"
                                        style="
                                            width: 17px;
                                            height: 17px;
                                            margin-left: 10px;
                                            cursor: pointer;
                                        "
                                        @click="
                                            config.alertList.splice(index, 1), changeAlertStatus()
                                        "
                                    >
                                        <img :src="iconDelete" alt="" />
                                    </el-icon>
                                </div>
                                <div
                                    v-if="item.isExpand && (colorList?.length || !NoAlarmContent)"
                                    class="title-box overflow-auto"
                                >
                                    <div v-if="!NoAlarmContent" style="display: flex; width: 100%">
                                        <el-input
                                            v-model="item.title"
                                            style="min-width: 120px; flex: 1; height: 32px"
                                            :placeholder="$t('alarmContent')"
                                            @blur="changeAlertStatus()"
                                        />
                                        <slot
                                            name="alerContentSlot"
                                            :item="item"
                                            :index="index"
                                            :changeConfigVal="changeConfigVal"
                                        ></slot>
                                        <iconConfig
                                            v-if="!noUpload"
                                            class="ml-10px"
                                            noSetSize
                                            noUrlType
                                            :defaultConfig="{
                                                iconWidth: 32,
                                                iconHeight: 32,
                                                url: item.img
                                            }"
                                            @configChange="setUrl(index, $event)"
                                        />
                                    </div>
                                    <div
                                        style="
                                            display: flex;
                                            align-items: center;
                                            width: 100%;
                                            margin-top: 6px;
                                        "
                                    >
                                        <div
                                            v-for="colorItem in colorList"
                                            :key="colorItem.colorKey"
                                            class="color-box"
                                        >
                                            <colorPicker
                                                v-model="item[colorItem.colorKey]"
                                                size="small"
                                                @change="changeAlertStatus"
                                            />
                                            <span style="margin-left: 8px">{{
                                                $t(colorItem.titleKey)
                                            }}</span>
                                        </div>
                                        <el-checkbox
                                            v-if="!hideUnit"
                                            v-model="item.isUnit"
                                            :label="$t('unit')"
                                            @change="changeAlertStatus"
                                        />
                                    </div>
                                    <slot
                                        :item="item"
                                        :index="index"
                                        :changeConfigVal="changeConfigVal"
                                    ></slot>
                                </div>
                            </div>
                        </div>
                    </div>
                    <slot
                        name="last"
                        :addAlertSet="addAlertSet"
                        :index="index"
                        :alertList="config.alertList"
                        :deleteAlert="deleteAlert"
                    ></slot>
                </div>
            </div>
        </base-item>
    </div>
</template>

<script setup lang="ts">
import colorPicker from '@/wc-vue-grid-style-sider/components/colorPicker.vue'
import openBase from './openBase.vue'
import baseItem from './baseItem.vue'
import addIcon from '@/components/icons/add.svg'
import iconDelete from '@/components/icons/icon-delete.svg'
import comeIcon from '@/components/icons/come.svg'
import { ref } from 'vue'
import { ElIcon, ElSelect, ElOption, ElInput, ElCheckbox } from 'element-plus'
import { ArrowDownBold, ArrowRightBold } from '@element-plus/icons-vue'

import { AlertSetType } from '@/types'
import useTranslate from '@/hook/useTranslate'
import { cloneDeep, debounce } from 'lodash'
import iconConfig from '../imgTextOptions/iconConfig.vue'
const { $t } = useTranslate()
const limitList = [
    {
        value: '≠',
        label: '≠'
    },
    {
        value: '=',
        label: '='
    },
    {
        value: '≤',
        label: '≤'
    },
    {
        value: '≥',
        label: '≥'
    },
    {
        value: '⊇',
        label: '⊇'
    },
    {
        value: '⊄',
        label: '⊄'
    }
]
const isInterval = key => ['⊄', '⊇'].includes(key)

const prop = defineProps<
    AlertSetType & {
        sendColorList?: {
            titleKey: string
            colorKey: string
        }[]
        // 无需unit的复选框
        hideUnit?: boolean
        // 无需上传图标
        noUpload?: boolean
        // 无需警报内容
        NoAlarmContent?: boolean
        // 标题
        titleKey?: string
        // 无需标题
        NoTitleRequired?: boolean
    }
>()
const colorList = ref(
    prop.sendColorList || [
        {
            titleKey: 'title',
            colorKey: 'titleColor'
        },
        {
            titleKey: 'value',
            colorKey: 'color'
        },
        {
            titleKey: 'unit',
            colorKey: 'unitColor'
        }
    ]
)
const baseAlert = {
    limit: '≠',
    value: '',
    endValue: '',
    title: '',
    img: '',
    isExpand: true,
    isUnit: true
}
colorList.value.forEach(element => {
    baseAlert[element.colorKey] = ''
})
const config = ref<AlertSetType>({
    alertSetting: prop.alertSetting || false,
    alertList: cloneDeep(prop.alertList) || [JSON.parse(JSON.stringify(baseAlert))]
})
const changeAlertSetting = () => {
    changeAlertStatus()
    if (config.value.alertSetting && !config.value.alertList.length) {
        addAlertSet()
    }
}
const addAlertSet = () => {
    config.value.alertList?.push(JSON.parse(JSON.stringify(baseAlert)))
}
const deleteAlert = index => {
    config.value.alertList.splice(index, 1), changeAlertStatus()
}
const setUrl = (uploadIndex, res) => {
    config.value!.alertList![uploadIndex as number].img = res.url
    changeAlertStatus()
}
const changeAlertStatus = debounce(() => {
    emit('changeAlertSet', { ...config.value })
}, 300)
const changeConfigVal = (setConfig, index) => {
    const list = config.value.alertList
    list[index] = {
        ...list[index],
        ...setConfig
    }
    config.value.alertList = list

    changeAlertStatus()
}
defineExpose({
    addAlertSet
})
interface Emits {
    (e: 'changeAlertSet', value: AlertSetType): void
}
const emit = defineEmits<Emits>()
</script>
<style lang="scss">
.alert .el-select {
    min-width: auto;
}
.alert .el-select__wrapper {
    padding-right: 4px;
    padding-left: 12px;
}
.title-tips .el-select .el-select__suffix {
    display: none;
}
.alertInput .el-input__wrapper {
    box-sizing: border-box;
}
.limitInput .el-input__wrapper {
    padding-right: 95px;
}
.limt-end .el-input__wrapper {
    width: 100%;
    padding-right: 0;
}
.endvalue-input .el-input__wrapper {
    box-shadow: none;
}
.limit-select {
    overflow: hidden;
}
.limit-select .el-select__wrapper {
    padding: 0 !important;
}
.limit-select .el-select__selected-item {
    display: flex;
    justify-content: center;
    padding-bottom: 2px;
}
.alert-box {
    flex: 1;
    display: flex;
    background: #ffffff;
    border-radius: 6px;
    border: 1px solid #e2e4f0;
    flex-direction: column;
    margin-top: 10px;
    padding: 10px 0;
    padding-right: 18px;
    overflow: auto;
    &-area {
        display: flex;
        > p {
            width: 18px;
            height: 18px;
            margin-left: 4px;
        }
        .area {
            &-title {
                flex: 1;
                display: flex;
                flex-direction: column;
                > div {
                    display: flex;
                    &.title {
                        &-tips {
                            align-items: center;
                        }
                        &-box {
                            margin-top: 6px;
                            background: #f6f6f6;
                            border-radius: 8px;
                            padding: 8px 10px;
                            flex-direction: column;
                            .color-box {
                                height: 34px;
                                background: #ffffff;
                                border-radius: 6px;
                                border: 1px solid #e2e4f0;
                                display: flex;
                                align-items: center;
                                padding: 0 10px;
                                margin-right: 6px;
                            }
                        }
                    }
                }
            }
        }
    }
}
</style>
