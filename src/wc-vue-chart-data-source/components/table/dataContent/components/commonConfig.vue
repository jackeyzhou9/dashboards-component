<template>
    <div class="myform">
        <el-form label-width="78px" label-position="left" style="width: 100%">
            <template v-for="item in showList" :key="type + item.label">
                <!-- 自定义是否显示方法 -->
                <template v-if="!item.displayMethod || item.displayMethod(showList)">
                    <slot
                        v-if="item.deciveSlot"
                        :list="showList"
                        :item="item"
                        name="deciveSlot"
                    ></slot>
                    <slot v-else-if="item.panelSlot" name="panelSlot"></slot>
                    <!-- label-width 设置为0就用form设置的宽度 -->
                    <el-form-item v-else :label="item.label" :label-width="item.label ? 0 : 'auto'">
                        <el-input
                            v-if="item.type === 'input'"
                            v-model="item.value"
                            class="w-210px"
                            :placeholder="item.placeholder ?? $t('pleaseEnter')"
                            @input="changeConfig(item)"
                        />
                        <el-select
                            v-else-if="item.type === 'select'"
                            v-model="item.value"
                            class="w-210px"
                            :placeholder="item.placeholder"
                            @change="changeConfig(item)"
                        >
                            <el-option
                                v-for="optionsItem in item?.options ?? []"
                                :key="optionsItem.id"
                                :label="optionsItem.name"
                                :value="optionsItem.id"
                            />
                        </el-select>
                        <el-radio-group
                            v-else-if="item.type === 'radio'"
                            v-model="item.value"
                            @change="changeConfig(item)"
                        >
                            <el-radio
                                v-for="optionsItem in item?.options ?? []"
                                :key="optionsItem.id"
                                :label="optionsItem.name"
                                :value="optionsItem.id"
                            />
                        </el-radio-group>
                        <uploadCom
                            v-else-if="item.type === 'img'"
                            :default-value="item.value"
                            :boxWidth="item.boxWidth"
                            :boxHeight="item.boxHeight"
                            @getImgSize="item.imgSize = $event"
                            @changeStyleConfig="(item.value = $event), changeConfig(item)"
                        />
                    </el-form-item>
                </template>
            </template>
        </el-form>
    </div>
</template>

<script setup lang="ts">
import { ElForm, ElFormItem, ElInput, ElSelect, ElOption } from 'element-plus'
import uploadCom from '../../../ctrCompSetStyle/styleComp/comp/uploadCom.vue'
import { ref, watch } from 'vue'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()
export type optionsType = {
    name: string
    id: string
}[]
export type PropInte = {
    label?: string
    value: string
    key?: string
    options?: optionsType
    type?: string
    placeholder?: string
    deciveSlot?: boolean
    deviceSelecType?: string[]
    panelSlot?: boolean
    clearDevceSel?: boolean
    clearPanel?: boolean
    boxWidth?: number
    boxHeight?: number
    // 自定义是否显示方法
    displayMethod?: Function
    controlInstructionType?: Function | string
    statusInstructionType?: Function | string
    imgSize?: {
        width: number
        height: number
    }
}[]
const props = defineProps<{
    list: PropInte
    type: string
}>()
const showList = ref(props.list)
watch(
    () => props.list,
    () => {
        showList.value = props.list
    }
)
interface Emits {
    (e: 'changeConfig', value: Record<string, any>): void
    (e: 'clearDevceSel', value: boolean): void
    (e: 'clearPanel', value: boolean): void
}
const emit = defineEmits<Emits>()
const changeConfig = (item: { clearDevceSel?: boolean; clearPanel?: boolean }) => {
    item.clearDevceSel && emit('clearDevceSel', true)
    item.clearPanel && emit('clearPanel', true)
    const obj: Record<string, any> = {}
    showList.value.forEach(ele => {
        if (ele.key) {
            ele.key === 'url' ? (obj.imgSize = ele.imgSize) : ''
            obj[ele.key] = ele.value
        }
    })
    emit('changeConfig', obj)
}
</script>
<style scoped lang="scss">
.myform {
    &:deep(.el-form) {
        .el-form-item {
            margin-top: 14px;
            margin-bottom: 0;
        }
        .el-form-item__label {
            font-size: 12px;
            color: #1b1d1f;
        }
    }
}
</style>
