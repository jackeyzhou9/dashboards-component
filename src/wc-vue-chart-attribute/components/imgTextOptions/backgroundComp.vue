<template>
    <el-collapse-item name="background">
        <template #title>
            <span>{{ $t('background') }}</span>
            <div class="flex-1 flex justify-end p-r-10px">
                <i
                    class="iconfont cursor-pointer"
                    :class="{
                        'icon-xianshi1': !configObj?.bgHide,
                        'icon-guanbi1': configObj?.bgHide
                    }"
                    @click.stop="(configObj.bgHide = !configObj?.bgHide), emitConfigChange()"
                ></i>
            </div>
        </template>
        <div class="m-t-12px">
            <div
                class="w-136px h-98px bg-[#FFFFFF] rounded-[6px] border-1px border-solid border-[#E2E4F0] flex justify-center items-center cursor-pointer [&:hover]-op-50 relative"
                @click="openUploadBg"
            >
                <template v-if="showUrl">
                    <img :src="showUrl" class="max-h-98px max-w-100%" ref="backgroundImage" />
                    <i
                        class="iconfont icon-a-shibai1 absolute right--8px top--15px color-#BEBEBE"
                        @click.stop="deleteUploadBg"
                    ></i>
                    <div
                        class="w100% h100% absolute l-0 t-0 flex justify-center items-center bg-#fff op-50"
                        v-if="!configObj.url"
                    >
                        <img
                            src="@/wc-vue-chart-config/src/components/icons/loading.gif"
                            class="w20px h20px"
                        />
                    </div>
                </template>
                <span v-else>{{ $t('uploadBackground') }}</span>
            </div>
            <input
                class="hidden"
                type="file"
                accept="image/jpeg, image/png, image/svg,image/svg+xml,image/gif"
                ref="backgroundControl"
                @change="myUploadBg"
            />
        </div>
        <div class="flex">
            <base-item titleKey="backgroundColor" class="m-r-18px">
                <colorPicker v-model="configObj.bgColor" @change="emitConfigChange" />
            </base-item>
            <base-item v-if="showUrl" titleKey="imageAdaptationMode">
                <el-segmented
                    v-model="configObj.layout"
                    :options="layoutList"
                    @change="emitConfigChange"
                />
            </base-item>
        </div>

        <!-- 警戒 -->
        <base-item titleKey="alertSetting">
            <div style="display: flex; align-items: center">
                <open-base
                    v-model="configObj.bgAlert"
                    openType="open"
                    @configChange="emitConfigChange"
                ></open-base>
                <div
                    v-if="configObj.bgAlert"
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
                    @click="addBgAlertSet"
                >
                    <img :src="addIcon" alt="" />
                </div>
            </div>
            <!-- 警报 -->
            <div
                v-for="(bgItem, bgIndex) in configObj.bgAlertList"
                :key="bgItem.uuid"
                class="bg-[#F6F6F6] rounded-[6px] p-10px m-t-10px"
            >
                <div class="flex items-center">
                    <p
                        @click="bgItem.isExpand = !bgItem.isExpand"
                        style="display: flex; align-items: center; justify-content: cneter"
                        class="m-b-0px m-r-10px cursor-pointer"
                    >
                        <el-icon size="10">
                            <ArrowRightBold v-if="bgItem.isExpand" />
                            <ArrowDownBold v-else />
                        </el-icon>
                    </p>
                    <!-- 选择数据 -->
                    <el-select
                        v-model="bgItem.dataSoure"
                        class="flex-1"
                        :placeholder="$t('pleaseSelectData')"
                    >
                        <el-option
                            v-for="item in prop.soureList"
                            :key="item.value"
                            :label="item.label"
                            :value="item.value"
                        />
                    </el-select>
                    <el-icon
                        style="width: 17px; height: 17px; margin-left: 10px; cursor: pointer"
                        @click="configObj.bgAlertList.splice(bgIndex, 1), emitConfigChange()"
                    >
                        <img :src="iconDelete" alt="" />
                    </el-icon>
                </div>
                <div v-if="!bgItem.isExpand" class="bg-alert p-l-20px flex items-center">
                    <alert-set
                        ref="alertSetRef"
                        class="flex-1"
                        NoTitleRequired
                        :alertSetting="true"
                        :alertList="bgItem.alertList"
                        :sendColorList="[]"
                        :hideUnit="true"
                        :NoAlarmContent="true"
                        @changeAlertSet="changeAlertSet($event, bgItem)"
                    >
                        <template #alerValueSlot="{ item, changeConfigVal }">
                            <colorPicker
                                v-model="item.color"
                                class="m-l-10px"
                                @change="changeConfigVal"
                            />
                        </template>
                        <template #last="{ addAlertSet, deleteAlert, index, alertList }">
                            <div class="flex m-t-6px">
                                <i
                                    v-if="alertList.length > 1"
                                    class="iconfont icon-a-bianzu4 m-l-6px cursor-pointer"
                                    @click="deleteAlert(index)"
                                ></i>
                                <i
                                    class="iconfont icon-tianjia1 m-l-6px color-#4166FF cursor-pointer"
                                    @click="addAlertSet"
                                ></i>
                            </div>
                        </template>
                    </alert-set>
                </div>
            </div>
        </base-item>
    </el-collapse-item>
</template>

<script setup lang="ts">
import { inject, nextTick, ref } from 'vue'
import { ElCollapseItem } from 'element-plus'
import useTranslate from '@/hook/useTranslate'
import baseItem from '../general/baseItem.vue'
import openBase from '../general/openBase.vue'
import { bcLayoutDefault } from '@plugin/defaultDefine'
import alertSet from '../general/alertSet.vue'
import colorPicker from '@/wc-vue-grid-style-sider/components/colorPicker.vue'
import iconDelete from '@/components/icons/icon-delete.svg'
import addIcon from '@/components/icons/add.svg'
import { ComBackGrounType, setBackground } from './uploadImg'
import { cloneDeep } from 'lodash'
import { ElIcon, ElSelect, ElOption } from 'element-plus'
import { ArrowDownBold, ArrowRightBold } from '@element-plus/icons-vue'
import { v4 as uuidV4 } from 'uuid'
import { SoureType } from './index.vue'
const { $t } = useTranslate()
interface Props {
    defaultConfig?: Partial<BgType>
    soureList: SoureType[]
}
const prop = defineProps<Props>()
export interface BgType {
    bgHide: boolean
    url: string
    layout: string
    bgColor: string
    bgAlert: boolean
    bgAlertList: {
        uuid: string
        isExpand?: boolean
        dataSoure: string
        alertList: any[]
    }[]
}
const configObj = ref<BgType>({
    bgColor: prop.defaultConfig?.bgColor ?? null,
    bgHide: prop.defaultConfig?.bgHide ?? false,
    url: prop.defaultConfig?.url ?? '',
    layout: prop.defaultConfig?.layout ?? bcLayoutDefault,
    bgAlertList:
        prop.defaultConfig?.bgAlertList?.map(ele => ({
            ...ele,
            isExpand: false
        })) ?? [],
    bgAlert: prop.defaultConfig?.bgAlert ?? false
})
const showUrl = ref(configObj.value.url)
const layoutList: {
    label: string
    value: string
}[] = [
    { value: 'contain', label: $t('adaptive') },
    { value: 'fill', label: $t('stretch') },
    { value: 'cover', label: $t('tailor') },
    { value: 'none', label: $t('none') }
]
const backgroundControl = ref()
const openUploadBg = () => {
    backgroundControl.value && backgroundControl.value.click()
}
let uploadId = ''
const headerObj = inject<any>('headerObj')
const myUploadBg = e => {
    setBackground(e, headerObj, (background: ComBackGrounType, uploadUUid: string) => {
        if (background.isLoading) {
            uploadId = uploadUUid
            showUrl.value = background.url
            configObj.value.url = ''
        } else if (uploadId === uploadUUid) {
            configObj.value.url = background.url
            emitConfigChange()
        }
    })
}
const deleteUploadBg = () => {
    // 清空input的选择文件
    if (backgroundControl.value) {
        backgroundControl.value.value = ''
    }
    configObj.value.url = ''
    showUrl.value = ''
    emitConfigChange()
}
const alertSetRef = ref()
const addBgAlertSet = async () => {
    configObj.value.bgAlertList.push({
        uuid: uuidV4(),
        isExpand: false,
        dataSoure: '',
        alertList: []
    })
    await nextTick()
    if (alertSetRef?.value?.length) {
        alertSetRef.value[alertSetRef.value.length - 1].addAlertSet()
    }
}
const changeAlertSet = (obj, item) => {
    item.alertList = cloneDeep(obj.alertList)
    emitConfigChange()
}
interface Emits {
    (e: 'configChange', value: BgType): void
}
const emit = defineEmits<Emits>()
const emitConfigChange = () => {
    emit('configChange', cloneDeep(configObj.value))
}
</script>
<style scoped lang="scss">
.bg-alert {
    &:deep(.out-alert-box) {
        display: flex;
        align-items: center;
    }
    &:deep(.common-head) {
        margin-top: 0px;
    }
    &:deep(.alert-box) {
        border: none;
        .delete-icon {
            display: none;
        }
        & > .alert-box-area {
            padding-left: 16px;
            > p {
                display: none !important;
            }
        }
    }
}
</style>
