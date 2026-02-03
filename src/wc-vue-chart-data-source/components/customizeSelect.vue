<template>
    <a-select
        :value="alreadySel"
        :placeholder="$t('pleaseSelectDataSoure', true)"
        popupClassName="select-cus-device-popup"
        :showSearch="false"
        class="customize-select"
        mode="multiple"
        :maxTagCount="4"
        showArrow
        allowClear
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
                            tree-default-expand-all
                            :tree-data="zoneTreeOptions"
                            tree-node-filter-prop="label"
                            treeNodeLabelProp="fullPath"
                            popupClassName="select-tree-dropdown"
                        >
                        </a-tree-select>

                        <div class="flex-1 overflow-hidden">
                            <el-scrollbar class="flex-1">
                                <div
                                    v-for="item in areList"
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
                                        <!-- 暂时不支持多选 -->
                                        <!-- <a-checkbox
                                            :disabled="false"
                                            v-if="selectMode === 'multiple'"
                                            v-model:checked="item.checked"
                                            @change="checkedChange"
                                        /> -->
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
                    <template v-if="currentMenu === 'label'">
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
                                <!-- <template v-if="faIndex && faIndex === baseList.length - 1">
                                    <a-checkbox-group
                                        v-model:value="alreadySel"
                                        :options="formatSearch(faItem.searchKey, faItem.list)"
                                    />
                                </template> -->
                                <p
                                    v-for="item in formatSearch(faItem.searchKey, faItem.list)"
                                    :key="item.value"
                                    class="flex items-center h32px px-[8px] mb-4px cursor-pointer text-[#1B1D1F]"
                                    :class="{
                                        active: labelActive === item.value
                                    }"
                                    @click="
                                        chooseChild({
                                            item,
                                            isChoose: Boolean(faIndex)
                                        })
                                    "
                                >
                                    <span class="flex-1">{{ item.label }}</span>
                                    <CheckOutlined
                                        v-if="
                                            selectMode === 'combobox' && alreadyAcitve(item.value)
                                        "
                                        :style="{ color: '#4166FF' }"
                                    />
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
import SearchIcon from '@/stubs/SearchIcon.vue'
const { $t } = useTranslate()
import { CheckOutlined, RightOutlined } from '@ant-design/icons-vue'
import { apiInstance } from '@/service/initApi'
// import { useInjectFormItemContext } from 'ant-design-vue/es/form'
import useTreeSelect from './useTreeSelect'
import { cloneDeep } from 'lodash'
import { ExternalDataQueryListType } from '@/types'

interface Emits {
    (e: 'changeSel', value: BaseType[]): void
    (e: 'modifySelectableKeys', value: { key: string; name: string }[]): void
}

const emit = defineEmits<Emits>()
const props = defineProps<{
    defaultAlreadySel:
        | ExternalDataQueryListType['dataSetList']
        | { value: number | string | number; uuid: string }[]
    soureType: string
    isMore?: boolean
}>()

export type BaseType = {
    label: string
    value: string
}

// 搜索区域的 搜索条件
const searchAreaValue = ref(null)
// 菜单列表
const meunList = ref([
    {
        label: $t('label'),
        value: 'label',
        currentActive: ''
    },
    {
        label: $t('area'),
        value: 'area'
    }
])
const setDefaultAlready = () => {
    if (props.isMore) {
        alreadySel.value = cloneDeep(props.defaultAlreadySel)
        return
    }
    const readySel = props.defaultAlreadySel?.[0] || {}
    const findObj = externalList?.value?.find(ele => ele.value === readySel?.value)
    labelActive.value = findObj?.labels?.[0]?.id ?? labelActive.value
    alreadySel.value = findObj ? [findObj] : []
    emit('modifySelectableKeys', findObj?.keys ?? [])
}
watch(
    () => props.defaultAlreadySel,
    () => {
        setDefaultAlready()
    }
)
// 当前菜单
const currentMenu = ref('label')

const selectMode = ref('combobox')
const selectMenu = (res: string) => {
    currentMenu.value = res
}

const zoneTree = ref([])
// 外部数据源数组
const externalList = ref<ExternalDataQueryListType['dataSetList']>([])
//  标签数组
const labelList = ref<BaseType[]>([])
const areList = computed(() => {
    return externalList.value.filter(
        ele => !searchAreaValue.value || ele?.zoneNode?.id === searchAreaValue.value
    )
})
const baseList = ref<any[]>([])
const labelActive = ref<number | string>('')
const alreadySel = ref<ExternalDataQueryListType['dataSetList']>([])
// 获取外部数据源
const getExternalDataSourceQueryPageData = async () => {
    const { data } =
        props.soureType === 'structuredDataSource'
            ? // 结构化数据
              await apiInstance.bp.getDataGovernanceQueryPageDataV2({
                  format: 'Structured'
              })
            : //    外部数据源
              await apiInstance.bp.getExternalDataSourceQueryPageDataV2()
    zoneTree.value = [].concat(data.zoneTree || [])
    labelList.value = data.labelList.map((ele: { id: string; name: string }) => ({
        value: ele.id,
        label: ele.name
    }))
    labelActive.value = labelList.value?.[0]?.value ?? ''
    externalList.value = data.dataList
        .filter((ele: { isEnabled: any }) => ele.isEnabled)
        .map((ele: { id: string; name: string }) => ({
            ...ele,
            value: ele.id,
            label: ele.name,
            checked: true
        }))
    if (props.defaultAlreadySel?.length) {
        setDefaultAlready()
    }
}
const init = async () => {
    await getExternalDataSourceQueryPageData()
    formatBaseList()
}
init()
const formatBaseList = () => {
    baseList.value = [
        {
            searchKey: '',
            list: cloneDeep(labelList.value)
        },
        {
            searchKey: '',
            list: externalList.value.filter(ele =>
                ele?.labels?.some(ele => labelActive.value === ele.id)
            )
        }
    ]
}
const formatSearch = (key: string, list: BaseType[]) => {
    return list.filter(ele => !key || ele.label.includes(key))
}
const chooseChild = ({ item, isChoose }: { item: any; isChoose: boolean }) => {
    if (isChoose) {
        // 多选
        if (props.isMore) {
            alreadyAcitve(item.value)
                ? alreadySel.value.splice(
                      alreadySel.value.findIndex(ele => ele.value === item.value),
                      1
                  )
                : alreadySel.value.push(item)
            // 单选
        } else {
            // 进来这个选择就是单选
            alreadySel.value = [item]
            openSelect.value = false
        }
        emit('changeSel', cloneDeep(alreadySel.value))
        return
    }
    labelActive.value = item.value
    formatBaseList()
}
const alreadyAcitve = (val: string) => {
    return alreadySel.value.some(ele => ele.value === val)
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
</style>

<style lang="scss">
.select-cus-device-popup {
    min-width: 580px !important;
}
</style>
