<!-- 添加3d资源弹窗 -->
<template>
    <a-modal
        width="616px"
        :destroyOnClose="true"
        v-model:open="open"
        @ok="handleOk"
        @cancel="handleCancel"
        :closable="false"
        centered
    >
        <template #title>
            <Separate
                :title="t('selectResources', true)"
                :notButtomLine="true"
                :rightExtra="rightExtra"
            />
        </template>
        <div class="w-100% h-100% p-48px flex justify-center">
            <a-form :model="formData" :label-col="{ span: 6 }" ref="formDataRef">
                <a-form-item name="zoneId" :label="t('selectZone')">
                    <a-cascader
                        style="width: 320px"
                        change-on-select
                        expandTrigger="hover"
                        v-model:value="formData.zoneId"
                        :options="treeOption"
                        @change="getSourceData"
                    />
                </a-form-item>
                <a-form-item
                    name="sourceId"
                    :label="t('selectResource')"
                    :rules="[{ required: true, message: t('pleaseSelectSource') }]"
                >
                    <a-select
                        style="width: 320px"
                        v-model:value="formData.sourceId"
                        show-search
                        allowClear
                        :options="sourceData"
                    ></a-select>
                </a-form-item>
            </a-form>
        </div>
    </a-modal>
</template>

<script lang="ts" setup>
interface DialogConfig {
    okCb?: (data: any) => void
    cancelCb?: () => void
}
import { RightExtraBtn } from '@/toolkit/types'
import { useI18n } from '@/toolkit/translate'
import { CloseOutlined } from '@ant-design/icons-vue'
import Separate from '@/stubs/Separate.vue'
import { apiInstance } from '@/service/initApi'
import { RespZoneTree } from '@/types/external/data-contracts'
import { convert2Cascader, getTreeNode } from '@/toolkit/util'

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

const treeOption = ref<RespZoneTree[]>([])

const sourceData = ref<any[]>([])

const formData = reactive({
    zoneId: [], // 区域id
    sourceId: null // 资源id
})

const formDataRef = ref()

/**
 * 弹窗确认回调
 */
const okCallback = ref<(data: any) => void>()
/**
 * 弹窗取消回调
 */
const cancelCallback = ref<() => void>()

async function handleOk() {
    // 校验表单
    formDataRef.value.validate().then(() => {
        const sourceItem = sourceData.value.find(item => item.value === formData.sourceId)
        if (okCallback.value) {
            okCallback.value(sourceItem.modelList[0])
            handleCancel()
        }
    })
}

// 关闭弹窗
async function handleCancel() {
    open.value = false
    formDataRef.value.resetFields()
}

function openDialog(config: DialogConfig) {
    open.value = true
    getAreaList()
    getSourceData()

    if (config.okCb) {
        okCallback.value = config.okCb
    }
    if (config.cancelCb) {
        cancelCallback.value = config.cancelCb
    }
}

// 获取位置列表
async function getAreaList() {
    const { data: res } = await apiInstance.bp.getZoneStructure({ tree: true } as any)
    const tree = [res.tree]
    convert2Cascader(tree)

    treeOption.value = tree
}

/**
 * 获取资源数据
 */
function getSourceData() {
    const queryParams: {
        name?: string
        description?: string
        zoneNodeId?: number
        pageSize?: number
        page?: number
        isCascaded?: boolean
    } = {
        page: 0
    }
    if (formData.zoneId?.length) {
        const zoneNode = getTreeNode(treeOption.value, formData.zoneId[formData.zoneId.length - 1])
        queryParams.zoneNodeId = zoneNode.areaId
    }

    apiInstance.bp.listModelGroupV2(queryParams).then(res => {
        sourceData.value = res.data.list.map(item => {
            return {
                ...item,
                label: item.name,
                value: item.id,
                disabled: item.modelList.length === 0
            }
        })
    })
}

/**
 * 资源选择回调
 * @param val
 */
// function handleSourceChange(val) {
//     const zoneNode = sourceData.value.find(item => item.value === val)?.zoneNode
//     if (!zoneNode) return

//     // 获取资源所属区域的路径
//     const newZonePath = treeFindPath(treeOption.value, (node: any) => node.id === zoneNode.parentId)

//     // 比较新旧区域路径，只有不同时才更新并重新获取数据
//     const isSameZone = JSON.stringify(formData.zoneId) === JSON.stringify(newZonePath)

//     if (!isSameZone) {
//         formData.zoneId = newZonePath
//         getSourceData()
//     }
// }

defineExpose({
    openDialog
})
</script>

<style scoped lang="scss"></style>
