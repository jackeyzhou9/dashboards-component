<!-- 添加视角组弹窗 -->
<template>
    <a-modal
        width="350px"
        :destroyOnClose="true"
        v-model:open="open"
        @ok="handleOk"
        @cancel="handleCancel"
        :closable="false"
        centered
    >
        <template #title>
            <Separate
                :title="t('selectPerspective', true)"
                :notButtomLine="true"
                :rightExtra="rightExtra"
            />
        </template>
        <div class="search-box">
            <a-input class="h-32px" v-model:value="searchValue" @change="fuzzySearchHandle">
                <template #prefix>
                    <i class="iconfont icon-sousuo color-#C8CAD8" style="font-size: 12px"></i>
                </template>
            </a-input>
        </div>
        <div class="persp-list">
            <div class="persp-item" v-for="item in perspList" :key="item.id">
                <div class="persp-item-name">{{ item.name }}</div>
                <a-checkbox v-model:checked="item.checked" />
            </div>
        </div>
    </a-modal>
</template>

<script lang="ts" setup>
interface DialogConfig {
    sourceData: PerspectiveList[]
    okCb?: (data: any) => void
    cancelCb?: () => void
}
import { RightExtraBtn } from '@/toolkit/types'
import { PerspectiveList } from './modelTypes'
import { useI18n } from '@/toolkit/translate'
import { CloseOutlined } from '@ant-design/icons-vue'
import Separate from '@/stubs/Separate.vue'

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

const searchValue = ref('')

/**
 * 弹窗确认回调
 */
const okCallback = ref<(data: any) => void>()
/**
 * 弹窗取消回调
 */
const cancelCallback = ref<() => void>()

/**
 * 视角列表
 */
const perspList = ref<
    {
        id: string
        name: string
        checked: boolean
    }[]
>([])

async function handleOk() {
    // 获取所有勾选的视角
    const selectedPerspectives = perspList.value.filter(item => item.checked)

    // 调用回调函数并传递勾选的视角数据
    if (okCallback.value) {
        okCallback.value(
            selectedPerspectives.map(item => {
                return {
                    id: item.id
                }
            })
        )
        handleCancel()
    }
}

async function handleCancel() {
    open.value = false
    searchValue.value = ''
}

/**
 * 原始视角列表数据（用于搜索恢复）
 */
const originalPerspList = ref<
    {
        id: string
        name: string
        checked: boolean
    }[]
>([])

function openDialog(config: DialogConfig) {
    open.value = true
    const mappedList = config.sourceData.map(item => {
        return {
            id: item.id,
            name: item.perspectiveData.name,
            checked: false
        }
    })
    perspList.value = mappedList
    originalPerspList.value = [...mappedList] // 保存原始数据

    if (config.okCb) {
        okCallback.value = config.okCb
    }
    if (config.cancelCb) {
        cancelCallback.value = config.cancelCb
    }
}

/**
 * 模糊搜索
 */
function fuzzySearchHandle() {
    const keyword = searchValue.value.trim().toLowerCase()

    // 如果关键词为空，恢复原始列表
    if (!keyword) {
        perspList.value = [...originalPerspList.value]
        return
    }

    // 过滤列表，只保留名称中包含关键词的项
    perspList.value = originalPerspList.value.filter(item =>
        item.name.toLowerCase().includes(keyword)
    )
}

defineExpose({
    openDialog
})
</script>

<style scoped lang="scss">
.persp-list {
    width: 100%;
    height: 355px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    padding: 0 30px;
    gap: 15px;
    .persp-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        .persp-item-name {
            font-family: AlibabaPuHuiTi_2_55_Regular;
            font-weight: 400;
            font-size: 12px;
            color: #1b1d1f;
            line-height: 17px;
            text-align: left;
            font-style: normal;
        }
    }
}

.search-box {
    width: 100%;
    margin-bottom: 16px;
    padding: 0px 30px;
}
</style>
