<!-- 当前对象的警报 -->
<template>
    <div class="active-object-alarm-container">
        <div class="add-condition-btn">
            <el-button
                :disabled="!isAddConditionEnable()"
                type="primary"
                link
                @click="addCondition"
            >
                <template #icon>
                    <i class="iconfont icon-tianjia"></i>
                </template>
                {{ $t('addCondition') }}
            </el-button>
        </div>

        <el-collapse v-model:model-value="activeNames" class="cond-collapse">
            <el-collapse-item v-for="(alarm, index) in alarmList" :name="alarm.id" :key="alarm.id">
                <template #title>
                    <div>{{ `${$t('condition')} ${index + 1}` }}</div>
                    <div @click="delAlarm($event, alarm.id, index)" class="icon-del">
                        <img src="../../icon/delete-icon.svg" />
                    </div>
                </template>
                <div class="condition-container">
                    <div class="condition-item">
                        <el-select
                            v-model="alarm.limit"
                            class="condition-rule-text-select"
                            :placeholder="$t('pleaceSelect')"
                            @change="changeData"
                        >
                            <el-option
                                v-for="ruleText in ruleOption"
                                :key="ruleText.value"
                                :label="ruleText.label"
                                :value="ruleText.value"
                            ></el-option>
                        </el-select>
                        <el-input-number
                            @change="changeData"
                            v-if="
                                currentInstructionsType === 'number' ||
                                currentInstructionsType === 'integer'
                            "
                            :placeholder="$t('pleaseInput')"
                            :controls="false"
                            class="condition-rule-value-input"
                            v-model="alarm.alarmValue"
                        />
                        <el-select
                            @change="changeData"
                            v-else
                            class="condition-rule-value-input"
                            v-model="alarm.alarmValue"
                        >
                            <el-option
                                v-for="(alarmValItem, index) in alarmValueOptions"
                                :key="index"
                                :label="alarmValItem.label"
                                :value="alarmValItem.value"
                                :disabled="setDisabledSelect(alarm.id, alarmValItem.value)"
                            ></el-option>
                        </el-select>
                        <el-input
                            @change="changeData"
                            :placeholder="$t('alarmContent')"
                            class="condition-rule-content-input"
                            v-model="alarm.content"
                        ></el-input>

                        <!--  温控器组件 和 NumSlider1 警报样式配置 -->
                        <template
                            v-if="
                                currentObject?.name === 'TemperatureControl' ||
                                currentObject?.name === 'NumSlider1'
                            "
                        >
                            <template v-for="propKey in colorPropsKey" :key="propKey">
                                <AlarmColor
                                    :propKey="propKey"
                                    :value="alarm.style?.[propKey]"
                                    @update:value="val => updateAlarmStyle(alarm, propKey, val)"
                                />
                            </template>
                            <el-checkbox
                                v-model="alarm.style.unitShow"
                                :label="$t('unit')"
                                @change="changeData"
                            />
                        </template>
                    </div>
                    <div class="condition-rule-content-style">
                        <template v-if="statusName.includes(currentObject?.name || '')">
                            <GraphicConfig
                                :currentType="currentObject?.name"
                                :currentId="props.config?.ObjectActiveId"
                                :styleDefault="alarm.style"
                                @changeGraphic="changeGraphic($event, alarm)"
                            />
                        </template>
                    </div>
                </div>
            </el-collapse-item>
        </el-collapse>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import useTranslate from '@/hook/useTranslate'
import { AlarmDataType, ControllerOptionsType, ObjectType } from '@/types'
import { cloneDeep } from 'lodash'
import { generateRandomUID } from '@/lib/common'
import GraphicConfig from './graphicConfig.vue'
import * as defaultStyleObj from '@/defaultCompData'
import {
    ElSelect,
    ElOption,
    ElInput,
    ElInputNumber,
    ElButton,
    ElCollapse,
    ElCollapseItem,
    ElCheckbox
} from 'element-plus'
import AlarmColor from './styleComp/AlarmColor.vue'

const { $t } = useTranslate()
const colorPropsKey = ['progressBarColor', 'contentColor', 'unitColor'] as const
const props = defineProps<{
    config?: ControllerOptionsType
}>()

interface Emits {
    (e: 'configChange', value: any): void
}
const emit = defineEmits<Emits>()

// 状态组件名称
const statusName = [
    'Status1',
    'Status2',
    'Status3',
    'Status4',
    'Status5',
    'Status6',
    'Status7',
    'StatusCompLevel',
    'StatusCompVertical'
]

// 当前面板控制组件配置项
const curPanelConfig = ref<ControllerOptionsType>()

const activeNames = ref<string[]>([])
const alarmList = ref<AlarmDataType[]>([])
const isMyChange = ref(false)
watch(
    () => props.config,
    val => {
        if (isMyChange.value) {
            isMyChange.value = false
            return
        }
        curPanelConfig.value = cloneDeep(val)
        const curObj = val?.ObjectList.find(item => item.id === val.ObjectActiveId)
        if (curObj) {
            alarmList.value = cloneDeep(curObj.alarmList || [])
            // 设置警报的手风情展开的id
            activeNames.value = alarmList.value.map((_item, _index) => _item.id) || []
        } else {
            alarmList.value = []
        }
    },
    {
        immediate: true,
        deep: true
    }
)

/**
 * 当前object
 */
const currentObject = computed(() => {
    return cloneDeep(
        curPanelConfig.value?.ObjectList?.find(
            item => item.id === curPanelConfig.value?.ObjectActiveId
        )
    )
})

// 当前object 的 instructions
const currentInstructions = computed(() => {
    return cloneDeep(
        curPanelConfig.value?.GroupInstructions?.find(
            item => item.objectId === curPanelConfig.value?.ObjectActiveId
        )
    )
})

// 当前选择指令的type "number" | "string" | "boolean" | "integer"
const currentInstructionsType = computed(() => {
    return currentInstructions.value?.template?.type || 'string'
})

const ruleOption = computed<{ label: string; value: string }[]>(() => {
    if (currentInstructionsType.value === 'string') {
        return [
            {
                label: '=',
                value: '='
            }
        ]
    } else if (
        currentInstructionsType.value === 'number' ||
        currentInstructionsType.value === 'integer'
    ) {
        return [
            {
                label: '=',
                value: '='
            },
            {
                label: '≥',
                value: '≥'
            },
            {
                label: '≤',
                value: '≤'
            }
        ]
    } else if (currentInstructionsType.value === 'boolean') {
        return [
            {
                label: '=',
                value: '='
            }
        ]
    } else {
        return [
            {
                label: '=',
                value: '='
            }
        ]
    }
})

const alarmValueOptions = computed(() => {
    const enumList =
        currentInstructions.value?.template?.enum ||
        (currentInstructionsType.value === 'boolean' ? [false, true] : [])
    return enumList.map((item: any) => {
        return {
            label: item,
            value: item
        }
    })
})

// 添加条件
function addCondition() {
    const key = currentObject.value?.name?.replace(/\d/g, '')
    const defaultStyle = (defaultStyleObj[`${key}DefaultStyle` as keyof typeof defaultStyleObj] ||
        {}) as ObjectType['style']
    const tempDefaultStyle = {
        contentColor: '#1B1D1F',
        unitColor: '#1B1D1F',
        progressBarColor: '#4166FF',
        unitShow: true
    }
    const numSlider1DefaultStyle = {
        contentColor: '#F2F2F2',
        unitColor: '#F2F2F2',
        progressBarColor: '#4166FF',
        unitShow: true
    }
    const defaultStyleMap: any = {
        TemperatureControl: tempDefaultStyle,
        NumSlider1: numSlider1DefaultStyle,
        StatusCompLevel: defaultStyle,
        StatusCompVertical: defaultStyle
    }
    const id = generateRandomUID()
    alarmList.value.push({
        id,
        limit: '',
        alarmValue: undefined,
        content: '',
        style: defaultStyleMap[currentObject.value?.name || 'StatusCompLevel']
    })
    activeNames.value.push(id)
    changeData()
}

function changeGraphic(event: any, alarm: AlarmDataType) {
    if (currentObject.value) {
        alarm.style = event
    }
    changeData()
}

// 删除警报
function delAlarm(eve: any, alarmId: any = undefined, index: any) {
    eve.stopPropagation()
    activeNames.value.splice(index, 1)
    alarmList.value.splice(
        alarmList.value.findIndex(item => item.id === alarmId),
        1
    )

    changeData()
}

function isAddConditionEnable() {
    return !!currentInstructions.value?.state
}

function setDisabledSelect(id: string = '', val: string) {
    const index = alarmList.value.findIndex(item => item.id !== id && item.alarmValue === val)
    return index > -1
}

// 改变数据
function changeData() {
    const config = cloneDeep(curPanelConfig.value)
    const curObj = config?.ObjectList.find(item => item.id === currentObject.value?.id)
    if (curObj) {
        curObj.alarmList = cloneDeep(alarmList.value)
    }
    isMyChange.value = true
    emit('configChange', config)
}
// 添加更新样式的方法
function updateAlarmStyle(alarm: AlarmDataType, key: string, value: string) {
    if (alarm.style) {
        alarm.style[key] = value
        changeData()
    }
}
</script>

<style scoped lang="scss">
.active-object-alarm-container {
    width: 100%;
}
.add-condition-btn {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 6px;
    & > :deep(.el-button) {
        display: flex;
        align-items: center;
        color: #4166ff;
        font-size: 12px;
        .iconfont {
            font-size: 11px;
            font-weight: bold;
        }
    }
}
.condition-item {
    width: 100%;
    height: 53px;
    display: flex;
    align-items: center;
    border-bottom: 1px solid #e2e4f0;
    gap: 6px;
    .condition-rule-content-input {
        width: 260px;
    }
    .condition-rule-value-input {
        width: 150px;
        & :deep(.el-input__inner) {
            text-align: left;
        }
    }
}
.icon-del {
    margin: 0 8px 0 auto;
}
.icon-shanchu {
    font-size: 18px;
}
</style>
<style lang="scss">
.condition-rule-text-select.el-select {
    width: 30px;
    min-width: 60px;
    .el-select__suffix {
        display: none;
    }
    .el-select__wrapper {
        padding: 0;
        text-align: center;
    }
}

.cond-collapse .el-collapse-item__wrap {
    background: #f6f6f6;
    border-radius: 6px;
    margin: 6px 0;
    .el-collapse-item__content {
        padding: 0 12px;
    }
}

.condition-rule-content-style {
    .el-collapse-item__header {
        background: transparent;
    }
}
</style>
