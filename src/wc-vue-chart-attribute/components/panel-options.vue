<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { ElCollapse, ElCollapseItem, ElInput } from 'element-plus'
import { PanelOptionsType } from '@/types'
interface Props {
    config?: string
}
const prop = defineProps<Props>()

interface Emits {
    (e: 'configChange', value: PanelOptionsType): void
}
const emit = defineEmits<Emits>()
const configObj = ref<PanelOptionsType>(JSON.parse(prop.config || 'null') || {})
const rootElement = ref()
const activeName = ref(['panel'])

const getRoot = () => {
    return rootElement.value?.getRootNode()
}
watch(
    () => prop.config,
    () => {
        configObj.value = JSON.parse(prop.config || '{}')
    }
)
onMounted(() => {
    configObj.value = JSON.parse(prop.config || '{}')
})
</script>
<template>
    <div class="panel-options" ref="rootElement">
        <el-collapse v-model="activeName">
            <el-collapse-item title="Panel Options" name="panel">
                <div class="item">
                    <div class="label">Title</div>
                    <div class="enter">
                        <el-input
                            type="text"
                            class="ctr-input"
                            v-model="configObj.title"
                            @change="emitConfigChange"
                        />
                    </div>
                </div>
                <div class="item">
                    <div class="label">Description</div>
                    <div class="enter">
                        <el-input
                            class="ctr-input area"
                            :rows="2"
                            type="textarea"
                            v-model="configObj.description"
                            @change="emitConfigChange"
                        />
                    </div>
                </div>
            </el-collapse-item>
        </el-collapse>
    </div>
</template>
<style scoped>
textarea {
    height: 50px;
}
.box-middle {
    display: flex;
    align-items: center;
}
.des {
    font-size: 12px;
    color: rgb(135 135 135);
}
wc-select.type {
    width: 120px;
}
.bi-icon {
    font-size: 12px;
    display: flex;
    align-items: center;
    color: rgb(38, 38, 38);
    margin: 0px 5px;
    padding: 3px;
    border-radius: 3px;
    transition: all 0.5s;
}
.bi-icon svg {
    width: 16px;
    height: 16px;
}
.bi-icon:hover {
    opacity: 0.7;
    cursor: pointer;
    color: #fff;
    background-color: #5b5b5b;
    border-color: #6c6c6c;
    transition: all 0.5s;
}
.form-list .item .att-name {
    margin: 0px 10px;
}
.input > input {
    width: 100%;
    box-sizing: border-box;
}
.att-name {
    margin-left: 10px;
    word-break: keep-all;
    text-align: right;
}

.form-list .item {
    margin-top: 5px;
    margin-bottom: 10px;
    padding-bottom: 8px;
    flex-wrap: wrap;
    border-bottom: 1px solid #dbdbdb;
}
.form-list .item .text input[type='text'] {
    width: 120px;
}
.opa-iocn {
    display: flex;
    width: 98px;
}
.select-bar {
    display: flex;
}
.select-bar .type {
    flex: 1;
}
.options {
    margin-bottom: 5px;
}
.options .item {
    padding-bottom: 10px;
    margin-bottom: 10px;
}
.options .text {
    margin-right: 10px;
}

.options .label {
    padding: 0px 20px;
    text-align: right;
}
.button-bar {
    padding-top: 10px;
    text-align: center;
}
.tools {
    padding: 15px;
    text-align: center;
}
.f-box {
    display: inline-flex;
    margin: 3px 0px;
}
</style>
