<template>
    <div class="markline">
        <open-base
            v-model="config!.markLineShow"
            :titleKey="titleKey || 'warningLine'"
            openType="open"
            @configChange="emitConfigChange"
        >
            <a-button
                v-if="more && config!.markLineShow"
                type="primary"
                class="markline--btn"
                @click="addWarningLine"
            >
                <PlusOutlined /> </a-button
        ></open-base>
        <template v-if="config!.markLineShow">
            <div
                v-for="(item, index) in config.markLine"
                :key="index"
                class="common-item"
                style="margin-top: 10px"
            >
                <div style="position: absolute; left: 8px; top: 6px; z-index: 1">
                    <colorPicker
                        v-model:model-value="item.color"
                        size="small"
                        @change="emitConfigChange"
                    />
                </div>
                <div
                    v-if="config.markLine!.length > 1"
                    style="
                        position: absolute;
                        right: 6px;
                        top: 50%;
                        transform: translateY(-80%);
                        z-index: 1;
                        background-color: #fff;
                        width: 15px;
                        height: 16px;
                    "
                >
                    <img
                        :src="icon_delete"
                        alt=""
                        @click.stop="config.markLine?.splice(index, 1), emitConfigChange()"
                    />
                </div>
                <el-input
                    v-model:model-value="item.yAxis"
                    type="number"
                    @change="emitConfigChange"
                />
            </div>
        </template>
    </div>
</template>

<script setup lang="ts">
import colorPicker from '@/wc-vue-grid-style-sider/components/colorPicker.vue'
import { ElInput } from 'element-plus'
import { MarkLineType } from '@/types'
import { lineTypeDefault, themeTypeDefault } from "@/defaultDefine"
import { filterExistedColor } from '@/lib/common'
import openBase from './openBase.vue'
import { ref, watch } from 'vue'
import icon_delete from '@/components/icons/icon-delete.svg'
import * as themeColorObj from '@/themeColor'
import { PlusOutlined } from '@ant-design/icons-vue'
type PropsType = {
    color?: string
    more?: boolean
    titleKey?: string
} & MarkLineType
const prop = defineProps<PropsType>()

interface Emits {
    (e: 'markLineChange', value: MarkLineType): void
}
const config = ref<MarkLineType>({
    markLineShow: prop.markLineShow || false,
    markLine: prop.markLine || [
        {
            yAxis: 0,
            color: prop.color,
            type: lineTypeDefault
        }
    ]
})
// 未开启时监听变化
watch(
    () => prop.color,
    () => {
        if (!config.value.markLineShow) {
            config.value.markLine?.forEach(ele => {
                ele.color = prop.color
            })
        }
    }
)
watch(
    () => [prop.markLineShow, prop.markLine],
    () => {
        config.value.markLineShow = prop.markLineShow
        config.value.markLine = prop.markLine
    }
)
const colorArr = themeColorObj[themeTypeDefault].color.map(ele => ele)
const addWarningLine = () => {
    const index = config.value!.markLine!.length - 1
    const filterColor = filterExistedColor(colorArr, config.value.markLine)
    config.value.markLine?.push({
        yAxis: index >= 0 ? +config.value!.markLine[index].yAxis + 1 : 0,
        color: filterColor.splice(0, 1)[0] || prop.color,
        type: lineTypeDefault
    })
    emitConfigChange()
}
const emit = defineEmits<Emits>()
const emitConfigChange = () => {
    emit('markLineChange', config.value)
}
</script>
<style scoped lang="scss">
.markline--btn {
    width: 26px;
    height: 26px;
    background: #e7ecff;
    border-radius: 6px;
    padding: 0;
    color: #4166ff;
    font-size: 12px;
    margin-left: 10px;
    &:hover {
        opacity: 0.8;
    }
}
</style>
