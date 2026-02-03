<template>
    <a-modal
        v-model:open="state.visible"
        :title="t('iconLabel', true)"
        @ok="onOk"
        width="345px"
        :maskClosable="false"
        :closable="false"
        @cancel="onCancel"
        wrapClassName="floor-plan-tag-modal"
    >
        <a-form labelAlign="right" autocomplete="off" :model="state" ref="formRef">
            <template v-for="(item, i) in state.descList" :key="item.uuid">
                <a-form-item
                    :name="['descList', i, 'desc']"
                    :rules="{
                        required: true,
                        message: `${t('pleaseEnterADescription', true)}`,
                        trigger: ['change', 'blur']
                    }"
                >
                    <a-input
                        v-model:value="item.desc"
                        :placeholder="`${t('pleaseEnterADescription', true)}`"
                    >
                        <template #addonBefore>
                            <IconPopover v-model="item.icon" :disabled-list="selectedIconList" />
                        </template>
                    </a-input>
                    <a-button class="del-btn" @click="delConfig(i)">
                        <template #icon>
                            <MinusOutlined />
                        </template>
                    </a-button>
                </a-form-item>
            </template>
            <a-button @click="addDesc" class="add-btn" type="dashed" block v-if="!isDisabled">{{
                t('addDescription', true)
            }}</a-button>
        </a-form>
    </a-modal>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import { reactive } from 'vue'
import { useI18n } from '@/toolkit/translate'
import { v4 as uuidv4 } from 'uuid'
import scrollIntoView from 'scroll-into-view-if-needed'
import { DEFAULT_POINT_ICON_KEY, POINT_ICON_LIST } from './contents'
import { MinusOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import IconPopover from './IconPopover.vue'
import { PromiseAwait } from '@/toolkit/promiseAwait'
import { DescItem } from './types'
import { apiInstance } from '@/service/initApi'

const awaitKey = `modal_${Math.random().toString(36).slice(2)}`

const { t } = useI18n()

const formRef = ref()
const state = reactive({
    id: '',
    visible: false,
    descList: [] as DescItem[],
    awaitEv: new PromiseAwait()
})
const selectedIconList = computed(() => state.descList.map(v => v.icon))
const isDisabled = computed(() => state.descList.length >= POINT_ICON_LIST.length)

// 检测表单
async function checkForm() {
    try {
        await formRef.value?.validate()
        return true
    } catch (_error: any) {
        message.error(t('pleaseCompleteTheFormInformationFirst', true))
    }
    return false
}
// 重置数据
function reset() {
    state.id = ''
    state.descList = []
    state.awaitEv.clear()
    nextTick(() => {
        formRef.value?.clearValidate()
    })
}
// 添加描述
async function addDesc() {
    if (isDisabled.value) return
    const valid = await checkForm()
    if (valid) {
        let icon =
            POINT_ICON_LIST.find(v => !state.descList.some(d => d.icon === v.label))?.label || ''
        // 如果只有一个，优先用默认图标
        if (!state.descList.length) {
            icon = DEFAULT_POINT_ICON_KEY
        }
        state.descList.push({ uuid: `${uuidv4()}`, icon, desc: '' })
    }
    scrollToBottom()
}
// 滚动到最后一个
function scrollToBottom() {
    nextTick(() => {
        const btn = document.querySelector('.floor-plan-tag-modal .add-btn')
        btn && scrollIntoView(btn)
    })
}
// 打开弹窗
function open(id: string, list: DescItem[]) {
    state.visible = true
    reset()
    state.id = id || ''
    state.descList = (list || []).map(v => ({ ...v }))
    // 如果没有描述，添加一个
    if (state.descList.length === 0) {
        addDesc()
    }
    scrollToBottom()
    return new Promise((resolve, reject) => {
        state.awaitEv.on(awaitKey, resolve, reject)
    })
}
// 确认
async function onOk() {
    const valid = await checkForm()
    if (!valid) return
    const descList = state.descList.map(v => ({ icon: v.icon, desc: v.desc, uuid: v.uuid }))
    if (state.id) {
        await apiInstance.bp.updateIndoorMap(Number(state.id), {
            extension: { descList }
        })
        message.success(t('saveSuccess', true))
    }
    state.awaitEv.resolve(awaitKey, descList)
    state.visible = false
    reset()
}
// 取消
function onCancel() {
    state.awaitEv.reject(awaitKey)
    state.visible = false
    reset()
}
// 删除配置
function delConfig(index: number) {
    state.descList.splice(index, 1)
}

defineExpose({ open })
</script>

<style lang="scss">
.floor-plan-tag-modal {
    .ant-modal-header {
        margin: 0;
        .ant-modal-title {
            background: #fff;
            padding: 20px 30px 10px;
        }
    }
    .ant-modal-body {
        padding: 10px 15px;
    }
    .ant-modal-footer {
        background: #fff;
        margin: 0;
    }
    .ant-form {
        --border-color: #e2e4f0;
        --border-hover-color: #4166ff;
        max-height: 400px;
        overflow-y: auto;
        padding: 0 15px;
        .ant-form-item {
            margin-bottom: 12px;
            .ant-input-group-wrapper {
                border-color: var(--border-color);
                &:focus,
                &:hover {
                    border-color: var(--border-hover-color);
                    .point-icon-btn {
                        border-color: var(--border-hover-color);
                    }
                }
                .ant-input-group-addon {
                    padding: 0;
                    border: 1px solid var(--border-color);
                    position: relative;
                    right: -1px;
                    &:focus,
                    &:hover {
                        border-color: var(--border-hover-color);
                        z-index: 1;
                    }
                }
                .point-icon-btn {
                    width: 60px;
                    border: 0;
                    height: 30px;
                    .point-icon-content {
                        flex: none;
                        img {
                            width: 22px;
                            height: 22px;
                        }
                    }
                    .anticon {
                        background: transparent;
                        width: auto;
                        height: auto;
                    }
                }
            }
            &.ant-form-item-has-error {
                --border-color: #ff4d4f;
                --border-hover-color: #ff4d4f;
            }
            .ant-form-item-control-input-content {
                padding-right: 40px;
                box-sizing: border-box;
                position: relative;
                .del-btn {
                    position: absolute;
                    right: 0;
                    top: 50%;
                    margin-top: -13px;
                    width: 26px;
                    height: 26px;
                    border-radius: 6px;
                    padding: 0;
                    &.ant-btn-default {
                        background: #f6f6f6;
                        border-color: #f6f6f6;
                        color: #1f2029;
                    }
                    &.ant-btn-primary {
                        background: var(--border-hover-color);
                        border-color: var(--border-hover-color);
                        color: #fff;
                    }
                    &:hover {
                        opacity: 0.8;
                    }
                }
            }
        }
    }
    .add-btn {
        border-color: var(--border-color);
        &:hover,
        &:focus {
            border-color: var(--border-hover-color);
        }
    }
}
</style>
