<template>
    <a-modal v-model:open="open" width="60%" :cancelText="null">
        <template #title>
            <Separate :title="t('encoder', true)" :notButtomLine="true" />
        </template>
        <div class="flex pl23px pr23px">
            <div class="w70% h450px border-1px border-solid border-[#E2E4F0] flex">
                <!-- 编码前json  -->
                <div
                    class="w35% flex flex-col p11px border-r-1px border-r-solid border-r-[#E2E4F0]"
                >
                    <p class="font-400 text-10px lh-10px">{{ t('beforeEncoding') }}json</p>
                    <BeautifyData :showData="beforeData" class="w100% flex-1"></BeautifyData>
                </div>

                <!-- 编写js内容 -->
                <div class="flex-1 flex flex-col pb-10px box-border">
                    <p class="pl45px mb2px color-#0000ff text-14px">fucntion (data) {</p>
                    <code-editor
                        v-model="code"
                        :options="{
                            contextmenu: false,
                            automaticLayout: true,
                            language: 'javascript',
                            theme: 'vs-light',
                            minimap: { enabled: false }
                        }"
                        class="flex-1"
                    ></code-editor>
                    <p class="pl45px mb0 color-#0000ff">}</p>
                    <div class="flex justify-end">
                        <a-button type="primary" class="mr-10px" @click="formatData">{{
                            t('run')
                        }}</a-button>
                    </div>
                </div>
            </div>

            <!-- 编码后json  -->
            <div
                class="ml12px p11px flex-1 h450px border-1px border-solid border-[#E2E4F0] flex flex-col"
            >
                <p class="font-400 text-10px lh-10px">{{ t('afterEncoding') }}json</p>
                <BeautifyData
                    v-if="newData"
                    :showData="newData"
                    class="w100% flex-1"
                ></BeautifyData>
            </div>
        </div>

        <!-- 保存按钮 -->
        <template #footer>
            <a-button key="submit" type="primary" @click="sumbitCode()">{{
                t('save', true)
            }}</a-button>
        </template>
    </a-modal>
</template>

<script setup lang="ts">
import { ref, defineModel, ModelRef } from 'vue'
import { useI18n } from '@/toolkit/translate'
import BeautifyData from './components/BeautifyData.vue'
import Separate from '@/stubs/Separate.vue'
import { CodeEditor } from '@common-components/index'
import { encoderData } from '../../helper/utils'
import { cloneDeep } from 'lodash'

const prop = defineProps<{
    dataSource: unknown[] | Record<string, unknown[]>
    sendCode?: string
}>()
const { t } = useI18n()
const open: ModelRef<boolean | undefined, string> = defineModel('open')
const code = ref()
const newData = ref<unknown[] | undefined>(undefined)
const $emit = defineEmits<{
    (e: 'saveCode', code: string): void
}>()

const beforeData = ref()
function formatBeforeData() {
    let dataSource = cloneDeep(prop.dataSource)
    if (Array.isArray(dataSource)) {
        dataSource = dataSource.slice(0, 10)
    } else {
        Object.keys(dataSource).forEach(ele => {
            if (Array.isArray(dataSource[ele])) {
                dataSource[ele] = dataSource[ele].slice(0, 10)
            }
        })
    }

    beforeData.value = dataSource
}
const formatData = () => {
    newData.value = encoderData(t, code.value || '', beforeData.value)
}
const sumbitCode = async () => {
    // 校验是否报错。报错无法提交
    const formatCode = await encoderData(t, code.value || '', beforeData.value)
    if (formatCode) {
        $emit('saveCode', code.value)
    }
}
watch(open, () => {
    code.value = prop.sendCode
    newData.value = undefined
    formatBeforeData()
    code.value && formatData()
})
</script>
<style scoped lang="scss"></style>
