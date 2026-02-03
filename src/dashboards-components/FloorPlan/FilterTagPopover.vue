<template>
    <div class="filter-tag-popover">
        <CloseOutlined class="close-icon" @click="onClickClose" />
        <div class="filter-tag-header">
            <div class="header-title">
                <img src="./icons/tag.svg" alt="" />
                {{ t('iconLabel', true) }}
            </div>
            <div class="header-content">
                <a-checkbox v-model:checked="state.unlabeled">{{
                    t('unlabeled', true)
                }}</a-checkbox>
                <span class="divider-vertical"></span>
                <a-checkbox
                    v-model:checked="state.checkAll"
                    :indeterminate="indeterminate"
                    @change="onCheckAllChange"
                    :disabled="descList?.length === 0"
                    >{{ t('checkAll', true) }}</a-checkbox
                >
            </div>
        </div>
        <div class="filter-tag-content">
            <a-checkbox-group v-model:value="state.selectedList">
                <template v-for="v in descList" :key="v.icon">
                    <a-checkbox :value="v.icon">
                        <div class="tag-item">
                            <div class="tag-item-icon">
                                <img :src="getIconUrl(v.icon)" v-if="getIconUrl(v.icon)" alt="" />
                            </div>
                            <div class="tag-item-text">{{ v.desc }}</div>
                        </div>
                    </a-checkbox>
                </template>
            </a-checkbox-group>
        </div>
    </div>
</template>

<script setup lang="ts">
import { useI18n } from '@/toolkit/translate'
import { PropType, computed, reactive } from 'vue'
import { DescItem } from './types'
import { POINT_ICON_LIST } from './contents'
import { watch } from 'vue'
import { CloseOutlined } from '@ant-design/icons-vue'

const emit = defineEmits(['change', 'close'])
const props = defineProps({
    descList: {
        type: Array as PropType<DescItem[]>,
        default: () => []
    }
})

const { t } = useI18n()

const state = reactive({
    checkAll: true,
    unlabeled: true,
    selectedList: [] as string[]
})

// 全选状态
const indeterminate = computed(
    () => state.selectedList.length > 0 && state.selectedList.length < props.descList?.length
)
// 未标注列表
const unlabeledList = computed(() => {
    const list: string[] = []
    for (let i = 0; i < POINT_ICON_LIST.length; i++) {
        const item = POINT_ICON_LIST[i]
        if (!props.descList?.find(d => d.icon === item.label)) {
            list.push(item.label)
        }
    }
    return list
})
// 已选择列表
const selectedList = computed(() => {
    if (state.unlabeled) {
        if (state.selectedList.length === props.descList?.length) {
            return undefined
        }
        return state.selectedList.concat(unlabeledList.value)
    }
    return state.selectedList
})

watch(
    () => props.descList,
    val => {
        reset()
        state.selectedList = val?.map(v => v.icon) || []
    },
    { deep: true, immediate: true }
)
watch(
    () => state.selectedList,
    val => {
        state.checkAll = val.length === props.descList?.length
    },
    { immediate: true, deep: true }
)
watch(
    () => selectedList.value,
    val => {
        emit('change', val)
    }
)

// 获取图标地址
function getIconUrl(icon: string) {
    return POINT_ICON_LIST.find(v => v.label === icon)?.url || ''
}
// 全选
function onCheckAllChange() {
    state.selectedList = state.checkAll ? props.descList.map(v => v.icon) : []
}
// 重置
function reset() {
    state.checkAll = true
    state.unlabeled = true
    state.selectedList = []
}
// 关闭
function onClickClose() {
    emit('close')
}
</script>

<style scoped lang="scss">
.filter-tag-popover {
    width: 280px;
    max-height: 300px;
    min-height: 300px;
    padding: 0 0 26px;
    display: flex;
    flex-direction: column;
    position: relative;
    .close-icon {
        position: absolute;
        top: 6px;
        right: 6px;
        border-radius: 7px;
        padding: 4px;
        font-size: 12px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #1b1d1f;
    }
    :deep(.ant-checkbox-wrapper) {
        flex-direction: row-reverse;
        font-weight: 400;
        font-size: 12px;
        color: #1b1d1f;
        line-height: 20px;
        .ant-checkbox {
            margin-left: 6px;
        }
        span {
            padding: 0;
        }
    }
    .filter-tag-header {
        width: 100%;
        flex: none;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 26px 22px 16px 18px;
        user-select: none;
        .header-title {
            display: flex;
            align-items: center;
            font-weight: 500;
            font-size: 14px;
            color: #1b1d1f;
            line-height: 20px;
            img {
                width: 14px;
                height: 14px;
                flex: none;
                margin-right: 6px;
            }
        }
        .header-content {
            display: flex;
            align-items: center;
            .divider-vertical {
                margin: 0 5px;
                height: 10px;
                width: 0;
                border-left: 1px solid #e2e4f0;
            }
            :deep(.ant-checkbox-wrapper) {
                margin-right: 6px;
            }
        }
    }
    .filter-tag-content {
        padding: 0 18px;
        overflow-x: hidden;
        overflow-y: auto;
        flex: 1;
        height: 0;
        .ant-checkbox-group {
            display: block;
            width: 100%;
        }
        :deep(.ant-checkbox-wrapper) {
            --border-color: #e2e4f0;
            --border-hover-color: #4166ff;
            display: flex;
            align-items: center;
            justify-content: flex-start;
            width: 100%;
            height: 32px;
            background: #ffffff;
            border-radius: 6px;
            border: 1px solid var(--border-color);
            padding: 5px 10px;
            box-sizing: border-box;
            & + .ant-checkbox-wrapper {
                margin-top: 12px;
            }
            .ant-checkbox {
                flex: none;
            }
            span {
                flex: 1;
                overflow: hidden;
            }
            .tag-item {
                display: flex;
                align-items: center;
                overflow: hidden;
                user-select: none;
                .tag-item-icon {
                    width: 22px;
                    height: 22px;
                    flex: none;
                    margin-right: 10px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    img {
                        display: block;
                        max-width: 100%;
                        max-height: 100%;
                    }
                }
                .tag-item-text {
                    flex: 1;
                    font-weight: 400;
                    font-size: 12px;
                    color: #1b1d1f;
                    line-height: 20px;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
            }
            &.ant-checkbox-wrapper-checked,
            &:hover {
                border-color: var(--border-hover-color);
            }
        }
    }
}
</style>
