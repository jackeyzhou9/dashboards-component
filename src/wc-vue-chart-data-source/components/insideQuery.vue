<template>
    <div ref="insideRef" class="inside">
        <div class="inside-box">
            <div style="display: flex; justify-content: space-between">
                <el-form-item :label="`${$t('selectRegion')}：`" class="flex-1">
                    <el-cascader
                        :placeholder="$t('pleaceSelect')"
                        style="width: 80%"
                        v-model="insideObj!.positionsSel"
                        :options="positionOptions"
                        clearable
                        :props="sendProps"
                        @change="notify"
                    />

                    <el-checkbox
                        v-model="insideObj!.isCascaded"
                        style="margin-left: 10px"
                        @change="notify"
                    />
                    <el-tooltip :content="$t('currentAreaAndBelow')">
                        <el-icon style="color: black; margin-left: 6px">
                            <img :src="iconProblem" alt="" />
                        </el-icon>
                    </el-tooltip>
                </el-form-item>
                <el-form-item
                    v-if="Object.prototype.hasOwnProperty.call(insideObj, 'cycleSel')"
                    class="flex-1"
                    :label="`${$t('selectCycle')}：`"
                >
                    <el-select
                        v-model:model-value="insideObj!.cycleSel"
                        style="width: 100%"
                        :placeholder="$t('selectCycle')"
                        clearable
                        @change="cycleChange"
                    >
                        <el-option
                            v-for="item in cycleOptions"
                            :value="item.value"
                            :label="item.label"
                            :key="item.value"
                        ></el-option>
                    </el-select>
                </el-form-item>
            </div>
            <el-form-item
                v-if="insideObj?.statusOptions?.length"
                style="margin-top: 10px"
                :label="`${$t('selectStatus')}：`"
            >
                <el-checkbox-group v-model="insideObj!.statusSel" @change="changeCheckbox">
                    <el-checkbox
                        v-for="checkItem in insideObj!.statusOptions"
                        :label="checkItem.label"
                        :value="checkItem.value"
                        :key="checkItem.value"
                    />
                </el-checkbox-group>
            </el-form-item>
        </div>
        <div class="inside-box">
            <el-form-item :label="`${$t('listDisplay')}：`">
                <el-checkbox-group v-model="insideObj!.listSelected" @change="changeCheckbox">
                    <el-checkbox
                        v-for="checkItem in insideObj!.listOptions"
                        :label="checkItem.label"
                        :value="checkItem.value"
                        :key="checkItem.value"
                    />
                </el-checkbox-group>
            </el-form-item>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import {
    ElCheckboxGroup,
    ElCheckbox,
    ElFormItem,
    ElSelect,
    ElOption,
    ElCascader,
    ElIcon,
    ElTooltip
} from 'element-plus'
import useTranslate from '@/hook/useTranslate'
import { getZoneTree } from '@/lib/api'
const iconProblem = ''
import { DataSourceOptionsType } from '@/types'

const { $t } = useTranslate()
interface Props {
    type: string
    defaultObj: DataSourceOptionsType['insideObj']
    header: any
}

const prop = defineProps<Props>()
const positionOptions = ref()
interface InsideConfig {
    listSelected?: string[]
    positionsSel?: string[]
    cycleSel?: ''
    statusSel?: string[]
    isCascaded: boolean
}
const sendProps = {
    checkStrictly: true
    // multiple: true
}
const insideObj = ref<
    {
        listOptions: { label: string; value: string }[]
        cycleOptions?: { label: string; value: string }[]
        statusOptions?: { label: string; value: string }[]
    } & InsideConfig
>()
const convert2Cascader = (nodeList: any[]) => {
    nodeList.forEach(node => {
        node['value'] = node.areaId
        node['label'] = node.name
        if (node.children && node.children.length) {
            convert2Cascader(node.children)
        }
    })
}
const getPositions = async () => {
    const result: any = await getZoneTree(prop.header)
    const tree = [result]
    convert2Cascader(tree)
    positionOptions.value = tree
}
getPositions()
const insideRef = ref()
const alarmList = {
    listOptions: [
        {
            label: `${$t('task')}ID`,
            value: 'taskId'
        },
        {
            label: $t('name'),
            value: 'taskName'
        },
        {
            label: $t('position'),
            value: 'path'
        },
        {
            label: $t('triggerType'),
            value: 'triggerType'
        },
        {
            label: $t('tag'),
            value: 'tags'
        },
        {
            label: $t('expression'),
            value: 'expression'
        },
        {
            label: $t('executionState'),
            value: 'executionState'
        },
        {
            label: $t('processingState'),
            value: 'processStatus'
        }
    ],
    positionsSel: [],
    cycleSel: '',
    statusOptions: [
        {
            label: $t('pending'),
            value: 'pending'
        },
        {
            label: $t('processing'),
            value: 'processing'
        },
        {
            label: $t('finished'),
            value: 'completed'
        },
        {
            label: $t('neglected'),
            value: 'ignored'
        }
    ],
    statusSel: []
}
const equipment = {
    listSelected: [],
    listOptions: [
        {
            label: $t('totalNumberOfDevices'),
            value: 'device'
        },
        {
            label: $t('numberOfOnlineDevices'),
            value: 'online'
        },
        {
            label: $t('numberOfOfflineDevices'),
            value: 'offline'
        },
        {
            label: $t('lowBatteryDevices'),
            value: 'lowBattery'
        }
    ],
    positionsSel: []
}
const alarm = {
    cycleSel: '',
    listOptions: [
        {
            label: $t('totalNumberOfAlerts'),
            value: 'totalCount'
        },
        {
            label: $t('pending'),
            value: 'pendingTotal'
        },
        {
            label: $t('processing'),
            value: 'processingTotal'
        },
        {
            label: $t('finished'),
            value: 'completedTotal'
        },
        {
            label: $t('neglected'),
            value: 'ignoredTotal'
        }
    ]
}
const typeObj: any = {
    alarm: {
        ...alarm,
        listSelected: alarm.listOptions.map(ele => ele.value)
    },
    alarmList: {
        ...alarmList,
        listSelected: alarmList.listOptions.map(ele => ele.value),
        statusSel: alarmList.statusOptions.map(ele => ele.value)
    },
    equipment: { ...equipment, listSelected: equipment.listOptions.map(ele => ele.value) }
}
const cycleOptions = [
    {
        label: `${$t('sevenDays')}`,
        value: '7d'
    },
    {
        label: `${$t('oneMonth')}`,
        value: '1M'
    },
    {
        label: `${$t('threeMonths')}`,
        value: '3M'
    },
    {
        label: `${$t('sixMonths')}`,
        value: '6M'
    },
    {
        label: `${$t('aYear')}`,
        value: '1y'
    }
]
const changeCheckbox = () => {
    notify()
}
const cycleChange = () => {
    notify()
}
const emit = defineEmits<{
    (
        e: 'changeInside',
        value: Omit<InsideConfig, 'listSelected'> & {
            listSelected?: { label: string; value: string }[]
        }
    ): void
}>()
const notify = () => {
    emit('changeInside', {
        listSelected: insideObj.value?.listOptions.filter(ele =>
            insideObj.value?.listSelected?.some(El => El === ele.value)
        ),
        positionsSel: insideObj.value?.positionsSel || [],
        cycleSel: insideObj.value?.cycleSel,
        statusSel: insideObj.value?.statusSel,
        isCascaded: insideObj.value?.isCascaded || false
    })
}
defineExpose({
    getInsideConfig: () => {
        return {
            listSelected: insideObj.value?.listOptions.filter(ele =>
                insideObj.value?.listSelected?.some(El => El === ele.value)
            ),
            positionsSel: insideObj.value?.positionsSel || [],
            cycleSel: insideObj.value?.cycleSel,
            statusSel: insideObj.value?.statusSel,
            isCascaded: insideObj.value?.isCascaded || false
        }
    }
})
let isFirst = true
watch(
    () => prop.type,
    () => {
        insideObj.value = {
            ...typeObj[prop.type],
            isCascaded: false,
            ...(isFirst
                ? {
                      ...prop.defaultObj,
                      listSelected:
                          prop.defaultObj?.listSelected?.map(ele => ele.value) ||
                          typeObj[prop.type]?.listSelected
                  }
                : {})
        }
        isFirst = false
        notify()
    },
    {
        immediate: true
    }
)
</script>
<style lang="scss">
.inside-box {
    margin-bottom: 10px;
    background: #fafbfe;
    border-radius: 6px;
    border: 1px solid #e2e4f0;
    padding: 14px;
    .el-input__inner {
        width: auto;
    }
}
.inside-box .el-form-item {
    margin-bottom: 0px;
}
.inside .el-checkbox__label {
    display: flex;
    align-items: center;
}
.el-input__suffix-inner .el-icon {
    margin-left: 0;
}
</style>
