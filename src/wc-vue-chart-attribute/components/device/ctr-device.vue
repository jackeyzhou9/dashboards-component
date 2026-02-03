<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { DataTransferType, ObjectSourceType, OptionType } from '@/types'
import { ElCollapse, ElCollapseItem, ElSegmented } from 'element-plus'
import { COMP_DATA_CONTROL, COMP_DATA_STATUS } from './compData'
import useTranslate from '@/hook/useTranslate'
import { cloneDeep } from 'lodash'
const { $t } = useTranslate()

const rootElement = ref()

const currentActiveName = ref<'ctr-component' | 'ctr-layout'>('ctr-component')
const collapseItemsName = ref<string[]>(['numberType', 'stringType', 'booleanType', 'button'])

const currentActiveNameList: OptionType[] = [
    { value: 'ctr-component', label: $t('controlComponents') },
    { value: 'ctr-layout', label: $t('statefulComponents') }
]

// 控制组件
const compDataContr = cloneDeep(COMP_DATA_CONTROL)
// 状态组件
const compDataStatus = cloneDeep(COMP_DATA_STATUS)
/** 开始拖拽 */
const handDragstart = (e: any, ObjectSource: ObjectSourceType) => {
    const data: DataTransferType = {
        offsetX: e.offsetX,
        offsetY: e.offsetY,
        width: e.currentTarget.clientWidth,
        height: e.currentTarget.clientHeight,
        naturalWidth: e.currentTarget.naturalWidth || e.currentTarget.clientWidth,
        naturalHeight: e.currentTarget.naturalHeight || e.currentTarget.clientHeight,
        ObjectSource
    }
    e.dataTransfer.setData('data', JSON.stringify(data))
}
</script>
<template>
    <div class="controller-device" ref="rootElement">
        <el-segmented
            v-model="currentActiveName"
            :options="currentActiveNameList"
            block
            style="margin-bottom: 10px"
        />
        <KeepAlive>
            <div class="ctr-component-box" v-if="currentActiveName === 'ctr-component'">
                <el-collapse v-model="collapseItemsName">
                    <template v-for="contrTypeList in compDataContr">
                        <el-collapse-item
                            :title="$t(contrTypeList.label || '')"
                            :name="contrTypeList.label"
                        >
                            <div class="list">
                                <div class="obj" v-for="contrItem in contrTypeList.list">
                                    <div
                                        class="img-bar"
                                        draggable="true"
                                        @dragstart="
                                            (evnt: any) => {
                                                const obj: ObjectSourceType = { ...contrItem }
                                                handDragstart(evnt, obj)
                                            }
                                        "
                                    >
                                        <img :src="contrItem.url" draggable="false" />
                                    </div>
                                </div>
                            </div>
                        </el-collapse-item>
                    </template>
                </el-collapse>
            </div>
        </KeepAlive>
        <KeepAlive>
            <div
                class="ctr-component-box"
                style="padding: 0 10px"
                v-if="currentActiveName === 'ctr-layout'"
            >
                <div class="list">
                    <div class="obj" v-for="stausData in compDataStatus">
                        <div
                            class="img-bar"
                            draggable="true"
                            @dragstart="
                                (evnt: any) => {
                                    const obj: ObjectSourceType = { ...stausData }
                                    handDragstart(evnt, obj)
                                }
                            "
                        >
                            <img :src="stausData.url" draggable="false" />
                        </div>
                    </div>
                </div>
            </div>
        </KeepAlive>
    </div>
</template>
<style scoped>
.el-collapse-item__content {
    padding-right: 10px;
}
.tool-tab {
    border: 1px solid #e2e4f0;
    border-radius: 6px;
    color: #868b91;
    height: 31px;
    display: flex;
    margin-bottom: 10px;
    padding: 2px;
}
.tool-tab > .button {
    flex: 1;
    line-height: 31px;
    text-align: center;
    cursor: pointer;
}
.tool-tab > .button.active {
    background: #4166ff;
    color: #fff;
    border-radius: 6px;
}
.ctr-component-box .list {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-start;
}
.ctr-component-box .list .obj {
    background: #f6f6f6;
    border-radius: 6px;
    text-align: center;
    width: 150px;
    height: 150px;
    display: flex;
    align-items: center;
    flex-direction: column;
    justify-content: center;
    margin-top: 10px;
    padding: 3px;
    box-sizing: border-box;
    position: relative;
    flex: 1 1 150px 150px; /* 你可以根据需要调整 150px 的最小宽度 */
    margin: 10px;
}
.ctr-component-box .list .obj img {
    max-width: 100%;
    max-height: 100%;
}
.ctr-component-box .list .obj .label {
    position: absolute;
    bottom: 3px;
    left: 0px;
    width: 100%;
    font-size: 12px;
    text-align: center;
    color: #1b1d1f;
}
.img-bar {
    cursor: move;
    margin: 0px 10px;
    max-width: 100%; /* 最大宽度不超过父容器的100% */
    max-height: 100%; /* 最大高度不超过父容器的100% */
    height: auto; /* 保持图片的宽高比 */
}
</style>
