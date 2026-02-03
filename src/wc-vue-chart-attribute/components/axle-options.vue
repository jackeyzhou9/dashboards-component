<template>
    <el-collapse v-model="activeName">
        <el-collapse-item :title="$t('axleStyles')" name="axle_options">
            <open-base
                v-for="item in axleList"
                :key="item.titleKey"
                v-model:modelValue="configObj[item.key].show"
                :titleKey="item.titleKey"
                @change="emitConfigChange"
            >
                <colorPicker
                    v-if="configObj[item.key].show"
                    v-model="configObj[item.key].color"
                    style="margin-left: 20px"
                    @change="emitConfigChange"
                />
            </open-base>
            <yMaxMin
                :yMax="prop.config?.yMax"
                :yMin="prop.config?.yMin"
                @changeYLimit="changeYLimit"
            />
        </el-collapse-item>
    </el-collapse>
</template>

<script setup lang="ts">
import colorPicker from '@/wc-vue-grid-style-sider/components/colorPicker.vue'
import { ElCollapse, ElCollapseItem } from 'element-plus'
import { ref } from 'vue'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()
import { AxleType } from '@/types'
import openBase from './general/openBase.vue'
import yMaxMin from './general/yMaxMin.vue'
import { AxleColorDefault, ValueColorDefault } from "@/defaultDefine"
type PropType = {
    config?: AxleType
}
const prop = defineProps<PropType>()
const activeName = ref(['axle_options'])
const configObj = ref<AxleType>({})
const axleList = ref<
    {
        titleKey: string
        key: string
    }[]
>([])
interface Emits {
    (e: 'configChange', value: AxleType): void
}
const changeYLimit = ({ yMax, yMin }) => {
    configObj.value.yMax = yMax
    configObj.value.yMin = yMin
    emitConfigChange()
}
const emit = defineEmits<Emits>()
const emitConfigChange = () => {
    const newConfigObj: AxleType = { ...configObj.value }
    emit('configChange', newConfigObj)
}
const init = () => {
    const list = [
        {
            titleKey: 'xAxle',
            key: 'xAxle',
            defaultObj: {
                color: AxleColorDefault,
                show: true
            }
        },
        {
            titleKey: 'xAxleGridLine',
            key: 'xAxleGridLine',
            defaultObj: {
                color: AxleColorDefault,
                show: false
            }
        },
        {
            titleKey: 'xAxleCoordinates',
            key: 'xAxleCoordinates',
            defaultObj: {
                color: ValueColorDefault,
                show: true
            }
        },

        {
            titleKey: 'yAxle',
            key: 'yAxle',
            defaultObj: {
                color: AxleColorDefault,
                show: true
            }
        },
        {
            titleKey: 'yAxleGridLine',
            key: 'yAxleGridLine',
            defaultObj: {
                color: AxleColorDefault,
                show: false
            }
        },
        {
            titleKey: 'yAxleCoordinates',
            key: 'yAxleCoordinates',
            defaultObj: {
                color: ValueColorDefault,
                show: true
            }
        }
    ]
    list.forEach(element => {
        configObj.value[element.key] = prop.config?.[element.key] || element.defaultObj
    })
    axleList.value = list
    if (!prop.config) {
        emitConfigChange()
    }
}
init()
</script>
<style scoped lang="scss"></style>
