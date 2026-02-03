<!-- 行列转换弹窗 -->
<template>
    <a-modal
        :width="602"
        :destroyOnClose="true"
        v-model:open="openModal"
        @ok="handleOk"
        @cancel="emit('closeModal')"
        :closable="false"
        :maskClosable="false"
        centered
        :bodyStyle="{ padding: '30px' }"
    >
        <template #title>
            <Separate
                :title="t('rowAndColumnSwitching')"
                :notButtomLine="true"
                :rightExtra="rightExtra"
            />
        </template>

        <div class="row-column-transfer">
            <div class="flex-box">
                <div class="title-icon-cls">
                    <div>
                        {{ t('remainingFields', true) }}
                    </div>
                </div>
                <VueDraggable
                    class="draggable-list"
                    v-model="propertyCloneList"
                    :animation="150"
                    ghostClass="ghost"
                    group="people"
                >
                    <div v-for="item in propertyCloneList" :key="item.key" class="proper-list">
                        {{ item.key }}
                    </div>
                </VueDraggable>
            </div>
            <div class="flex-box">
                <div class="title-icon-cls">
                    <ColumnIon class="icon-cls" />
                    <div>
                        {{ t('column', true) }}
                    </div>
                </div>
                <VueDraggable
                    class="draggable-list"
                    v-model="columsCloneList"
                    :animation="150"
                    ghostClass="ghost"
                    group="people"
                >
                    <div v-for="item in columsCloneList" :key="item.key" class="proper-list">
                        {{ item.key }}
                    </div>
                </VueDraggable>
            </div>
            <div class="flex-box">
                <div class="title-icon-cls">
                    <RowIcon class="icon-cls" />
                    <div>
                        {{ t('row', true) }}
                    </div>
                </div>
                <VueDraggable
                    class="draggable-list"
                    v-model="rowCloneList"
                    :animation="150"
                    group="people"
                    ghostClass="ghost"
                >
                    <div v-for="item in rowCloneList" :key="item.key" class="proper-list">
                        {{ item.key }}
                    </div>
                </VueDraggable>
            </div>
            <div class="flex-box">
                <div class="title-icon-cls">
                    <ValuesIcon class="icon-cls" />
                    <div>
                        {{ t('value', true) }}
                    </div>
                </div>
                <VueDraggable
                    class="draggable-list"
                    v-model="valueCloneList"
                    :animation="150"
                    group="people"
                    ghostClass="ghost"
                >
                    <div v-for="item in valueCloneList" :key="item.key" class="proper-list">
                        {{ item.key }}
                    </div>
                </VueDraggable>
            </div>
        </div>
    </a-modal>
</template>

<script setup lang="ts">
import { VueDraggable } from 'vue-draggable-plus'
import Separate from '@/stubs/Separate.vue'
import { useI18n } from '@/toolkit/translate'
import { RightExtraBtn } from '@/toolkit/types'
import { CloseOutlined } from '@ant-design/icons-vue/lib/icons'
import { cloneDeep } from 'lodash'
import ColumnIon from '@/components/icon/ColumnIon.vue'
import RowIcon from '@/components/icon/RowIcon.vue'
import ValuesIcon from '@/components/icon/ValuesIcon.vue'
import { PorpertyObj } from '../../helper/types'

const { t } = useI18n()

const props = defineProps<{
    // 弹窗是否打开
    openModal: boolean
    propertyList: PorpertyObj[]
    rows?: PorpertyObj[]
    columns?: PorpertyObj[]
    valueList?: PorpertyObj[]
}>()

const emit = defineEmits<{
    (e: 'closeModal'): void
    (e: 'handleOk', saveData): void
}>()

const openModal = computed<boolean>(() => props.openModal)

watch(
    () => [props.propertyList, props.rows, props.columns, props.valueList],
    ([propertyVal, rowVal, columnVal, valueVal]) => {
        propertyCloneList.value = cloneDeep(propertyVal || [])
        rowCloneList.value = cloneDeep(rowVal || [])
        columsCloneList.value = cloneDeep(columnVal || [])
        valueCloneList.value = cloneDeep(valueVal || [])
    }
)

// 操作按钮
const rightExtra: RightExtraBtn[] = [
    {
        type: '',
        label: '',
        icon: CloseOutlined,
        action: () => {
            emit('closeModal')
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

/**
 * 属性列表
 */
const propertyCloneList = shallowRef<PorpertyObj[]>([])
const rowCloneList = shallowRef<PorpertyObj[]>([])
const columsCloneList = shallowRef<PorpertyObj[]>([])
const valueCloneList = shallowRef<PorpertyObj[]>([])

/**
 * 确认按钮
 */
function handleOk() {
    const data = {
        propertyList: toRaw(propertyCloneList.value),
        rows: toRaw(rowCloneList.value),
        columns: toRaw(columsCloneList.value),
        valueList: toRaw(valueCloneList.value)
    }
    emit('handleOk', data)
}
</script>
<style scoped lang="scss">
.row-column-transfer {
    display: grid;
    grid-template-columns: 260px 260px;
    grid-gap: 22px;
    & .draggable-list {
        height: 232px;
        overflow-y: overlay;
        border-radius: 6px;
        border: 1px solid #e2e4f0;
        padding: 8px;
        & .proper-list {
            height: 31px;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
            background: #e7ecff;
            border-radius: 6px;
            padding: 0 12px;
            line-height: 31px;
            cursor: move;
            &:not(:last-child) {
                margin-bottom: 8px;
            }
        }
    }

    .title-icon-cls {
        display: flex;
        align-items: center;
        margin-bottom: 10px;
        & .icon-cls {
            margin-right: 6px;
        }
    }
}
</style>
