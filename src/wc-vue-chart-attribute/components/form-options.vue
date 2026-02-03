<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { FormOptionsType, OptionType, FormItemType } from '@/types'
import { ElSelect, ElOption, ElCollapse, ElDialog, ElCollapseItem, ElInput } from 'element-plus'

interface Props {
    config?: string
}
const prop = defineProps<Props>()
interface Emits {
    (e: 'configChange', value: FormOptionsType): void
}
const emit = defineEmits<Emits>()
const configObj = ref<FormOptionsType>(JSON.parse(prop.config || 'null'))
const rootElement = ref()
const dialogVisible = ref<boolean>(false)
const curOptions = ref<OptionType[]>([])
const selectOptiosn = ref<{ value: string; label: string }[]>([
    { value: 'input', label: '输入框' },
    { value: 'select', label: '选择框' },
    { value: 'checkbox', label: '复选框' }
])
const formList = ref<FormItemType[]>([])
const curItem = ref<FormItemType | null>(null)

const addItem = (item: FormItemType | null) => {
    const index = item ? formList.value.indexOf(item) : formList.value.length - 1
    formList.value.splice(index + 1, 0, {
        type: 'input',
        label: '',
        attr: ''
    })
    formList.value = [...formList.value]
    emitConfigChange()
}
const delItem = item => {
    formList.value = formList.value.filter(a => a != item)
    emitConfigChange()
}
const emitConfigChange = () => {
    const newConfigObj: FormOptionsType = { ...configObj.value }
    newConfigObj.formList = formList.value
    emit('configChange', newConfigObj)
}
const openDataSet = (item: FormItemType) => {
    curItem.value = item
    dialogVisible.value = true
    curOptions.value = curItem.value.options || []
    if (curOptions.value.length === 0) {
        curOptions.value = [{ label: '', value: '' }]
    }
}
const closeDataSet = () => {
    dialogVisible.value = false
}
const addOption = (item: OptionType) => {
    const index = curOptions.value.indexOf(item)
    curOptions.value.splice(index + 1, 0, { label: '', value: '' })
    curOptions.value = [...curOptions.value]
}
const delOption = (item: OptionType) => {
    const index = curOptions.value.indexOf(item)
    curOptions.value.splice(index, 1)
    curOptions.value = [...curOptions.value]
}
const onDialogSubmit = () => {
    if (curItem.value) curItem.value.options = [...curOptions.value]
    emitConfigChange()
    closeDataSet()
}

const activeName = ref(['panel'])
watch(
    () => prop.config,
    () => {
        setConfigObj()
    }
)
const setConfigObj = () => {
    configObj.value =
        JSON.parse(prop.config || 'null') ||
        ({
            formList: []
        } as FormOptionsType)
    if (!configObj.value?.formList) {
        configObj.value.formList = []
    }
    formList.value = configObj.value!.formList || []
}
onMounted(() => {
    setConfigObj()
})
</script>
<template>
    <div class="form-options" ref="rootElement">
        <el-collapse v-model="activeName">
            <el-collapse-item title="Form Options" name="panel">
                <div class="form-list">
                    <div class="item box-middle" v-for="item in formList">
                        <div class="select-bar">
                            <div class="att-name">类型</div>
                            <el-select
                                class="type"
                                v-model:model-value="item.type"
                                placeholder="Select"
                                @change="emitConfigChange"
                            >
                                <el-option
                                    v-for="item in selectOptiosn"
                                    :key="item.value"
                                    :label="item.label"
                                    :value="item.value"
                                />
                            </el-select>

                            <i
                                v-if="item.type === 'select'"
                                class="bi-icon bi-database"
                                @click="
                                    () => {
                                        openDataSet(item)
                                    }
                                "
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="16"
                                    height="16"
                                    fill="currentColor"
                                    viewBox="0 0 16 16"
                                >
                                    <path
                                        fill-rule="evenodd"
                                        d="M4.318 2.687C3.356 3.125 3 3.627 3 4c0 .374.356.875 1.318 1.313C5.234 5.729 6.536 6 8 6s2.766-.27 3.682-.687C12.644 4.875 13 4.373 13 4c0-.374-.356-.875-1.318-1.313C10.766 2.271 9.464 2 8 2s-2.766.27-3.682.687ZM13 5.698a4.92 4.92 0 0 1-.904.525C11.022 6.711 9.573 7 8 7s-3.022-.289-4.096-.777A4.92 4.92 0 0 1 3 5.698V7c0 .374.356.875 1.318 1.313C5.234 8.729 6.536 9 8 9s2.766-.27 3.682-.687C12.644 7.875 13 7.373 13 7V5.698ZM14 4c0-1.007-.875-1.755-1.904-2.223C11.022 1.289 9.573 1 8 1s-3.022.289-4.096.777C2.875 2.245 2 2.993 2 4v9c0 1.007.875 1.755 1.904 2.223C4.978 15.71 6.427 16 8 16s3.022-.289 4.096-.777C13.125 14.755 14 14.007 14 13V4Zm-1 4.698a4.92 4.92 0 0 1-.904.525C11.022 9.71 9.573 10 8 10s-3.022-.289-4.096-.777A4.92 4.92 0 0 1 3 8.698V10c0 .374.356.875 1.318 1.313C5.234 11.729 6.536 12 8 12s2.766-.27 3.682-.687C12.644 10.875 13 10.373 13 10V8.698Zm0 3c-.271.202-.58.378-.904.525C11.022 12.71 9.573 13 8 13s-3.022-.289-4.096-.777A4.916 4.916 0 0 1 3 11.698V13c0 .374.356.875 1.318 1.313C5.234 14.729 6.536 15 8 15s2.766-.27 3.682-.687C12.644 13.875 13 13.373 13 13v-1.302Z"
                                    />
                                </svg>
                            </i>
                        </div>
                        <div class="f-box">
                            <div class="att-name">名称</div>
                            <div class="text">
                                <el-input
                                    v-model:model-value="item.label"
                                    @change="emitConfigChange"
                                />
                            </div>
                        </div>
                        <div class="f-box">
                            <div class="att-name">属性</div>
                            <div class="text">
                                <el-input
                                    v-model:model-value="item.attr"
                                    @change="emitConfigChange"
                                />
                            </div>
                        </div>
                        <div class="opa-iocn">
                            <i
                                class="bi-icon plus"
                                @click="
                                    () => {
                                        addItem(item)
                                    }
                                "
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
                                    <path
                                        fill="currentColor"
                                        d="M480 480V128a32 32 0 0 1 64 0v352h352a32 32 0 1 1 0 64H544v352a32 32 0 1 1-64 0V544H128a32 32 0 0 1 0-64z"
                                    ></path>
                                </svg>
                            </i>
                            <i
                                class="bi-icon minus"
                                @click="
                                    () => {
                                        delItem(item)
                                    }
                                "
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
                                    <path
                                        fill="currentColor"
                                        d="M128 544h768a32 32 0 1 0 0-64H128a32 32 0 0 0 0 64"
                                    ></path>
                                </svg>
                            </i>
                        </div>
                    </div>
                </div>
                <div class="tools">
                    <button class="wc-button" primary type="button" @click="() => addItem(null)">
                        <span>添加表单</span>
                    </button>
                </div>
            </el-collapse-item>
        </el-collapse>
        <el-dialog
            v-model="dialogVisible"
            title="Options"
            @close="() => closeDataSet()"
            style="width: 600px"
        >
            <div class="options">
                <div class="item box-middle" v-for="item in curOptions">
                    <div class="label box-middle">
                        <div class="text">Label:</div>
                        <input
                            type="text"
                            :value="item.label"
                            @change="(e: any) => (item.label = e.currentTarget?.value)"
                        />
                    </div>
                    <div class="value box-middle">
                        <div class="text">value:</div>
                        <input
                            type="text"
                            :value="item.value"
                            @change="(e: any) => (item.value = e.currentTarget?.value)"
                        />
                    </div>
                    <div class="opa-iocn">
                        <i class="bi-icon plus" @click="() => addOption(item)">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
                                <path
                                    fill="currentColor"
                                    d="M480 480V128a32 32 0 0 1 64 0v352h352a32 32 0 1 1 0 64H544v352a32 32 0 1 1-64 0V544H128a32 32 0 0 1 0-64z"
                                ></path>
                            </svg>
                        </i>

                        <i class="bi-icon minus" @click="() => delOption(item)">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
                                <path
                                    fill="currentColor"
                                    d="M128 544h768a32 32 0 1 0 0-64H128a32 32 0 0 0 0 64"
                                ></path>
                            </svg>
                        </i>
                    </div>
                </div>

                <div class="button-bar">
                    <button type="button" class="wc-button" primary @click="() => onDialogSubmit()">
                        确定
                    </button>
                    <button type="button" class="wc-button" @click="() => closeDataSet()">
                        取消
                    </button>
                </div>
            </div>
        </el-dialog>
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
    display: flex;
    align-items: center;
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
}
.select-bar {
    display: flex;
    margin: 5px 0px;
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
    margin: 5px 0px;
}
.f-box .text {
    margin-left: 0px;
}
.form-options .el-select {
    min-width: 95px;
    width: 95px;
}
.form-options .el-input__wrapper {
    min-width: 75px;
    width: 75px;
}
</style>
