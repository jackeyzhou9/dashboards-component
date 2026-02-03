<template>
    <div>
        <div
            class="flex items-center"
            :title="
                configObj.urlType === IMG_URL_TYPE_CONSTANT.dataSource
                    ? `${$t('dataSource')}：${configObj.url}`
                    : ''
            "
        >
            <!-- 上传图片 -->
            <div
                class="w-50px h-50px bg-[#FFFFFF] rounded-[6px] border-1px border-solid border-[#E2E4F0] flex justify-center items-center cursor-pointer [&:hover]-op-50 relative"
                :style="{
                    width: `${noSetSize ? prop.defaultConfig?.iconWidth : 50}px`,
                    height: `${noSetSize ? prop.defaultConfig?.iconHeight : 50}px`
                }"
                @click="openUploadModal"
            >
                <template v-if="configObj.url">
                    <img
                        :src="
                            configObj.urlType === IMG_URL_TYPE_CONSTANT.dataSource
                                ? diagramDatasource
                                : configObj.url
                        "
                        class="max-h-100% max-w-100%"
                        ref="backgroundImage"
                    />
                    <i
                        class="iconfont icon-a-shibai1 absolute right--8px top--10px color-#BEBEBE text-12px"
                        @click.stop="deleteUploadBg"
                    ></i>
                </template>
                <i v-else class="iconfont icon-shangchuantupian color-#4166FF"></i>
            </div>
            <input
                class="hidden"
                type="file"
                accept="image/jpeg, image/png, image/svg,image/svg+xml,image/gif"
                ref="backgroundControl"
                @change="myUploadBg"
            />
        </div>

        <!-- 设置图标size大小 -->
        <base-item v-if="!noSetSize" titleKey="iconSize">
            <div style="display: flex; align-items: center">
                <div style="display: flex; align-items: center; flex: 1">
                    <span class="mr-10px">{{ $t('width') }}</span>
                    <el-input-number
                        v-model="configObj.iconWidth"
                        controls-position="right"
                        style="width: auto; flex: 1"
                        :min="1"
                        :max="1000"
                        @change="emitConfigChange"
                    />
                </div>
                <div style="display: flex; align-items: center; flex: 1; margin-left: 8px">
                    <span class="mr-10px">{{ $t('height') }}</span>
                    <el-input-number
                        v-model="configObj.iconHeight"
                        controls-position="right"
                        style="width: auto; flex: 1"
                        :min="1"
                        :max="1000"
                        @change="emitConfigChange"
                    />
                </div>
            </div>
        </base-item>

        <!-- 打开上传组件  -->
        <a-modal v-model:open="openUpload" width="616px" @cancel="closeUploadModal">
            <template #title>
                <Separate :title="$t('uploadIcon', true)" :notButtomLine="true" />
            </template>
            <div class="p-x-110px h190px flex flex-col p-y-20px">
                <el-form label-width="60px">
                    <el-form-item>
                        <template #label>
                            <span class="text-12px">{{ $t('uploadType') }}</span>
                        </template>

                        <el-select
                            v-model="modalUrlType"
                            class="flex-1"
                            :placeholder="$t('pleaseSelectData')"
                            @change="changeUrlType()"
                        >
                            <el-option
                                v-for="item in urlTypeList"
                                :key="item.value"
                                :label="item.label"
                                :value="item.value"
                            />
                        </el-select>
                    </el-form-item>
                    <el-form-item v-if="modalUrlType === IMG_URL_TYPE_CONSTANT.url">
                        <template #label>
                            <span class="text-12px">Url</span>
                        </template>
                        <el-input
                            class="flex-1"
                            v-model="modalUploadUrl"
                            :placeholder="$t('pleaseEnter') + 'url'"
                            @change="emitConfigChange()"
                        ></el-input>
                    </el-form-item>
                    <el-form-item v-else-if="modalUrlType === IMG_URL_TYPE_CONSTANT.dataSource">
                        <template #label>
                            <span class="text-12px">{{ $t('selectDataSource') }}</span>
                        </template>
                        <el-select
                            v-model="modalUploadUrl"
                            class="flex-1"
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
                    </el-form-item>
                    <el-form-item v-else>
                        <template #label>
                            <span class="text-12px">{{ $t('selectIamage') }}</span>
                        </template>
                        <div
                            class="w100% h88px bg-[#FAFBFE] rounded-[6px] border-1px border-dashed border-[#E2E4F0] flex justify-center items-center cursor-pointer [&:hover]-op-50 relative"
                            @click="openUploadBg"
                        >
                            <template v-if="modalShowImg">
                                <img
                                    :src="modalShowImg"
                                    class="max-h-100% max-w-100%"
                                    ref="backgroundImage"
                                />
                                <i
                                    class="iconfont icon-a-shibai1 absolute right--8px z-2 top--18px color-#BEBEBE text-12px"
                                    @click.stop="deleteModalUrl"
                                ></i>
                                <div
                                    v-if="!modalUploadUrl"
                                    class="w100% h100% absolute l-0 t-0 flex justify-center items-center bg-#fff op-50"
                                >
                                    <img
                                        src="@/wc-vue-chart-config/src/components/icons/loading.gif"
                                        class="w15px h15px"
                                    />
                                </div>
                            </template>
                            <div v-else class="flex flex-col items-center mt-[-10px]">
                                <i class="iconfont icon-shangchuantupian color-#4166FF"></i>
                                <span class="text-12px lh-12px">{{
                                    $t('clickToUploadAnImage')
                                }}</span>
                            </div>
                        </div>
                    </el-form-item>
                </el-form>
            </div>
            <template #footer>
                <a-button @click="closeUploadModal">{{ $t('cancel') }}</a-button>
                <a-button type="primary" :disabled="!modalUploadUrl" @click="confirmUpload">{{
                    $t('confirm')
                }}</a-button>
            </template>
        </a-modal>
    </div>
</template>

<script setup lang="ts">
import { inject, ref, watch } from 'vue'
import { ComBackGrounType, setBackground } from './uploadImg'
import { ImgAndText_IconSize } from '@plugin/defaultDefine'
import baseItem from '../general/baseItem.vue'
import { cloneDeep, debounce } from 'lodash'
import { SoureType } from './index.vue'
import useTranslate from '@/hook/useTranslate'
import { IMG_URL_TYPE_CONSTANT } from '@/types'
import Separate from '@/adapters/Separate.vue'
import diagramDatasource from '@/wc-vue-chart-attribute/components/icon/diagramDatasource.svg'
import { ElMessageBox } from 'element-plus'
const { $t } = useTranslate()
const backgroundControl = ref()
interface PropsType {
    defaultConfig?: IconConfigType
    // 无需设置图片尺寸
    noSetSize?: boolean
    soureList?: SoureType[]
}
const prop = defineProps<PropsType>()
export type IconConfigType = {
    url: string
    iconWidth: number
    iconHeight: number
    urlType?: string
}

const urlTypeList = ref([])
watch(
    () => prop.soureList,
    () => {
        urlTypeList.value = [
            {
                value: IMG_URL_TYPE_CONSTANT.upload,
                label: $t('localUpload')
            },
            {
                value: IMG_URL_TYPE_CONSTANT.url,
                label: 'url'
            },
            {
                value: IMG_URL_TYPE_CONSTANT.dataSource,
                label: $t('data'),
                hide: !prop?.soureList
            }
        ].filter(ele => !ele?.hide)
    },
    {
        immediate: true
    }
)
const configObj = ref<IconConfigType>({
    iconWidth: prop.defaultConfig?.iconWidth ?? ImgAndText_IconSize,
    iconHeight: prop.defaultConfig?.iconHeight ?? ImgAndText_IconSize,
    url: prop.defaultConfig?.url ?? '',
    urlType: prop.defaultConfig?.urlType ?? IMG_URL_TYPE_CONSTANT.upload
})
const openUploadBg = () => {
    backgroundControl.value && backgroundControl.value.click()
}
const headerObj = inject<any>('headerObj')

let uploadId = ''

const myUploadBg = e => {
    setBackground(e, headerObj, (background: ComBackGrounType, uploadUUid: string) => {
        if (background.isLoading) {
            uploadId = uploadUUid
            modalShowImg.value = background.url
            modalUploadUrl.value = ''
        } else if (uploadId === uploadUUid) {
            modalUploadUrl.value = background.url
        }
    })
}

const deleteUploadBg = () => {
    // 清空input的选择文件
    if (backgroundControl.value) {
        backgroundControl.value.value = ''
    }
    configObj.value.url = ''
    emitConfigChange()
}
const modalShowImg = ref('')
const modalUploadUrl = ref('')
const modalUrlType = ref('')
const deleteModalUrl = () => {
    // 清空input的选择文件
    if (backgroundControl.value) {
        backgroundControl.value.value = ''
    }
    modalUploadUrl.value = ''
    modalUrlType.value = ''
}
const openUploadModal = () => {
    modalUrlType.value = configObj.value.urlType
    modalUploadUrl.value = configObj.value.url
    modalShowImg.value = configObj.value.url
    openUpload.value = true
}
const changeUrlType = () => {
    modalUploadUrl.value = ''
    modalShowImg.value = ''
    uploadId = ''
}
const closeUploadModal = () => {
    if (modalUploadUrl.value && modalUploadUrl.value !== configObj.value.url) {
        ElMessageBox.confirm($t('contentNotSavedDoYouWantToCancelSave'), $t('warning'), {
            confirmButtonText: $t('confirm'),
            cancelButtonText: $t('cancel'),
            type: 'warning'
        }).then(_ => {
            openUpload.value = false
        })
        return
    }
    openUpload.value = false
}
const confirmUpload = () => {
    configObj.value.url = modalUploadUrl.value
    configObj.value.urlType = modalUrlType.value
    emitConfigChange()
    openUpload.value = false
}
const openUpload = ref(false)
interface Emits {
    (e: 'configChange', value: IconConfigType): void
}
const emit = defineEmits<Emits>()
const emitConfigChange = debounce(() => {
    emit('configChange', cloneDeep(configObj.value))
}, 300)
</script>
<style scoped lang="scss">
.my-radio-group {
    &:deep(label) {
        margin-right: 30px;
        span {
            padding-inline-end: 0;
        }
    }
}
</style>
