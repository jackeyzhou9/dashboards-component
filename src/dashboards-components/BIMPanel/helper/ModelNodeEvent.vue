<!-- 事件管理 -->
<template>
    <div class="w-100% h-100% flex flex-col">
        <div class="event-list-content">
            <div v-for="(item, index) in eventList" :key="index" class="event-item">
                <div class="event-item-header">
                    <div>{{ t('event') }}{{ index + 1 }}</div>
                    <i class="iconfont icon-shanchu cursor-pointer" @click="removeEvent(index)"></i>
                </div>
                <a-form :model="item" :colon="false" labelAlign="left" :labelCol="{ span: 6 }">
                    <a-form-item :label="t('eventType')">
                        <a-select v-model:value="item.eventType" @change="changeEvent(item)">
                            <a-select-option
                                v-for="(option, index) in eventOptions"
                                :key="index"
                                :value="option.value"
                                :disabled="
                                    eventList.some(
                                        ev => ev.eventType === option.value && ev !== item
                                    )
                                "
                            >
                                {{ t(option.label) }}
                            </a-select-option>
                        </a-select>
                    </a-form-item>
                    <template v-if="item.eventType === 'panel'">
                        <a-form-item :label="t('showPanel')">
                            <PanelTreeSelect
                                style="width: 100%"
                                :panelId="panelId"
                                v-model="item.showPanelList"
                                :disabledList="item.hidePanelList"
                                @update:model-value="updateEventList"
                            />
                        </a-form-item>
                        <a-form-item :label="t('hidePanel')">
                            <PanelTreeSelect
                                style="width: 100%"
                                :panelId="panelId"
                                v-model="item.hidePanelList"
                                :disabledList="item.showPanelList"
                                @update:model-value="updateEventList"
                            />
                        </a-form-item>
                    </template>
                    <template v-if="item.eventType === 'perspective'">
                        <a-form-item :label="t('switchPerspective')">
                            <a-select v-model:value="item.perspectiveId" @change="updateEventList">
                                <a-select-option
                                    v-for="(item, index) in perspOptions"
                                    :key="index"
                                    :value="item.value"
                                >
                                    {{ item.label }}
                                </a-select-option>
                            </a-select>
                        </a-form-item>
                    </template>
                </a-form>
            </div>
        </div>
        <div class="event-footer">
            <a-button v-if="isShowAddBtn" class="add-btn" type="dashed" ghost @click="addEvent">
                <template #icon>
                    <PlusOutlined />
                </template>
                {{ t('addEvent') }}
            </a-button>
        </div>
    </div>
</template>

<script setup lang="ts">
import PanelTreeSelect from './PanelTreeSelect.vue'
import { PlusOutlined } from '@ant-design/icons-vue'
import { useI18n } from '@/toolkit/translate'
import { EventItem, PerspectiveList } from './modelTypes'
import { cloneDeep } from 'lodash'
const { t } = useI18n()
// 事件类型
const eventOptions = [
    {
        label: 'panelConfiguration',
        value: 'panel'
    },
    {
        label: 'switchPerspective',
        value: 'perspective'
    }
]

const props = defineProps<{
    nodeId: string
    perspList: PerspectiveList[]
    panelId: string
    curEventList: EventItem[]
}>()

const emit = defineEmits<{
    (
        e: 'updateNodeEventList',
        evt: {
            id: string
            eventList: EventItem[]
        }
    ): void
}>()

const perspOptions = computed(() => {
    return props.perspList.map(item => {
        return {
            label: item.perspectiveData.name,
            value: item.perspectiveData.id
        }
    })
})
const nodeId = computed(() => props.nodeId)
const eventList = ref<EventItem[]>([])
const isShowAddBtn = computed(() => {
    return eventOptions.length > eventList.value.length
})
watch(
    () => props.curEventList,
    val => {
        eventList.value = val ? cloneDeep(val) : []
    },
    {
        immediate: true
    }
)

function addEvent() {
    // 找到未被选择的事件类型
    const selectedTypes = eventList.value.map(item => item.eventType)
    // 过滤出未被选择的选项
    const availableTypes = eventOptions.filter(opt => !selectedTypes.includes(opt.value))
    if (availableTypes.length > 0) {
        const firstType = availableTypes[0]
        eventList.value.push({
            eventType: firstType.value,
            showPanelList: [],
            hidePanelList: [],
            perspectiveId: null,
            deviceList: []
        })
        updateEventList()
    }
}

function removeEvent(index: number) {
    eventList.value.splice(index, 1)

    updateEventList()
}

/**
 * @description: 事件列表更新
 * @return {*}
 */
function updateEventList() {
    emit('updateNodeEventList', {
        id: nodeId.value,
        eventList: cloneDeep(eventList.value)
    })
}

function changeEvent(item: EventItem) {
    item.hidePanelList = []
    item.showPanelList = []
    item.perspectiveId = null
    item.deviceList = []
    updateEventList()
}
</script>
<style scoped lang="scss">
.event-list-content {
    display: flex;
    flex-direction: column;
    margin: 25px 0;
    gap: 14px;
    flex: auto;
    overflow: auto;
    .event-item {
        padding: 10px;
        background: rgba(255, 255, 255, 0.24);
        border-radius: 8px;
        .event-item-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-family: AlibabaPuHuiTi_2_65_Medium;
            font-size: 12px;
            color: #1b1d1f;
            margin-bottom: 10px;
        }
    }
}
.event-footer {
    width: 100%;
    padding: 10px;
    .add-btn {
        width: 100%;
        color: #000;
    }
}
</style>
