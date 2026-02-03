import { apiInstance } from '@/service/initApi'
import { ref } from 'vue'
import { cloneDeep } from 'lodash'

/**
 * 设备数据类型声明
 */
interface DeviceData {
    deviceList: any[]
    deviceProfile: { profileId: string; profileCustomID: string }[]
    zoneTree: any[]
    deviceProfileData: Map<
        string,
        {
            statesProfile: Map<string, any>
            commandsProfile: Map<string, any>
        }
    >
}

// 全局缓存设备数据
const deviceData = ref<DeviceData | null>({
    deviceList: [],
    deviceProfile: [],
    zoneTree: [],
    deviceProfileData: new Map()
})
// 上次获取数据的时间戳
const lastGetTime = ref(0)
// 当前正在进行的请求Promise，防止并发重复请求
let pendingPromise: Promise<DeviceData> | null = null

export const useDeviceData = () => {
    async function getRemoteDeviceData() {
        const [{ data: deviceList }, { data: zoneTree }, { data: deviceProfile }] =
            await Promise.all([
                apiInstance.bp.listAllDeviceInfo(),
                apiInstance.bp.getZoneStructure(),
                apiInstance.bp.listDeviceProfile()
            ])
        lastGetTime.value = Date.now()
        return {
            deviceList: formatDeviceList(deviceList.list),
            deviceProfile: formatDeviceProfile(deviceProfile.list),
            zoneTree: formatTree([].concat(zoneTree.tree)),
            deviceProfileData: formatDeviceProfileData(deviceList.list)
        }
    }

    /**
     * 获取设备数据（带缓存和并发控制）
     */
    async function getDeviceData(): Promise<DeviceData> {
        const expired = Date.now() - lastGetTime.value > 1000 * 60 * 10
        if (expired || !deviceData.value) {
            if (!pendingPromise) {
                pendingPromise = getRemoteDeviceData()
                    .then(data => {
                        deviceData.value = cloneDeep(data)
                        pendingPromise = null
                        return deviceData.value!
                    })
                    .catch(err => {
                        pendingPromise = null
                        throw err
                    })
            }
            return pendingPromise
        } else {
            return Promise.resolve(cloneDeep(deviceData.value))
        }
    }

    /**
     * 强制刷新设备数据（无视缓存，始终发起新请求）
     */
    async function updateDeviceData(): Promise<DeviceData> {
        if (!pendingPromise) {
            pendingPromise = getRemoteDeviceData()
                .then(data => {
                    deviceData.value = cloneDeep(data)
                    pendingPromise = null
                    return deviceData.value!
                })
                .catch(err => {
                    pendingPromise = null
                    throw err
                })
        }
        return pendingPromise
    }

    /**
     * 重置缓存
     */
    function resetDeviceData() {
        deviceData.value = null
        lastGetTime.value = 0
        pendingPromise = null
    }

    function formatTree(tree: any[]): any[] {
        return tree.map(v => ({
            fullPath: v.path === '/' ? `${v.name}` : `${v.path} / ${v.name}`,
            label: v.name,
            value: v.areaId,
            children: v.children ? formatTree(v.children) : []
        }))
    }

    function formatDeviceList(list: any[]): any[] {
        const deviceStatusList = list.map((item: any) => {
            return {
                label: item.name,
                value: item.id,
                customID: item.customId,
                disabled: !item.canUse,
                profileCustomID: item.deviceProfile?.customId,
                deviceProfileName: item.deviceProfile?.name,
                zoneId: item.zoneNode?.areaId
            }
        })

        return deviceStatusList
    }

    function formatDeviceProfile(
        deviceProfileList: any[]
    ): { profileId: string; profileCustomID: string }[] {
        const deviceTypeList = deviceProfileList
            .filter(item => item.profileCustomID)
            .map(item => ({
                profileId: item.deviceProfileId,
                profileCustomID: item.profileCustomID
            }))
        return deviceTypeList
    }

    function formatDeviceProfileData(deviceList: any[]): Map<string, any> {
        const deviceProfileData = new Map<string, any>()

        deviceList.forEach(device => {
            // 获取状态指令的 i18n
            const statesInst = new Map<string, any>()
            const commandsInst = new Map<string, any>()
            device.states.forEach((item: any) => {
                if (device.instruction[item.name]) {
                    statesInst.set(item.name, {
                        ...device.instruction[item.name],
                        template: item.template
                    })
                }
            })
            device.cmds.forEach((item: any) => {
                if (device.instruction[item.name]) {
                    commandsInst.set(item.name, {
                        ...device.instruction[item.name],
                        template: item.template
                    })
                }
            })
            deviceProfileData.set(device.id, {
                statesProfile: statesInst,
                commandsProfile: commandsInst
            })
        })

        return deviceProfileData
    }
    // 新增：暴露一个同步获取 profileData 的方法（只查缓存，不请求）
    function getDeviceProfileData(deviceIds: string | string[]) {
        if (!deviceData.value || !deviceIds) return null
        const deviceId = typeof deviceIds === 'string' ? deviceIds : deviceIds[0]
        if (deviceId) {
            return cloneDeep(deviceData.value.deviceProfileData.get(deviceId))
        } else {
            return null
        }
    }

    /**
     * 单独获取 远程设备列表数据
     */
    async function getRemoteDeviceList() {
        const { data: deviceList } = await apiInstance.bp.listAllDeviceInfo()
        if (deviceData.value) {
            deviceData.value.deviceList = formatDeviceList(deviceList.list)
            deviceData.value.deviceProfileData = formatDeviceProfileData(deviceList.list)
        }
    }

    return {
        getDeviceData,
        updateDeviceData,
        resetDeviceData,
        getDeviceProfileData,
        getRemoteDeviceList,
        deviceData
    }
}
