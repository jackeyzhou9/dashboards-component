<template>
    <a-popover
        v-model:open="visiblePopover"
        placement="top"
        trigger="click"
        overlayClassName="point-icon-popover"
    >
        <template #content>
            <div class="icon-list">
                <template v-for="v in POINT_ICON_LIST" :key="v.value">
                    <div
                        class="icon-item"
                        :class="{
                            'is-disabled':
                                disabledList.includes(v.label) && currentIcon !== v.label,
                            'is-selected': currentIcon === v.label
                        }"
                    >
                        <a-button shape="circle" @click="onSelectIcon(v)">
                            <template #icon>
                                <img :src="v.url" alt="" />
                            </template>
                        </a-button>
                    </div>
                </template>
            </div>
        </template>
        <a-button class="point-icon-btn">
            <div class="point-icon-content">
                <img :src="iconUrl" v-if="iconUrl" alt="" />
            </div>
            <DownOutlined />
        </a-button>
    </a-popover>
</template>

<script setup lang="ts">
import { PropType, computed, ref } from 'vue'
import { POINT_ICON_LIST } from './contents'
import { DownOutlined } from '@ant-design/icons-vue'

const emit = defineEmits(['update:modelValue', 'change'])
const props = defineProps({
    modelValue: {
        type: String,
        default: ''
    },
    disabledList: {
        type: Array as PropType<string[]>,
        default: () => []
    }
})

const visiblePopover = ref(false)
const currentIcon = computed({
    get: () => props.modelValue,
    set: v => {
        emit('update:modelValue', v)
        emit('change', v)
    }
})
const iconUrl = computed(() => POINT_ICON_LIST.find(v => v.label === currentIcon.value)?.url || '')

// 选择图标
function onSelectIcon(v: ArrayType<typeof POINT_ICON_LIST>) {
    if (props.disabledList.includes(v.label) && currentIcon.value !== v.label) return
    currentIcon.value = v.label
    visiblePopover.value = false
}
</script>

<style scoped lang="scss">
.point-icon-btn {
    display: flex;
    align-items: center;
    width: 86px;
    border: 1px solid #e2e4f0;
    padding: 4px 4px 4px 10px;
    box-sizing: border-box;
    .point-icon-content {
        flex: 1;
        margin-right: 6px;
        img {
            display: block;
            width: 24px;
            height: 24px;
            margin: 0 auto;
        }
    }
    &:hover,
    &:active {
        border-color: #4166ff;
    }
    &.ant-popover-open {
        border-color: #4166ff;
    }
    .anticon {
        width: 23px;
        height: 23px;
        background: #f6f6f6;
        border-radius: 5px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #1f2029;
        font-size: 12px;
    }
}
</style>
<style lang="scss">
.point-icon-popover {
    .icon-list {
        display: flex;
        flex-wrap: wrap;
        max-width: 200px;
        .icon-item {
            flex: 1 1 33.333%;
            display: flex;
            justify-content: center;
            align-items: center;
            margin-top: 5px;
            max-width: 33.333%;
            &.is-disabled {
                opacity: 0.5;
                .ant-btn {
                    cursor: not-allowed;
                    background: rgba(0, 0, 0, 0.1);
                }
            }
            &.is-selected {
                .ant-btn {
                    background: rgba(0, 0, 0, 0.1);
                }
            }
        }
        .ant-btn {
            width: 32px;
            height: 32px;
            padding: 5px;
            border: none;
            img {
                width: 22px;
                height: 22px;
                display: block;
            }
            &:hover {
                background: rgba(0, 0, 0, 0.1);
            }
        }
    }
}
</style>
