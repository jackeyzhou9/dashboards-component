<template>
    <div>
        <a-form-item
            :label="t('selectGateway', true)"
            name="gatewayId"
            :rules="
                addFormRule({
                    message: `${t('pleaseSelectGateway', true)}`
                })
            "
        >
            <a-select
                :filterOption="filterFun"
                v-model:value="formState.gatewayId"
                :style="{ width: '420px' }"
                showSearch
                :options="gatewayList"
                allowClear
                :placeholder="t('pleaseSelectGateway', true)"
            />
        </a-form-item>
        <a-form-item
            :label="`${t('subDeviceType', true)}`"
            name="profileList"
            :rules="
                addFormRule({
                    message: `${t('pleaseSelectSubDeviceType', true)}`,
                    type: 'array'
                })
            "
        >
            <GatewaySelect
                v-model="formState.profileList"
                :style="{ width: '420px' }"
                :options="state.profileList"
                :maxTagCount="3"
                :placeholder="t('pleaseSelectSubDeviceType', true)"
            />
        </a-form-item>
    </div>
</template>

<script setup lang="ts">
import { useI18n } from '@/toolkit/translate'
import { addFormRule } from '../utils'
import { filterFun } from '@/toolkit/util'
import { useFormContext } from './useFormContext'
import GatewaySelect from './GatewaySelect.vue'
import { PointCategory } from '@package/definition'
import { apiInstance } from '@/service/initApi'

const { t } = useI18n()
const { formState } = useFormContext()

const state = reactive({
    gatewayList: [] as any[], // 网关列表
    profileList: [] as any[], // 网关子设备列表
    listGatewayWithProfile: null as {
        gatewayList: any[]
        profileList: any[]
    } | null
})

const gatewayList = computed(() =>
    state.gatewayList.map(item => ({ label: item.name, value: item.id, platform: item.platform }))
)
const currentPlatform = computed(
    () => gatewayList.value.find(v => v.value === formState.gatewayId)?.platform || ''
)

watch(
    () => currentPlatform.value,
    (newVal, oldVal) => {
        formState.platform = newVal || ''
        state.profileList = []
        if (!newVal && oldVal) {
            formState.profileList = []
        }
        getProfileList()
    },
    { immediate: true }
)
watch(
    () => formState.type,
    v => {
        if (v === PointCategory.Gateway) {
            getGatewayList()
        }
    },
    { immediate: true }
)
// 获取网关和配置文件列表
async function getGatewayList() {
    state.gatewayList = []
    state.profileList = []
    const { data: res } = await apiInstance.bp.listGatewayWithProfile({
        page: 1,
        pageSize: 0
    })
    state.gatewayList = res.gatewayList || []
    state.listGatewayWithProfile = res || null
}
// 获取配置文件列表
function getProfileList() {
    if (!formState.platform) return
    const result: any[] = []
    const profileList = state.listGatewayWithProfile?.profileList || []
    for (let i = 0; i < profileList.length; i++) {
        if (profileList[i].platform === formState.platform) {
            result.push({
                label: profileList[i].profileCustomID,
                value: profileList[i].profileCustomID,
                platform: profileList[i].platform
            })
        }
    }
    state.profileList = result || []
    formState.profileList = formState.profileList.filter((v: any) =>
        state.profileList.map((item: any) => item.value).includes(v)
    )
}
</script>
