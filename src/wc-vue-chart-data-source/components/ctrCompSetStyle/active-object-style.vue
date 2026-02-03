<!-- 控件的整体样式 包括 布局 控件色彩 以及滤镜 -->
<template>
    <div class="style-continer">
        <div class="tab-btn">
            <div
                v-for="tabItem in tabMenu"
                :key="tabItem.value"
                class="btn-div"
                :class="{ 'btn-div-active': activeTab === tabItem.value }"
                @click="activeTab = tabItem.value"
            >
                <i class="iconfont" :class="tabItem.icon"></i>
                <div>{{ $t(tabItem.label) }}</div>
            </div>
        </div>
        <div class="tab-content" v-if="curPanelConfig">
            <template v-if="activeTab === 'layout'">
                <ActiveObjectLayout :config="curPanelConfig" @configChange="changeData" />
            </template>
            <template v-else-if="activeTab === 'style'">
                <ActiveObjectGraphic :config="curPanelConfig" @configChange="changeData" />
            </template>
            <template v-else>
                <ActiveObjectFilter :config="curPanelConfig" @configChange="changeData" />
            </template>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import ActiveObjectLayout from './active-object-layout.vue'
import ActiveObjectFilter from './active-object-filter.vue'
import ActiveObjectGraphic from './active-object-graphic.vue'

import useTranslate from '@/hook/useTranslate'
import { cloneDeep } from 'lodash'
import { ControllerOptionsType } from '@/types'
const { $t } = useTranslate()

const props = defineProps<{
    config?: ControllerOptionsType
}>()

interface Emits {
    (e: 'configChange', value: any): void
}
const emit = defineEmits<Emits>()

// 当前面板控制组件配置项
const curPanelConfig = ref()

watch(
    () => props.config,
    val => {
        curPanelConfig.value = cloneDeep(val)
    },
    {
        immediate: true,
        deep: true
    }
)

const activeTab = ref<'layout' | 'style' | 'filter'>('layout')

const tabMenu: {
    label: string
    value: 'layout' | 'style' | 'filter'
    icon: string
}[] = [
    {
        label: 'layout',
        value: 'layout',
        icon: 'icon-buju'
    },
    {
        label: 'graphicStyle',
        value: 'style',
        icon: 'icon-tuxingyangshi'
    },
    {
        label: 'filter',
        value: 'filter',
        icon: 'icon-lvjing'
    }
]

function changeData(e: any) {
    emit('configChange', e)
}
</script>
<style scoped lang="scss">
.style-continer {
    height: 100%;
    width: 100%;
    display: flex;

    .tab-btn {
        width: 74px;
        height: 100%;
        border-right: 1px solid #f6f6f6;

        .btn-div {
            width: 54px;
            height: 54px;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            margin-bottom: 6px;
            font-size: 12px;
            cursor: pointer;
            & > i {
                margin-bottom: 4px;
            }
        }
        .btn-div-active {
            background: #f6f8ff;
            color: #4166ff;
            border-radius: 6px;
        }
    }

    .tab-content {
        flex: auto;
        height: 100%;
        overflow: auto;
        padding: 10px;
    }
}
</style>
