// 设备数据的hook
// 设备数据列表
const deviceDataList = new Map<string, any>()

export const useDeviceDataHook = () => {
    // 设置设备的数据
    function setDeviceListData(deviceId: string, data: any) {
        deviceDataList.set(deviceId, data)
    }

    // 获取设备的数据
    function getDeviceListData(deviceId: string) {
        return deviceDataList.get(deviceId) || null
    }

    return {
        setDeviceListData,
        getDeviceListData,
        deviceDataList
    }
}
