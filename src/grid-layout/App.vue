<template>
    <div class="wrapper">
        <div>
            <div v-for="v in layout" :key="v.id">
                {{ v.id }} x: {{ v.x }} y: {{ v.y }} w: {{ v.w }} h: {{ v.h }} z: {{ v.z }}
            </div>
            <div>宽：<input type="text" v-model.number="state.width" /></div>
            <div>高：<input type="text" v-model.number="state.height" /></div>
        </div>
        <div class="wrapper-content">
            <GridLayout
                v-model:layout="layout"
                v-model:selectedKeys="selectedKeys"
                :row-height="30"
                isBounded
                :isResizable="false"
                v-model:width="state.width"
                v-model:height="state.height"
            >
                <template v-for="item in layout" :key="item.id">
                    <GridItem v-bind="item">
                        <div>
                            {{ item.id }}
                        </div>
                    </GridItem>
                </template>
            </GridLayout>
        </div>
    </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { GridLayout, GridItem } from './index'
const layout = reactive([
    { x: 0, y: 0, w: 100, h: 100, z: 1, id: '0' },
    { x: 100, y: 0, w: 100, h: 100, z: 1, id: '1' },
    { x: 200, y: 0, w: 100, h: 100, z: 1, id: '2' },
    { x: 300, y: 0, w: 100, h: 100, z: 1, id: '3' },
    { x: 400, y: 0, w: 100, h: 100, z: 1, id: '4' }
])
const selectedKeys = ref<string[]>([])
const state = reactive({
    width: NaN,
    height: NaN
})
</script>

<style lang="scss" scoped>
.wrapper {
    padding: 10px;
    height: 100vh;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    .wrapper-content {
        flex: 1;
        overflow: hidden;
    }
}
</style>
