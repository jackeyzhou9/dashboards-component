<template>
    <base-item v-for="item in fillList" :key="item.titleKey" :titleKey="item.titleKey">
        <div class="flex">
            <el-select
                v-model:model-value="configObj[item.key].type"
                style="width: 122px"
                @change="changeType($event, item.key)"
            >
                <el-option
                    v-for="chartItem in colorTypeOptions"
                    :key="chartItem.label"
                    :value="chartItem.value"
                    :label="chartItem.label"
                ></el-option>
            </el-select>
            <colorPicker
                style="margin-left: 14px"
                v-model="configObj[item.key].color[0]"
                @change="changeColor(item.key)"
            />
            <colorPicker
                v-if="configObj[item.key].type === 'gradient'"
                style="margin-left: 14px"
                v-model="configObj[item.key].color[1]"
                @change="changeColor(item.key)"
            />
        </div>
    </base-item>
</template>

<script setup lang="ts">
import colorPicker from '@/wc-vue-grid-style-sider/components/colorPicker.vue'
import { ElSelect, ElOption } from 'element-plus'
import useTranslate from '@/hook/useTranslate'
import { FillColorType, OptionType } from '@/types'
import baseItem from './baseItem.vue'
import { ref, watch } from 'vue'
import { CusetomizeBgColor, CusetomizeChartColor } from '@plugin/defaultDefine'
const { $t } = useTranslate()
const colorTypeOptions: OptionType[] = [
    {
        value: 'normal',
        label: $t('normal')
    },
    {
        value: 'gradient',
        label: $t('gradient')
    }
]
const fillList = [
    {
        key: 'fillChart',
        titleKey: 'chartFilling'
    },
    {
        key: 'fillBg',
        titleKey: 'figureGround'
    }
]
interface Props {
    fillObj: FillColorType
}
const prop = defineProps<Props>()
const configObj = ref<FillColorType>({
    fillBg: prop.fillObj.fillBg || {
        type: 'normal',
        color: [CusetomizeBgColor, '']
    },
    fillChart: prop.fillObj.fillChart || {
        type: 'normal',
        color: [CusetomizeChartColor, '']
    }
})
watch(
    () => prop.fillObj,
    () => {
        configObj.value.fillBg = prop.fillObj.fillBg || configObj.value.fillBg
        configObj.value.fillChart = prop.fillObj.fillChart || configObj.value.fillChart
    }
)
const changeType = (val, key) => {
    if (val === 'normal' && configObj.value[key].color) configObj.value[key].color[1] = ''
    emitConfigChange()
}
interface Emits {
    (e: 'changeConfig', value: FillColorType): void
}
const emit = defineEmits<Emits>()
const changeColor = key => {
    configObj.value[key].color.forEach((element, index) => {
        if (element === null) {
            configObj.value[key].color[index] = ''
        }
    })
    emitConfigChange()
}
const emitConfigChange = () => {
    const newConfigObj = { ...configObj.value }
    emit('changeConfig', newConfigObj)
}
</script>
<style scoped lang="scss">
.flex {
    display: flex;
}
</style>
