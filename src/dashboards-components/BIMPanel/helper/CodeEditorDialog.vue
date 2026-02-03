<!-- 添加视角组弹窗 -->
<template>
    <a-modal
        width="800px"
        :destroyOnClose="true"
        v-model:open="open"
        @ok="handleOk"
        @cancel="handleCancel"
        :closable="false"
        centered
    >
        <template #title>
            <Separate
                :title="`${title}${t('modelFunction', true)}`"
                :notButtomLine="true"
                :rightExtra="rightExtra"
            />
        </template>
        <a-tabs v-model:activeKey="activeKey" class="ml-10px mr-10px">
            <a-tab-pane key="enter" :tab="t('enterThePerspectiveFunction')"></a-tab-pane>
            <a-tab-pane key="exit" :tab="t('exitPerspectiveFunction')"></a-tab-pane>
        </a-tabs>
        <CodeEditor
            v-if="activeKey === 'enter'"
            v-model="enterCodeStr"
            :options="{
                language: 'javascript',
                contextmenu: false,
                automaticLayout: true,
                theme: 'vs-light',
                minimap: { enabled: false }
            }"
            class="code-box"
        />
        <CodeEditor
            v-else
            v-model="exitCodeStr"
            :options="{
                language: 'javascript',
                contextmenu: false,
                automaticLayout: true,
                theme: 'vs-light',
                minimap: { enabled: false }
            }"
            class="code-box"
        />
    </a-modal>
</template>

<script lang="ts" setup>
interface DialogConfig {
    codeStr: {
        enterCodeStr: string
        exitCodeStr: string
    }
    title: string
    okCb?: (data: any) => void
    cancelCb?: () => void
}
import { RightExtraBtn } from '@/toolkit/types'
import { useI18n } from '@/toolkit/translate'
import { CloseOutlined } from '@ant-design/icons-vue'
import Separate from '@/stubs/Separate.vue'
import { CodeEditor } from '@common-components/index'

const activeKey = ref('enter')
const { t } = useI18n()
// 控制弹窗开关
const open = ref(false)

const rightExtra: RightExtraBtn[] = [
    {
        type: '',
        label: '',
        icon: CloseOutlined,
        action: () => {
            handleCancel()
        },
        style: {
            color: '#1A1C41',
            border: 'none',
            width: '30px',
            height: '30px',
            'background-color': '#F6F6F6',
            'text-align': 'center',
            padding: '5px 9px'
        }
    }
]

const enterCodeStr = ref('')
const exitCodeStr = ref('')
const title = ref('')

/**
 * 弹窗确认回调
 */
const okCallback = ref<(data: any) => void>()
/**
 * 弹窗取消回调
 */
const cancelCallback = ref<() => void>()

async function handleOk() {
    // 获取所有勾选的视角

    // 调用回调函数并传递勾选的视角数据
    if (okCallback.value) {
        okCallback.value({
            enterCodeStr: enterCodeStr.value,
            exitCodeStr: exitCodeStr.value
        })
        handleCancel()
    }
}

async function handleCancel() {
    open.value = false
}

function openDialog(config: DialogConfig) {
    open.value = true
    if (config.codeStr) {
        enterCodeStr.value = config.codeStr.enterCodeStr
        exitCodeStr.value = config.codeStr.exitCodeStr
    }
    title.value = config.title || ''
    if (config.okCb) {
        okCallback.value = config.okCb
    }
    if (config.cancelCb) {
        cancelCallback.value = config.cancelCb
    }
}

defineExpose({
    openDialog
})
</script>

<style scoped lang="scss">
.code-box {
    height: 600px;
    background: #ffffff;
    // border: 1px solid #e2e4f0;
    padding: 10px 0;
    box-sizing: border-box;
}
</style>
