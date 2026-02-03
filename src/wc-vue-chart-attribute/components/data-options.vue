<template>
    <div
        style="overflow: auto; position: relative"
        ref="rootElement"
        data-bs-theme="light"
        v-bind="$attrs"
    >
        <el-collapse v-model="activeName">
            <el-collapse-item :title="$t('defaultDataConfiguration')" name="data_config">
                <timeFormat
                    :timeFormat="configObj.timeFormat"
                    @change="getCommonSet($event, 'timeFormat')"
                />
                <y-unit :sendUnit="configObj!.yUnit" @changeUnit="getCommonSet($event, 'yUnit')" />
                <numberSet
                    titleKey="reserveDecimal"
                    :defaultNumber="configObj.decimal"
                    :defaultCheckedValue="configObj.isRoundOff"
                    @getNumber="getCommonSet($event, 'decimal')"
                    @getCheckedValue="getCommonSet($event, 'isRoundOff')"
                />
                <mark-line
                    color="#FF0000"
                    :markLineShow="configObj?.markLineShow"
                    :markLine="configObj?.markLine"
                    @markLineChange="markLineChange"
                />
                <visualMap
                    :defaultObj="configObj.visualMap"
                    @getVisualMap="getCommonSet($event, 'visualMap')"
                />
            </el-collapse-item>
        </el-collapse>
    </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import markLine from './general/markLine.vue'
import visualMap from './general/visualMap.vue'
import { ElCollapse, ElCollapseItem } from 'element-plus'
import yUnit from './general/yUnit.vue'
import numberSet from './general/numberSet.vue'
import timeFormat from './general/timeFormat.vue'
import useTranslate from '@/hook/useTranslate'
import { DataOptionsType, MarkLineType } from '@/types'
const { $t } = useTranslate()
const activeName = ref(['data_config'])
interface Props {
    config?: string
    type: string
}
const prop = defineProps<Props>()
const configObj = ref<DataOptionsType>(JSON.parse(prop.config || 'null'))
const setConfigObj = () => {
    configObj.value = JSON.parse(prop.config || 'null')
    configObj.value.yUnit = configObj.value?.yUnit || ''
    configObj.value.timeFormat = configObj.value?.timeFormat || 'YYYY-MM-DD HH:mm:ss'
}
watch(
    () => prop.config,
    () => {
        setConfigObj()
    },
    {
        immediate: true
    }
)

const markLineChange = (config: MarkLineType) => {
    configObj.value = {
        ...configObj.value,
        ...config
    }
    emitConfigChange()
}
const getCommonSet = (val, key) => {
    configObj.value[key] = val
    emitConfigChange()
}
interface Emits {
    (e: 'configChange', value: DataOptionsType): void
}
const emit = defineEmits<Emits>()
const emitConfigChange = () => {
    const newConfigObj: DataOptionsType = { ...configObj.value }
    emit('configChange', newConfigObj)
}
</script>
<style scoped lang="scss"></style>
