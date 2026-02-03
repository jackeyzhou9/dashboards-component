<template>
    <div v-if="curTableKey" class="table-config flex flex-col h100%">
        <div class="flex items-center relative">
            <span class="text-12px w68px">展示类型</span>
            <el-radio-group v-model="type">
                <el-radio :value="TypeName.Text">{{ in18Key[TypeName.Text] }}</el-radio>
                <el-radio :value="TypeName.ButtonType">{{ in18Key[TypeName.ButtonType] }}</el-radio>
                <el-radio :value="TypeName.DeviceStatus">{{
                    in18Key[TypeName.DeviceStatus]
                }}</el-radio>
                <el-radio :value="TypeName.SwitchType">{{ in18Key[TypeName.SwitchType] }}</el-radio>
                <el-radio :value="TypeName.ImageType">{{ in18Key[TypeName.ImageType] }}</el-radio>
                <el-radio :value="TypeName.RadioType">{{ in18Key[TypeName.RadioType] }}</el-radio>
                <!-- <el-radio value="checkbox">复选框</el-radio> -->
            </el-radio-group>
        </div>
        <div
            class="bg-[#f6f6f6] relative border-rd-6px px-16px py-20px mt-14px table-config-box flex-1"
        >
            <baseSet
                ref="configBase"
                :type="type"
                :header="header"
                :panelId="panelId"
                :curTableKey="curTableKey"
                :customTableConfig="customTableConfig"
                :in18Key="in18Key"
                @configChange="configChange"
            />
        </div>
    </div>
    <noChoice v-else />
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import baseSet from './components/baseSet.vue'
import { TypeName } from './components/useBase'
import useTranslate from '@/hook/useTranslate'
import noChoice from '../noChoice.vue'
const { $t } = useTranslate()
const type = ref(TypeName.Text)
interface Props {
    header?: any
    panelId?: string
    curTableKey: string
    customTableConfig: any
}
const prop = defineProps<Props>()
const in18Key: {
    [key: string]: string
} = {
    [TypeName.Text]: $t('text'),
    [TypeName.ButtonType]: $t('button'),
    [TypeName.DeviceStatus]: $t('deviceStatus'),
    [TypeName.SwitchType]: $t('onOffControl'),
    [TypeName.ImageType]: $t('picture'),
    [TypeName.RadioType]: $t('singleChoiceControl')
}
watch(
    () => prop.curTableKey,
    () => {
        type.value = prop.customTableConfig?.[prop.curTableKey]?.type || TypeName.Text
    },
    {
        immediate: true
    }
)
interface Emits {
    (e: 'configChange', value: any): void
}
const emit = defineEmits<Emits>()
const configChange = (dataConfig: any) => {
    emit('configChange', dataConfig)
}
</script>
<style scoped lang="scss">
.table-config {
    --el-color-primary: #4166ff;

    &-box {
        overflow: auto;
    }
    :deep(.style-box) {
        &:not(:first-child) {
            margin-top: 14px;
        }
    }
}
</style>
