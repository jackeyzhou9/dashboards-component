<template>
    <div style="overflow: auto; position: relative" v-bind="$attrs">
        <el-collapse v-model="activeName" expand-icon-position="right">
            <backgroundComp
                :soureList="soureList"
                :defaultConfig="configObj.bg_config"
                @configChange="emitConfigChange($event, 'bg_config')"
            />
            <imgTextConfig
                :soureList="soureList"
                :defaultConfig="configObj.img_text_config"
                @configChange="emitConfigChange($event, 'img_text_config')"
            />
        </el-collapse>
    </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElCollapse } from 'element-plus'
import backgroundComp from './backgroundComp.vue'
import imgTextConfig from './imgTextConfig.vue'
import { cloneDeep, debounce } from 'lodash'
import { DataSourceOptionsType, ImgTextOptionsType } from '@/types'
interface Props {
    config?: ImgTextOptionsType
    DataSourceOptions?: DataSourceOptionsType
    showData: unknown[] | Record<string, string>[]
}
const prop = defineProps<Props>()
const configObj = ref<ImgTextOptionsType>(
    cloneDeep(prop.config) ?? {
        img_text_config: [],
        bg_config: {}
    }
)
const activeName = ref(['background', 'graphicAndTextConfiguration'])
export type SoureType = {
    label: string
    value: string
}
const soureList = ref<SoureType[]>([])
const getPropertyListKeys = data => {
    const keys = Object.keys(data?.[0] || {})
    // 循环找十次看看能不能找不到不同的key
    for (let index = 0; index < Math.min(data.length, 10); index++) {
        const element = Object.keys(data[index] || {})
        element.forEach(element => {
            if (keys.every(ele => ele !== element)) {
                keys.push(element)
            }
        })
    }
    return keys
}
const formatSoureList = debounce(() => {
    const soureKey = prop.DataSourceOptions?.dataSoureUid ?? 'influxdb'
    const key = {
        unstructuredDataSource: 'unstructuredDataQueryList', // 非结构化
        structuredDataSource: 'structuredDataQueryList', // 结构化
        carbonEmission: 'carbonEmissionQueryList', // 碳排放
        externalData: 'ExternalDataQueryList', // 外部数据源
        influxdb: 'queryConfigList' // 设备数据（influxdb）
    }[soureKey]
    const list = cloneDeep(prop.DataSourceOptions[key])
    soureList.value = []
    // 当有编码器时就使用数据对象的key作为数据源
    if (prop.DataSourceOptions.mqttEncoder) {
        if (prop.showData?.length) {
            soureList.value = getPropertyListKeys(prop.showData).map(ele => ({
                label: ele,
                value: ele
            }))
        }
    } else if (soureKey === 'influxdb' && list.length) {
        const deciveObj = list[0]
        deciveObj?.form?.instructionList.forEach(mapEle => {
            deciveObj?.deviceList?.forEach(element => {
                element?.deviceProfile
                    ?.filter(ele => ele.key === mapEle)
                    .forEach(ele => {
                        const i18nName = ele.i18n[localStorage.getItem('fusquare:locale') ?? 'en']
                        soureList.value.push({
                            label: `${element.deviceName}/${i18nName}`,
                            value: `${element.deviceId}/${ele.key}`
                        })
                    })
            })
        })
    } else {
        const valueKey = {
            unstructuredDataSource: 'key'
        }
        list.forEach(element => {
            element.dataSetList.forEach(dataEle => {
                dataEle.keys
                    .filter(
                        ele =>
                            dataEle?.choosedKeys &&
                            dataEle?.choosedKeys.some(someE => someE === ele.key)
                    )
                    .forEach(ele => {
                        soureList.value.push({
                            label: `${dataEle.label}/${ele.name}`,
                            value: `${dataEle[valueKey[soureKey] ?? 'uuid']}/${ele.key}`
                        })
                    })
            })
        })
    }
}, 500)
// 筛选可选择的数据源
watch(() => [prop.DataSourceOptions, prop.showData], formatSoureList, {
    immediate: true,
    deep: true
})
interface Emits {
    (e: 'configChange', value: any): void
}
const emit = defineEmits<Emits>()

const emitConfigChange = (ev, key) => {
    configObj.value[key] = ev
    emit('configChange', cloneDeep(configObj.value))
}
</script>
<style scoped lang="scss"></style>
