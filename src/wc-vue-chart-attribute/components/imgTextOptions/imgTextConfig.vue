<template>
    <el-collapse-item :title="$t('graphicAndTextConfiguration')" name="graphicAndTextConfiguration">
        <div class="flex w-[100%] p-r-10px m-y-14px">
            <a-button
                v-for="item in addBtnsList"
                :key="item.iconClass"
                class="flex-1"
                :class="item?.boxClass ?? ''"
                type="primary"
                @click="addConfig(item)"
            >
                <p>
                    <i class="iconfont text-12px m-r-8px" :class="item.iconClass"></i>
                    <span>{{ item.label }}</span>
                </p>
            </a-button>
        </div>
        <VueDraggable
            v-model="configList"
            ref="el"
            :animation="150"
            :scroll="true"
            :scrollSensitivity="100"
            ghostClass="ghost"
            handle=".drag"
            @update="emitConfigChange"
        >
            <div
                v-for="(item, index) in configList"
                :key="item.uuid"
                class="w-100% bg-[#F6F6F6] drag rounded-[6px] p-y-16px p-x-10px mb-12px"
            >
                <!-- 标题头 -->
                <div
                    class="h-30px flex items-center cursor-pointer"
                    @click.stop="item.isFold = !item.isFold"
                >
                    <i
                        class="iconfont icon-xialajian"
                        :class="{
                            'rotate--90': item.isFold
                        }"
                    ></i>
                    <span class="flex-1 text-14px font-500 m-l-6px">{{ $t(item.titleKey) }}</span>
                    <i
                        class="iconfont icon-shanchu m-r-6px cursor-pointer"
                        @click.stop="deleteConfig(index)"
                    ></i>
                    <i
                        class="iconfont cursor-pointer"
                        :class="{
                            'icon-yincang': !item.isShow,
                            'icon-xianshi': item.isShow
                        }"
                        @click.stop="(item.isShow = !item.isShow), emitConfigChange()"
                    ></i>
                </div>
                <template v-if="!item.isFold">
                    <!-- 选择数据 -->
                    <el-select
                        v-model="item.dataSoure"
                        class="m-y-10px"
                        :placeholder="$t('pleaseSelectData')"
                        @change="emitConfigChange()"
                    >
                        <el-option
                            v-for="item in prop.soureList"
                            :key="item.value"
                            :label="item.label"
                            :value="item.value"
                        />
                    </el-select>

                    <!-- 图/文 -->
                    <div
                        v-for="(styleItem, styleIndex) in item.styleList"
                        :key="item.uuid + styleItem.type"
                        class="bg-[#fff] rounded-[6px] p-y-14px p-x-10px m-b-10px overflow-auto"
                    >
                        <!-- 标题 -->
                        <p class="text-12px font-500">
                            {{ styleItem.type === 'img' ? $t('icon') : $t('text') }}
                        </p>
                        <!-- 图标的单独配置 -->
                        <iconConfig
                            v-if="styleItem.type === 'img'"
                            :soureList="soureList"
                            :defaultConfig="styleItem"
                            @configChange="configChange($event, item, styleIndex)"
                        />

                        <!-- 文本的单独配置 -->
                        <textConfig
                            v-else
                            :defaultConfig="styleItem"
                            @configChange="configChange($event, item, styleIndex)"
                        />

                        <!-- 对齐通用配置 -->
                        <alignment
                            :defaultConfig="styleItem"
                            @configChange="configChange($event, item, styleIndex)"
                        />
                    </div>

                    <!-- 警报 -->
                    <alert-set
                        titleKey="alertSetting"
                        :alertSetting="item.alertSetting"
                        :alertList="item.alertList"
                        :noUpload="item.type === 'text'"
                        :sendColorList="[]"
                        :hideUnit="true"
                        :NoAlarmContent="item.type === 'img'"
                        style="margin-top: 10px"
                        @changeAlertSet="changeAlertSet($event, item)"
                    >
                        <template #alerContentSlot="{ item, changeConfigVal }">
                            <colorPicker
                                v-model="item.color"
                                class="m-l-10px"
                                @change="changeConfigVal"
                            />
                        </template>
                    </alert-set>
                </template>
            </div>
        </VueDraggable>
    </el-collapse-item>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import useTranslate from '@/hook/useTranslate'
import alignment, { AlignmentConfigType } from './alignment.vue'
import iconConfig, { IconConfigType } from './iconConfig.vue'
import textConfig, { TextConfigType } from './textConfig.vue'
import alertSet from '../general/alertSet.vue'
import colorPicker from '@/wc-vue-grid-style-sider/components/colorPicker.vue'
import { v4 as uuidV4 } from 'uuid'
import { cloneDeep } from 'lodash'
import { SoureType } from './index.vue'
import { VueDraggable } from 'vue-draggable-plus'
const { $t } = useTranslate()
interface Props {
    defaultConfig?: Img_Text_Config_Type[]
    soureList: SoureType[]
}
const prop = defineProps<Props>()

const getBaseConfig = () => {
    return {
        alertSetting: false,
        alertList: [],
        uuid: uuidV4(),
        isShow: true,
        dataSoure: ''
    }
}
// 添加类型图标数组
const addBtnsList = ref([
    {
        label: $t('imagesAndText'),
        iconClass: 'icon-tubiaopeizhi-tianjiatuwen',
        baseConfig: {
            ...getBaseConfig(),
            type: 'imgAndText',
            titleKey: 'imagesAndText',
            styleList: [
                {
                    type: 'img'
                },
                {
                    type: 'text'
                }
            ]
        }
    },
    {
        label: $t('text'),
        iconClass: 'icon-tubiaopeizhi-tianjiawenzi',
        boxClass: 'm-x-12px',
        baseConfig: {
            ...getBaseConfig(),
            type: 'text',
            titleKey: 'text',
            styleList: [
                {
                    type: 'text'
                }
            ]
        }
    },
    {
        label: $t('picture'),
        iconClass: 'icon-shangchuantupian',
        baseConfig: {
            ...getBaseConfig(),
            type: 'img',
            titleKey: 'picture',
            styleList: [
                {
                    type: 'img'
                }
            ]
        }
    }
])
export type StyleListType = IconConfigType &
    TextConfigType &
    AlignmentConfigType & {
        type: string
    }
export interface Img_Text_Config_Type {
    type: string
    titleKey: string
    alertSetting: boolean
    alertList: any[]
    uuid: string
    isShow: boolean
    dataSoure: string
    isFold?: boolean
    styleList: StyleListType[]
}
const configList = ref<Img_Text_Config_Type[]>(prop?.defaultConfig ?? [])
// 添加配置页面才有的数据
const formatCurPage = () => {
    configList.value = configList.value.map(ele => ({
        ...ele,
        isFold: false
    }))
}
formatCurPage()
const deleteConfig = index => {
    configList.value.splice(index, 1)
    emitConfigChange()
}
const changeAlertSet = (alerObj, item) => {
    item.alertSetting = alerObj.alertSetting
    item.alertList = alerObj.alertList
    emitConfigChange()
}

const configChange = (config, item, styleIndex) => {
    item.styleList[styleIndex] = {
        ...item.styleList[styleIndex],
        ...config
    }
    emitConfigChange()
}
interface Emits {
    (e: 'configChange', value: any): void
}
const emit = defineEmits<Emits>()
const emitConfigChange = () => {
    emit('configChange', cloneDeep(configList.value))
}
// 添加组件
const addConfig = item => {
    configList.value.push(cloneDeep(item.baseConfig))
}
</script>
<style scoped lang="scss"></style>
