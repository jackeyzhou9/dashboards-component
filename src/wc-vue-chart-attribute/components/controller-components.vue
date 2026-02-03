<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { DataTransferType, ObjectSourceType } from '@/types'

import { ElCollapse, ElCollapseItem } from 'element-plus'
// import {  base } from '@/types.ts'
const base = ''
const icon_OnOffLine_url = `${base}/icon/icon-OnOffLine.svg` //空调开关
const icon_OnOffSwitch_url = `${base}/icon/icon-OnOffSwitch.svg` // Switch开关
const icon_TemperatureControl_url = `${base}/icon/icon-TemperatureControl.svg` //空调刻度
const icon_TemperatureControl_point_url = `${base}/icon/icon-TemperatureControlPoint.svg` //空调指针
const icon_TemperatureDataControl_url = `${base}/icon/icon-TemperatureDataControl.svg`
// const icon_TemperatureLevelControl_url = `${base}/icon/icon-TemperatureLevelControl.svg` 暂时不用
const icon_TemperatureTypeControl_url = `${base}/icon/icon-TemperatureTypeControl.svg` //空调模式
const icon_TemperatureTypeFanControl_url = `${base}/icon/icon-TemperatureTypeFanControl.svg` //fan 送风
const icon_TemperatureTypeDryControl_url = `${base}/icon/icon-TemperatureTypeDryControl.svg` //dry除湿
const icon_TemperatureTypeColdControl_url = `${base}/icon/icon-TemperatureTypeColdControl.svg` //cold制冷
const icon_TemperatureTypeHeatControl_url = `${base}/icon/icon-TemperatureTypeHeatControl.svg` //制热
const icon_TemperatureTypeFloorHeatControl_url = `${base}/icon/icon-TemperatureTypeFloorHeatControl.svg` //地暖
const icon_TempLevelControl_url = `${base}/icon/icon-TempLevelControl.svg`
const icon_Slider_url = `${base}/icon/icon-Slider.svg`

const rootElement = ref()
const activeName = ref(['panel'])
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
<style scoped>
.controller-components .item {
    display: flex;
    margin: 10px 0px;
}
.controller-components .item .label {
    width: 65px;
    display: flex;
    align-items: center;
    min-width: 65px;
}
.controller-components .item .enter {
    flex: 1 1 0%;
    padding: 10px 30px;
    border: 1px solid rgb(235 234 234);
    border-radius: 4px;
}
.controller-components .img {
    flex: 1;
    display: flex;
    align-items: center;
}
.controller-components .img > img {
    max-height: 125px;
    cursor: move;
    max-width: 100%;
}
.controller-components .img > img:hover {
    opacity: 0.8;
    max-width: 100%;
}
.controller-components .custom-text {
    height: 35px;
    line-height: 24px;
    border: 1px solid rgb(219, 219, 219);
    padding: 5px 8px;
    color: rgb(152, 148, 148);
    width: 101px;
    box-sizing: border-box;
    cursor: move;
}
.controller-components .custom-text:hover {
    color: #000;
}
</style>
<template>
    <div class="controller-components" ref="rootElement">
        <el-collapse v-model="activeName">
            <el-collapse-item title="Controller Options" name="panel">
                <div class="item">
                    <div class="label">开关</div>
                    <div class="enter box-middle">
                        <div class="img">
                            <img
                                :src="icon_OnOffLine_url"
                                draggable="true"
                                @dragstart="
                                    (evnt: any) => {
                                        const obj: ObjectSourceType = {
                                            id: 'OnOffLine',
                                            name: 'OnOffLine',
                                            url: icon_OnOffLine_url,
                                            path: ''
                                        }
                                        handDragstart(evnt, obj)
                                    }
                                "
                            />
                        </div>
                        <div class="img">
                            <img
                                :src="icon_OnOffSwitch_url"
                                @dragstart="
                                    (evnt: any) => {
                                        const obj: ObjectSourceType = {
                                            id: 'OnOffSwitch',
                                            name: 'OnOffSwitch',
                                            url: icon_OnOffSwitch_url,
                                            path: ''
                                        }
                                        handDragstart(evnt, obj)
                                    }
                                "
                            />
                        </div>
                    </div>
                </div>
                <div class="item">
                    <div class="label">温度控制</div>
                    <div class="enter box-middle">
                        <div class="img">
                            <img
                                :src="icon_TemperatureControl_url"
                                draggable="true"
                                @dragstart="
                                    (evnt: any) => {
                                        const obj: ObjectSourceType = {
                                            id: 'TemperatureControl',
                                            name: 'TemperatureControl',
                                            url: icon_TemperatureControl_url,
                                            path: ''
                                        }
                                        handDragstart(evnt, obj)
                                    }
                                "
                            />
                        </div>
                        <div class="img">
                            <img
                                style="background: #fcfcfc; border-radius: 50%"
                                :src="icon_TemperatureControl_point_url"
                                draggable="true"
                                @dragstart="
                                    (evnt: any) => {
                                        const obj: ObjectSourceType = {
                                            id: 'TemperatureControlPoint',
                                            name: 'TemperatureControlPoint',
                                            url: icon_TemperatureControl_point_url,
                                            path: ''
                                        }
                                        handDragstart(evnt, obj)
                                    }
                                "
                            />
                        </div>
                    </div>
                </div>
                <div class="item">
                    <div class="label">实际数据</div>
                    <div class="enter box-middle">
                        <div class="img">
                            <img
                                :src="icon_TemperatureDataControl_url"
                                draggable="true"
                                @dragstart="
                                    (evnt: any) => {
                                        const obj: ObjectSourceType = {
                                            id: 'TemperatureCurrentDataControl',
                                            name: 'TemperatureCurrentDataControl',
                                            url: icon_TemperatureDataControl_url,
                                            path: ''
                                        }
                                        handDragstart(evnt, obj)
                                    }
                                "
                            />
                        </div>
                    </div>
                </div>
                <div class="item">
                    <div class="label">空调模式</div>
                    <div class="enter box-middle">
                        <div class="img">
                            <img
                                :src="icon_TemperatureTypeControl_url"
                                draggable="true"
                                @dragstart="
                                    (evnt: any) => {
                                        const obj: ObjectSourceType = {
                                            id: 'TemperatureTypeControl',
                                            name: 'TemperatureTypeControl',
                                            url: icon_TemperatureTypeControl_url,
                                            path: '',
                                            options: {
                                                fan: icon_TemperatureTypeFanControl_url,
                                                dry: icon_TemperatureTypeDryControl_url,
                                                cold: icon_TemperatureTypeColdControl_url,
                                                heat: icon_TemperatureTypeHeatControl_url,
                                                floor_heat: icon_TemperatureTypeFloorHeatControl_url
                                            }
                                        }
                                        handDragstart(evnt, obj)
                                    }
                                "
                            />
                        </div>
                    </div>
                </div>
                <!--
                    <div class="item">
                        <div class="label">空调档位</div>
                        <div class="enter box-middle">
                            <div class="img">
                                <img
                                    :src="icon_TemperatureLevelControl_url"
                                    draggable="true"
                                    @dragstart="(evnt: any)=>{
                                        const obj: ObjectSourceType = {
                                            id: 'TemperatureLevelControl',
                                            name: 'TemperatureLevelControl',
                                            url: icon_TemperatureLevelControl_url,
                                            path: ''
                                        }
                                        handDragstart(evnt, obj)
                                    }"
                                />
                            </div>
                        </div>
                    </div>
                    -->
                <div class="item">
                    <div class="label">空调档位</div>
                    <div class="enter box-middle">
                        <div class="img">
                            <img
                                :src="icon_TempLevelControl_url"
                                draggable="true"
                                @dragstart="
                                    (evnt: any) => {
                                        const obj: ObjectSourceType = {
                                            id: 'TempLevelControl',
                                            name: 'TempLevelControl',
                                            url: icon_TempLevelControl_url,
                                            path: ''
                                        }
                                        handDragstart(evnt, obj)
                                    }
                                "
                            />
                        </div>
                    </div>
                </div>
                <div class="item">
                    <div class="label">进度条</div>
                    <div class="enter box-middle">
                        <div class="img">
                            <img
                                :src="icon_Slider_url"
                                draggable="true"
                                @dragstart="
                                    (evnt: any) => {
                                        const obj: ObjectSourceType = {
                                            id: 'slider',
                                            name: 'slider',
                                            url: icon_Slider_url,
                                            path: ''
                                        }
                                        handDragstart(evnt, obj)
                                    }
                                "
                            />
                        </div>
                    </div>
                </div>
                <div class="item">
                    <div class="label">文本</div>
                    <div class="enter box-middle">
                        <div class="img">
                            <div
                                class="custom-text"
                                draggable="true"
                                @dragstart="
                                    (evnt: any) => {
                                        const obj: ObjectSourceType = {
                                            id: 'text',
                                            name: 'text',
                                            url: '',
                                            path: '',
                                            text: '自定义文本'
                                        }
                                        handDragstart(evnt, obj)
                                    }
                                "
                            >
                                自定义文本
                            </div>
                        </div>
                    </div>
                </div>
            </el-collapse-item>
        </el-collapse>
    </div>
</template>
