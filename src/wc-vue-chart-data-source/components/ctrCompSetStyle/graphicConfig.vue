<template>
    <el-collapse v-model:model-value="activeNames">
        <el-collapse-item
            v-for="item in returnList"
            :title="$t(item.title)"
            :name="item.title"
            :key="item.key"
        >
            <div style="display: flex; flex-wrap: wrap">
                <styleCom
                    v-for="child in item.childList"
                    :key="child.key"
                    :configList="child.configList"
                    :title="child.title"
                    :style="{
                        marginRight: '60px',
                        marginTop: ' 12px',
                        width: child?.width ? child.width : 'auto'
                    }"
                    @changeData="changeData($event, child.key, item.key)"
                    @init-data="changeData($event, child.key, item.key, true)"
                ></styleCom>
            </div>
        </el-collapse-item>
    </el-collapse>
</template>

<script setup lang="ts">
import { ElCollapse, ElCollapseItem } from 'element-plus'
import styleCom from './styleComp/index.vue'
import useTranslate from '@/hook/useTranslate'
import { nextTick, ref, watch } from 'vue'
const { $t } = useTranslate()
import * as defaultStyleObj from '@/defaultCompData'
import useStyle, { ListType } from './useStyle'
import { ObjectType } from '@/types'
import { cloneDeep } from 'lodash'
const configObj = useStyle($t)

interface Props {
    currentType?: string
    currentId?: string
    styleDefault?: ObjectType['style']
}
const prop = defineProps<Props>()
const isMychange = ref(false)
let oldId = ''
watch(
    () => [prop.currentId, prop.styleDefault],
    () => {
        if (isMychange.value) {
            isMychange.value = false
            return
        }
        if (oldId === prop.currentId) {
            return
        }
        oldId = prop.currentId || ''
        init()
    }
)
const returnList = ref<ListType>([])
const activeNames = ref<string[]>([])
const graphic = ref<Record<string, any>>({})
const init = async () => {
    let key = prop.currentType?.replace(/\d/g, '')
    if (prop.currentType && ['SwitchBoolean3'].includes(prop.currentType)) {
        key = prop.currentType
    }
    returnList.value = []
    graphic.value = {}
    await nextTick()
    const formatList = cloneDeep(configObj[`${key}List` as keyof typeof configObj])
    const obj = (defaultStyleObj[`${key}DefaultStyle` as keyof typeof defaultStyleObj] ||
        {}) as ObjectType['style']
    formatList?.forEach(ele =>
        ele.childList.forEach(child => {
            child.configList.forEach(element => {
                if (
                    element.config &&
                    !Object.prototype.hasOwnProperty.call(element.config, 'defaultValue')
                ) {
                    const returnObj = (sendObj: ObjectType['style']) =>
                        sendObj?.[ele.key as keyof typeof obj]?.[child.key]?.[element.key]
                    element.config.defaultValue =
                        returnObj(prop.styleDefault) ?? returnObj(obj) ?? ''
                }
            })
        })
    )
    returnList.value = formatList
    activeNames.value = returnList.value?.map(ele => ele.title)
}
init()
// 初始化数据
returnList.value.forEach(ele => {
    if (!graphic.value?.[ele.key]) {
        graphic.value[ele.key] = {}
    }
})
interface Emits {
    (e: 'changeGraphic', value: any): void
}
const emit = defineEmits<Emits>()
const changeData = (item: Record<string, any>, key: string, fatherKey: string, isInit = false) => {
    graphic.value[fatherKey] = {
        ...graphic.value?.[fatherKey],
        [key]: item
    }
    if (!isInit) {
        isMychange.value = true
        emit('changeGraphic', graphic.value)
    }
}
</script>
<style scoped lang="scss"></style>
