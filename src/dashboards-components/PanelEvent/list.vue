<template>
    <div class="panel-event-list">
        <a-form-item-rest>
            <a-form :model="formState" class="panel-event-form" ref="formRef">
                <div class="event-form-list" ref="listRef">
                    <div class="add-event--btn" @click="addEvent">
                        <PlusOutlined />
                    </div>
                    <el-scrollbar class="event-list--scrollbar" ref="scrollbarRef">
                        <div class="event-list--content">
                            <Item
                                v-for="(v, i) in formState.eventList"
                                :key="v.id"
                                :index="i"
                                :panelId="panelId"
                            />
                        </div>
                    </el-scrollbar>
                </div>
            </a-form>
        </a-form-item-rest>
    </div>
</template>

<script setup lang="ts">
import { PlusOutlined } from '@ant-design/icons-vue'
import { getEventDefaultItem } from './helper/contents'
import { useResizeObserver } from '@vueuse/core'
import { ElScrollbar } from 'element-plus'
import Item from './item.vue'
import { PanelClickEventItemType } from './helper/types'
import { createListContext } from './helper/useListContext'
import { Form } from 'ant-design-vue'
import { PropType } from 'vue'

const emit = defineEmits<{
    (e: 'update:list', value: PanelClickEventItemType[]): void
    (e: 'change', value: PanelClickEventItemType[]): void
}>()
const props = defineProps({
    /** 当前面板id，用于禁用面板选择 */
    panelId: {
        type: String,
        default: ''
    },
    /** 列表数据 */
    list: {
        type: Array as PropType<PanelClickEventItemType[]>,
        default: () => []
    }
})

const formRef = ref<InstanceType<typeof Form>>()
const listRef = ref<HTMLDivElement>()
const scrollbarRef = ref<InstanceType<typeof ElScrollbar>>()

const formState = computed({
    get: () => {
        return {
            eventList: props.list
        }
    },
    set: (v: { eventList: PanelClickEventItemType[] }) => {
        emit('update:list', v.eventList)
        emit('change', v.eventList)
    }
})

createListContext({ formState })

let timer = null
useResizeObserver(listRef, () => {
    updateScrollbar()
})

// 更新滚动条状态
function updateScrollbar() {
    clearTimeout(timer)
    timer = setTimeout(() => {
        scrollbarRef.value?.update()
    }, 200)
}
// 添加事件
function addEvent() {
    formState.value?.eventList.unshift(getEventDefaultItem())
}
// 校验
async function validate() {
    try {
        await formRef.value?.validate()
        return true
    } catch (_error: any) {
        // console.log(error)
        return false
    }
}

defineExpose({ validate })
</script>

<style scoped lang="scss">
.panel-event-list {
    height: 100%;
    .panel-event-form {
        height: 100%;
    }
    .event-form-list {
        max-height: 100%;
        display: flex;
        align-items: stretch;
        gap: 12px;
        padding-bottom: 14px;
        overflow-x: hidden;
        overflow-y: auto;
    }
    .add-event--btn {
        flex: none;
        display: flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;
        width: 36px;
        min-height: 184px;
        border-radius: 6px;
        border: 1px dashed #c8cad8;
        color: #4166ff;
        font-size: 14px;
        &:hover {
            border: 1px solid #4166ff;
        }
    }
    :deep(.event-list--scrollbar) {
        flex: 1;
        height: auto;
    }
    .event-list--content {
        display: flex;
        gap: 12px;
    }
}
</style>
