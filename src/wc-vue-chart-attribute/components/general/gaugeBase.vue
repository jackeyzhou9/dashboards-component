<template>
    <div>
        <div class="common-item">
            <div class="common-head">
                <div class="name">{{ $t('instrumentPanelType') }}</div>
            </div>
            <div class="pie-type" style="overflow: auto">
                <el-segmented
                    v-model="config.gaugeType"
                    :options="gaugeTypeList"
                    @change="emitConfigChange"
                >
                    <template #default="{ item }">
                        <div class="flex flex-col items-center gap-2 p-2">
                            <el-image
                                style="width: 100px"
                                :src="GetTypeImg(item.value)"
                                fit="fill"
                            />
                            <div>{{ item.label }}</div>
                        </div>
                    </template>
                </el-segmented>
            </div>
        </div>
        <open-base
            v-model="config!.gaugeTitleShow"
            titleKey="title"
            @configChange="emitConfigChange"
        />
    </div>
</template>

<script setup lang="ts">
import { ElSegmented, ElImage } from 'element-plus'
import { GaugeBaseType } from '@/types'
import { ref } from 'vue'
import { gaugeTypeDefault } from "@/defaultDefine"
import openBase from './openBase.vue'
const prop = defineProps<GaugeBaseType>()
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()
interface Emits {
    (e: 'gaugeConfig', value: GaugeBaseType): void
}
const config = ref<GaugeBaseType>({
    gaugeType: prop.gaugeType || gaugeTypeDefault,
    gaugeTitleShow: prop.gaugeTitleShow || false
})
const gaugeTypeList = [
    {
        label: $t('base'),
        value: 'base'
    },
    {
        label: $t('speed'),
        value: 'speed'
    },
    {
        label: $t('stage'),
        value: 'stage'
    },
    {
        label: $t('progress'),
        value: 'progress'
    },
    {
        label: $t('grade'),
        value: 'grade'
    },
    {
        label: $t('temperature'),
        value: 'temperature'
    }
    // {
    //     label: $t('barometer'),
    //     value: 'barometer'
    // }
]
const GetTypeImg = key => {
    return new URL(`./gaugeTypeImg/${key}.jpg`, import.meta.url).href
}
const emit = defineEmits<Emits>()
const emitConfigChange = () => {
    emit('gaugeConfig', config.value)
}
</script>
<style scoped lang="scss"></style>
