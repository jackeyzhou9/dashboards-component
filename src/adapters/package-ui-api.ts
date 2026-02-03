/**
 * @package/ui/api 适配器
 */

// API 实例 stub
export const apiInstance = {
    bp: {
        listAllDeviceStatus: async () => ({ data: [] }),
        controlPanelDevice: async () => ({ data: {} }),
        queryInfluxStream: async () => [],
        getZoneTree: async () => ({ data: { tree: [] } }),
        listPanelTaskAlert: async () => ({ data: [] }),
        getDeviceStatistics: async () => ({ data: {} }),
        listAllTaskInfo: async () => ({ data: [] }),
        execPanelTask: async () => ({ data: {} }),
        controlDeviceV2: async () => ({ data: {} }),
        getZoneDashboardConfigOssTokenV2: async () => ({ data: { credentials: {}, dirPath: '' } }),
        updateZoneDashboard: async () => ({}),
        removeZoneDashboard: async () => ({}),
        listAllDeviceInfo: async () => ({ data: { list: [] } }),
        syncDashboardV2: async () => ({}),
        getZoneStructure: async () => ({ data: { tree: [] } }),
        getMapInfo: async () => ({ data: {} })
    }
}

export default apiInstance

