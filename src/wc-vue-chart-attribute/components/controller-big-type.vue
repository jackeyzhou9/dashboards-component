<script setup lang="ts">
import { onMounted, ref, computed, nextTick } from 'vue'
const deviceControl = ''
const chartControl = ''
const mapControl = ''
const webImg = ''
const othrePng = ''
const queryComponentPng = ''

import useTranslate from '@/hook/useTranslate'
// Stub DashboardSubCategory
enum DashboardSubCategory {
    Controller = 'Controller',
    DataView = 'DataView',
    IntegratedPanel = 'IntegratedPanel',
    BimPanel = 'BimPanel'
}
const { $t } = useTranslate()
const prop = defineProps<{
    tab: string
}>()
const rootElement = ref<any>()
const model = defineModel()
const visibileDataList = ref<boolean>(false)
const dataList: { name: string; img: string; label: string; isShow?: boolean; des: string }[] = [
    {
        name: 'DeviceType',
        img: deviceControl,
        label: $t('deviceControl'),
        isShow: prop.tab === DashboardSubCategory.Controller,
        des: $t('supportsDynamicControlConfiguration')
    },
    {
        name: 'ChartType',
        img: chartControl,
        label: $t('chartConfiguration'),
        isShow: prop.tab === DashboardSubCategory.DataView,
        des: $t('timeBasedLineAreaAndBarCharts')
    },
    // {
    //     name: 'MapType',
    //     img: mapControl,
    //     label: '地图配置',
    //     des: 'SCategorical charts with group support'
    // }
    {
        name: 'FloorPlan',
        img: mapControl,
        label: $t('flatMap'),
        des: $t('floorPlanConfigurationInfo')
    },
    {
        name: 'IFrameType',
        img: webImg,
        label: $t('webPage'),
        isShow: false,
        des: $t('webPageConfigurationInfo')
    },
    {
        name: 'QueryComponent',
        img: queryComponentPng,
        label: $t('queryComponent'),
        isShow: false,
        des: $t('queryComponentConfigurationInfo')
    },
    {
        name: 'Other',
        img: othrePng,
        label: $t('other'),
        isShow: false,
        des: $t('webPageConfigurationInfo')
    }
].filter(
    ele =>
        ele.isShow ||
        prop.tab === DashboardSubCategory.IntegratedPanel ||
        prop.tab === DashboardSubCategory.BimPanel
)

const currData = computed(() => {
    return dataList.find(item => item.name === model.value)
})

const selectItem = (name: string) => {
    model.value = name
    closeDataList()
}
const openDataList = () => {
    visibileDataList.value = true
}
const closeDataList = () => {
    visibileDataList.value = false
}
onMounted(async () => {
    nextTick(() => {
        if (!model.value) {
            visibileDataList.value = true
        }
    })
})
</script>
<template>
    <div class="controller-big-type" ref="rootElement">
        <div class="control-select" v-if="!visibileDataList">
            <div class="box" @click="() => openDataList()">
                <img class="icon" v-if="currData" :src="currData.img" />
                <div class="name">{{ currData?.label }}</div>
            </div>
            <button class="css-button-down" type="button" @click="() => openDataList()">
                <div class="css-box-icon-down">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        width="16"
                        height="16"
                    >
                        <path
                            d="M17,13.41,12.71,9.17a1,1,0,0,0-1.42,0L7.05,13.41a1,1,0,0,0,0,1.42,1,1,0,0,0,1.41,0L12,11.29l3.54,3.54a1,1,0,0,0,.7.29,1,1,0,0,0,.71-.29A1,1,0,0,0,17,13.41Z"
                        ></path>
                    </svg>
                </div>
            </button>
        </div>
        <div class="control-list" v-else>
            <div
                class="item"
                :class="{
                    'item--active': model === item.name
                }"
                v-for="(item, i) in dataList"
                :key="i"
                @click="
                    e => {
                        e.preventDefault()
                        e.stopPropagation()
                        selectItem(item.name)
                    }
                "
            >
                <img :src="item.img" />
                <div class="text">
                    <div class="name">{{ item.label }}</div>
                    <div class="des">{{ item.des }}</div>
                </div>
            </div>
        </div>
    </div>
</template>
<style scoped>
.controller-big-type {
    font-size: 12px;
}
.controller-big-type .control-list {
    position: absolute;
    left: 0px;
    right: 0px;
    top: 0px;
    bottom: 0px;
    background: #fff;
    z-index: 2;
    padding: 0px 20px;
}
.controller-big-type .control-list .item {
    border: solid 1px #e2e4f0;
    margin: 12px 0px;
    display: flex;
    padding: 18px;
    align-items: center;
    border-radius: 6px;
    cursor: pointer;
}
.controller-big-type .control-list .item.selected {
    background: #f1f1f1;
}
.controller-big-type .control-list .item:hover,
.controller-big-type .control-list .item--active {
    background: #f1f1f1;
}
.controller-big-type .control-list .item > img {
    width: 50px;
    height: 50px;
}
.controller-big-type .text {
    margin-left: 10px;
}
.controller-big-type .text .name {
    font-weight: bold;
    margin-bottom: 5px;
}
.controller-big-type .control-select {
    display: flex;
    align-items: center;
    margin-bottom: 20px;
}
.controller-big-type .control-select .box {
    border: solid 1px #e2e4f0;
    display: flex;
    height: 31px;
    align-items: center;
    border-radius: 6px;
    padding: 0px 5px;
    flex: 1;
}
.controller-big-type .control-select .box:hover {
    background: #f1f1f1;
}
.controller-big-type .control-select .box .icon {
    width: 20px;
    height: 20px;
    margin-right: 8px;
}
.controller-big-type .control-select .css-button-down {
    margin-left: 5px;
    height: 31px;
    width: 31px;
    border: none;
    background: #f6f6f6;
    border-radius: 3px;
    cursor: pointer;
    margin-left: 10px;
}
.controller-big-type .control-select .css-button-down .css-box-icon-down {
    transform: rotate(-90deg);
}
</style>
