<template>
    <div ref="rootElement">
        <baseItem titleKey="statusType">
            <div class="pie-type" style="overflow: auto">
                <el-segmented
                    v-model="config.statusType"
                    :options="gaugeTypeList"
                    @change="emitConfigChange"
                >
                    <template #default="{ item: { value } }">
                        <div class="status-common" :class="getStatusclass(value)">
                            <div>
                                <img
                                    v-if="!['noImg', 'onlyValue'].includes(value)"
                                    :src="statusDefaultIcon"
                                    alt=""
                                />
                                <p>
                                    <span
                                        v-if="!['noName', 'onlyValue'].includes(value)"
                                        class="status-name"
                                        >Name</span
                                    >
                                    <span class="status-value">Value</span>
                                </p>
                            </div>
                        </div>
                    </template>
                </el-segmented>
            </div>
        </baseItem>
        <baseItem titleKey="justification">
            <el-segmented
                v-model="config.justifyContent"
                :options="justificationList"
                @change="emitConfigChange"
            />
        </baseItem>
        <base-item titleKey="textAreaProportion">
            <div style="display: flex; align-items: center">
                <el-input-number
                    v-model="config.statusTextSize"
                    controls-position="right"
                    style="width: 135px"
                    :min="1"
                    :max="100"
                    :disabled="config.textAaption"
                    @change="emitConfigChange"
                />
                <el-checkbox
                    v-model="config.textAaption"
                    :label="$t('selfDdaption')"
                    style="margin-left: 10px"
                    @change="emitConfigChange"
                />
            </div>
        </base-item>
        <base-item titleKey="graphic">
            <div class="flex">
                <div>
                    <span class="mr6px">{{ $t('roundedCorners') }} </span>
                    <el-input-number
                        v-model="config.bgRadius"
                        controls-position="right"
                        style="width: 135px"
                        :min="0"
                        :max="100"
                        @change="emitConfigChange"
                    />
                </div>
                <div class="ml20px">
                    <span class="mr6px">{{ $t('background') }}</span>
                    <colorPicker v-model="config.bgColor" @change="emitConfigChange" />
                </div>
            </div>
        </base-item>
        <upload-img :img="config.statusIcon || ''" @uploadImg="getImg" />
    </div>
</template>

<script setup lang="ts">
import { ElSegmented } from 'element-plus'
import { StatusCustomType } from '@/types'
import { ref } from 'vue'
import {
    statusTypeDefault,
    justifyContentDefault,
    statusBgRadiusDefault,
    getJustificationList,
    StatusTextSizeDefault
} from "@/defaultDefine"
import '@/statusCss.css'
import statusDefaultIcon from '@/components/icons/statusDefault.svg'
import baseItem from './baseItem.vue'
import uploadImg from './uploadImg.vue'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()
import colorPicker from '@/wc-vue-grid-style-sider/components/colorPicker.vue'
interface Emits {
    (e: 'changeStatusType', value: StatusCustomType): void
}
const prop = defineProps<StatusCustomType>()
const config = ref<StatusCustomType>({
    statusType: prop.statusType || statusTypeDefault,
    statusIcon: prop.statusIcon || '',
    justifyContent: prop.justifyContent || justifyContentDefault,
    bgRadius: prop.bgRadius || statusBgRadiusDefault,
    bgColor: prop.bgColor ?? '',
    statusTextSize: prop.statusTextSize ?? StatusTextSizeDefault,
    textAaption: prop.textAaption ?? true
})
const gaugeTypeList = [
    {
        value: 'base',
        label: 'base'
    },
    {
        value: 'vertical',
        label: 'vertical'
    },
    {
        value: 'whiteVertical',
        label: 'whiteVertical'
    },
    {
        value: 'baseDeep',
        label: 'baseDeep'
    },
    {
        value: 'noName',
        label: 'noName'
    },
    {
        value: 'noImg',
        label: 'noImg'
    },
    {
        value: 'onlyValue',
        label: 'onlyValue'
    }
]
const justificationList = getJustificationList($t)
const emit = defineEmits<Emits>()
const emitConfigChange = () => {
    emit('changeStatusType', config.value)
}
const getImg = img => {
    config.value.statusIcon = img
    emitConfigChange()
}
const getStatusclass = key => {
    let className = ''
    switch (key) {
        case 'base':
        case 'noImg':
            className = 'status-common--base'
            break
        case 'vertical':
            className = 'status-common--column'
            break
        case 'whiteVertical':
            className = 'status-common--column status-common--white'
            break
        case 'baseDeep':
            className = 'status-common--base status-common--baseDeep'
            break
    }
    return className
}
</script>
<style scoped>
.status-common {
    width: 116px;
    height: 116px;
    background: #f6f6f6;
}
.status-common > div > img {
    width: 40%;
}
</style>
