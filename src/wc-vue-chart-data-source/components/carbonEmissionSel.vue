<template>
    <a-select
        :value="alreadySel"
        :placeholder="$t('pleaseSelectDataSoure', true)"
        popupClassName="select-cus-device-popup"
        :showSearch="false"
        class="customize-select"
        mode="multiple"
        allowClear
        :maxTagCount="4"
        showArrow
        :open="openSelect"
        optionLabelProp="label"
        :get-popup-container="getPopupContainer"
        @blur="onBlur"
        @click="onClickSelect"
        @change="changeSelect"
    >
        <template #dropdownRender>
            <div class="select-menu-dropdown" @click.stop>
                <!-- 下拉面板左侧菜单区域 -->
                <div class="select-menu-list">
                    <div
                        v-for="meun in meunList"
                        class="select-menu-item"
                        :key="meun.value"
                        :class="{ 'select-menu-list--active': currentMenu === meun.value }"
                        @click.stop="selectMenu(meun.value)"
                    >
                        {{ meun.label }}
                    </div>
                </div>
                <div class="select-menu-content flex">
                    <!-- 区域选择 -->
                    <div
                        v-if="currentMenu === 'area'"
                        class="select-menu-content-item flex flex-col flex-1"
                    >
                        <a-tree-select
                            style="width: 100%"
                            v-model:value="searchAreaValue"
                            :dropdown-style="{ maxHeight: '400px', overflow: 'auto' }"
                            :placeholder="$t('pleaseSelectArea', true)"
                            allow-clear
                            tree-default-expand-all
                            :tree-data="zoneTreeOptions"
                            tree-node-filter-prop="label"
                            treeNodeLabelProp="fullPath"
                            popupClassName="select-tree-dropdown"
                            @change="changeTree"
                        >
                        </a-tree-select>

                        <div class="flex-1 flex overflow-hidden">
                            <el-scrollbar class="flex-1">
                                <div
                                    v-for="item in areList"
                                    :key="item.value"
                                    class="device-item"
                                    :class="{
                                        'device-item-active': item.active
                                    }"
                                    @click="chooseChild({ item, isChoose: false })"
                                >
                                    <div class="device-text" :title="item.label">
                                        {{ item.label }}
                                    </div>

                                    <div class="device-checked">
                                        <!-- 有子级使用这个 -->
                                        <RightOutlined />
                                    </div>
                                </div>
                            </el-scrollbar>
                            <el-scrollbar v-if="areList.find(ele => ele.active)" class="flex-1">
                                <div
                                    v-for="item in areList.find(ele => ele.active)?.reports ?? []"
                                    :key="item.value"
                                    class="device-item"
                                    :class="{
                                        'device-item-active': alreadyAcitve(item.value)
                                    }"
                                    @click="chooseChild({ item, isChoose: true })"
                                >
                                    <div class="device-text" :title="item.label">
                                        {{ item.label }}
                                    </div>

                                    <div class="device-checked">
                                        <CheckOutlined
                                            v-if="
                                                selectMode === 'combobox' &&
                                                alreadyAcitve(item.value)
                                            "
                                            :style="{ color: '#4166FF' }"
                                        />
                                    </div>
                                </div>
                            </el-scrollbar>
                        </div>
                    </div>
                    <template v-if="currentMenu === 'name'">
                        <div
                            class="flex-1 h-full py-[7px] flex-col overflow-hidden flex gap-[4px]"
                            :class="{
                                'border-l-1px border-l-solid border-l-[#e2e4f0]': faIndex > 0
                            }"
                            v-for="(faItem, faIndex) in baseList"
                            :key="faIndex"
                        >
                            <div class="px-[3px]">
                                <a-input
                                    class="device-search-ipt"
                                    :bordered="false"
                                    :placeholder="$t('search', true)"
                                    v-model:value="faItem.searchKey"
                                    allowClear
                                    @keydown.stop
                                >
                                    <template #prefix>
                                        <SearchIcon />
                                    </template>
                                </a-input>
                            </div>
                            <el-scrollbar class="flex-1 px-[3px]">
                                <p
                                    v-for="item in formatSearch(faItem.searchKey, faItem.listKey)"
                                    :key="item.value"
                                    class="flex items-center h32px px-[8px] mb-4px cursor-pointer text-[#1B1D1F]"
                                    :class="{
                                        active: item?.active
                                    }"
                                    @click="
                                        chooseChild({
                                            item,
                                            isChoose: Boolean(faIndex)
                                        })
                                    "
                                >
                                    <span class="flex-1 ellipsis">{{ item.label }}</span>
                                    <!-- 完成选中使用这个 -->
                                    <CheckOutlined
                                        v-if="
                                            selectMode === 'combobox' && alreadyAcitve(item.value)
                                        "
                                        :style="{ color: '#4166FF' }"
                                    />
                                    <!-- 有子级使用这个 -->
                                    <RightOutlined v-if="!faIndex" />
                                </p>
                            </el-scrollbar>
                        </div>
                    </template>
                </div>
            </div>
        </template>
    </a-select>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()
import SearchIcon from '@/stubs/SearchIcon.vue'
import { CheckOutlined, RightOutlined } from '@ant-design/icons-vue'
import { apiInstance } from '@/service/initApi'
import useTreeSelect from './useTreeSelect'
import { ExternalDataQueryListType } from '@/types'
import { cloneDeep } from 'lodash'

interface Emits {
    (e: 'changeSel', value: BaseType[]): void
    (e: 'modifySelectableKeys', value: { key: string; name: string }[]): void
}

const emit = defineEmits<Emits>()
const props = defineProps<{
    defaultAlreadySel:
        | ExternalDataQueryListType['dataSetList']
        | { value: number | string; uuid: string }[]
    soureType: string
    isMore?: boolean
}>()

export type BaseType = {
    label: string
    value: string
    active?: boolean
}
// 搜索区域的 搜索条件
const searchAreaValue = ref(null)
// 菜单列表
const meunList = ref([
    {
        label: $t('area'),
        value: 'area'
    },
    {
        label: $t('name'),
        value: 'name'
    }
])
// 当前菜单
const currentMenu = ref('area')
const isNameSearch = computed(() => currentMenu.value === 'name')
const selectMode = ref('combobox')
const selectMenu = (res: string) => {
    currentMenu.value = res
    formatBaseList()
}
const zoneTree = ref([])
// 碳排放数组
const carbonList = ref<
    {
        label: string
        value: string
        active: boolean
        zoneNode: {
            id: string
            name: string
        }
        reports: {
            value: string
            label: string
        }[]
    }[]
>([])
const areList = computed(() => {
    return carbonList.value.filter(
        ele => !searchAreaValue.value || ele.zoneNode.id === searchAreaValue.value
    )
})
const alreadySel = ref<ExternalDataQueryListType['dataSetList']>([])
const setDefaultAlready = () => {
    if (props.isMore) {
        alreadySel.value = cloneDeep(props.defaultAlreadySel)
    } else {
        if (props.defaultAlreadySel.length) {
            const parentObj = carbonList.value.find(
                ele => props.defaultAlreadySel[0].parentObj.uuid === ele.uuid
            )
            const alreadyObj = parentObj?.reports?.find(findELe =>
                alreadyAcitve(findELe.value, props.defaultAlreadySel ?? [])
            )
            alreadySel.value = [
                {
                    ...cloneDeep(alreadyObj),
                    parentObj: cloneDeep(parentObj)
                }
            ]
            emit('modifySelectableKeys', alreadyObj?.keys)
        } else {
            alreadySel.value = []
        }
    }
}
watch(
    () => props.defaultAlreadySel,
    () => {
        setDefaultAlready()
    }
)
// 获取碳排放数据
const getCustomTableQueryPageData = async () => {
    let dataObj
    switch (props.soureType) {
        // 其他图表 需要的是只有填写模版才能选择
        case 'carbonEmission': {
            const { data } = await apiInstance.bp.getCustomTableQueryPageDataV2({
                onlyReport: true
            })
            dataObj = data

            break
        }
        case 'unstructuredDataSource': {
            // 结构化数据
            const { data } = await apiInstance.bp.getDataGovernanceQueryPageDataV2({
                format: 'Unstructured'
            })
            dataObj = data

            break
        }
        case 'structuredDataSource': {
            // 结构化数据
            const { data } = await apiInstance.bp.getDataGovernanceQueryPageDataV2({
                format: 'Structured'
            })
            dataObj = data

            break
        }
        // 任务，图文组件（MQTT）需要无论有没有填写模版都可以选择
        case 'carbonEmissionOfTask': {
            const { data } = await apiInstance.bp.getCustomTableQueryPageDataV2({
                onlyReport: false
            })
            dataObj = data

            break
        }
    }
    zoneTree.value = [].concat(dataObj.zoneTree || [])
    carbonList.value = dataObj.dataList.map(
        (ele: { keys: any[]; reports: any[]; id: string; name: string }) => {
            const reports = ele.reports
                ? ele.reports.map(mapEle => ({
                      ...mapEle,
                      keys: mapEle.fields,
                      label: mapEle.templateName,
                      name: mapEle.templateName,
                      value: mapEle.uuid
                  }))
                : ele.keys.map(mapEle => ({
                      ...mapEle,
                      keys:
                          props.soureType === 'structuredDataSource'
                              ? [
                                    {
                                        dataType: mapEle.dataType,
                                        key: 'value',
                                        name: 'Value'
                                    }
                                ]
                              : mapEle.fieldList,
                      label: mapEle.name,
                      name: mapEle.name,
                      value: mapEle.id
                  }))

            return {
                ...ele,
                value: ele.id,
                label: ele.name,
                reports,
                active: alreadySel.value.length
                    ? ele.id === alreadySel.value?.[0]?.parentObj?.id
                    : false
            }
        }
    )
    if (props.defaultAlreadySel.length) {
        setDefaultAlready()
    }
}
const init = async () => {
    await getCustomTableQueryPageData()
}
init()
const baseList = ref<any[]>([])
const formatBaseList = () => {
    if (!isNameSearch.value) {
        return
    }
    baseList.value = [
        {
            searchKey: '',
            listKey: 'carbonList'
        },
        {
            searchKey: '',
            listKey: 'carbonList.reports'
        }
    ]
}
const formatSearch = (key: string, listKey: string) => {
    let list: BaseType[] = []
    if (listKey === 'carbonList') {
        list = carbonList.value
    } else if (listKey === 'carbonList.reports') {
        list = carbonList.value.find(ele => ele.active)?.reports ?? []
    }
    return list.filter(ele => !key || ele.label.includes(key))
}
const chooseChild = ({ item, isChoose }: { item: any; isChoose: boolean; list?: any[] }) => {
    if (isChoose) {
        const chooseObj = {
            ...item,
            parentObj: areList.value.find(ele => ele.active)
        }
        // 多选
        if (props.isMore) {
            alreadyAcitve(item.value)
                ? alreadySel.value.splice(
                      alreadySel.value.findIndex(ele => ele.value === item.value),
                      1
                  )
                : alreadySel.value.push(chooseObj)
            // 单选
        } else {
            alreadySel.value = [chooseObj]
            openSelect.value = false
        }

        emit('changeSel', cloneDeep(alreadySel.value))
        return
    }
    carbonList.value.forEach((element: { active: boolean }) => {
        element.active = false
    })
    item.active = true
}
const alreadyAcitve = (val: string, arr?: { value: string }[] | undefined) => {
    return arr
        ? arr.some((ele: { value: string }) => ele.value === val)
        : alreadySel.value.some(ele => ele.value === val)
}
const changeSelect = (val: string | any[]) => {
    alreadySel.value = alreadySel.value.filter(ele => val.includes(ele.value))
    emit('changeSel', cloneDeep(alreadySel.value))
}
// 区域树选项
const zoneTreeOptions = computed(() => {
    function formatTree(tree: any[]): any {
        return tree.map(v => ({
            fullPath: v?.path === '/' ? `${v.name}` : `${v.path} / ${v.name}`,
            label: v.name,
            value: v.areaId,
            children: v.children ? formatTree(v.children) : []
        }))
    }
    return formatTree(zoneTree.value)
})
// 清空选择状态，避免多个勾选状态
const changeTree = () => {
    areList.value.forEach(element => {
        element.active = false
    })
}
const { openSelect, onClickSelect, onBlur, getPopupContainer } = useTreeSelect()
</script>
<style scoped lang="scss">
@import url(./reversalCheckbox.scss);
.select-menu-dropdown {
    display: flex;
    height: 180px;
    & .select-menu-list {
        width: 128px;
        border-right: 1px solid #e2e4f0;
        padding: 4px;

        & .select-menu-list--active {
            background: #f6f8ff;
        }

        & .select-menu-item {
            padding: 7px 12px;
            height: 32px;
            // background: #f6f8ff;
            border-radius: 6px;
            font-family:
                PingFangSC,
                PingFang SC;
            font-weight: 400;
            font-size: 12px;
            color: #1b1d1f;
            line-height: 17px;
            text-align: left;
            font-style: normal;
            margin-bottom: 4px;
        }
    }

    & .select-menu-content {
        width: calc(100% - 128px);
        // overflow-y: auto;
        padding: 4px;
        & .device-search-ipt {
            flex: auto;
            background: #f6f6f6;
            &:hover {
                background: #f6f6f6;
            }
        }

        & .device-item {
            padding: 0 12px;
            margin-top: 4px;
            height: 31px;
            display: flex;
            justify-content: start;
            align-items: center;
            border-radius: 6px;
            font-family:
                PingFangSC,
                PingFang SC;
            font-weight: 400;
            font-size: 12px;
            color: #1b1d1f;
            line-height: 17px;
            text-align: left;
            font-style: normal;

            & .device-text {
                width: calc(100% - 16px);
                word-break: break-all;
                text-overflow: ellipsis;
                white-space: nowrap;
                overflow: hidden;
            }
        }

        & .device-item:not(.device-item-active, .device-item-disabled):hover {
            background-color: rgba(0, 0, 0, 0.04);
        }
        & .device-item-active {
            background-color: #f6f8ff;
        }

        .select-menu-content-item {
            height: 100%;
            width: 100%;
        }
        :deep(.ant-select-selection-item) {
            background: transparent;
            direction: rtl;
            border: none;
            height: 100%;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            display: inline-block;
            max-width: 100%;
            flex: none;
            padding-right: 22px;
            padding-left: 0px;
        }
    }
    p.active {
        background: #f6f8ff;
        border-radius: 6px;
    }
}
.ellipsis {
    word-break: break-all;
    text-overflow: ellipsis;
    white-space: nowrap;
    overflow: hidden;
}
</style>

<style lang="scss">
.select-cus-device-popup {
    min-width: 580px !important;
}
</style>
