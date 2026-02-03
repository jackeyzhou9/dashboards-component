// Stubs for external dependencies
export interface ControlDeviceDtoV2 {
    [key: string]: any
}
const axiosParamsSerializer = (params: any) => JSON.stringify(params)
const errorCodeHandler = (org: string, error: any) => console.error(org, error)

class API {
    bp: any
    constructor(config: any) {
        this.bp = {
            listAllDeviceStatus: async () => ({ data: [] }),
            controlPanelDevice: async () => ({ data: {} }),
            queryInfluxStream: async () => [],
            getZoneTree: async () => ({ data: { tree: [] } }),
            listPanelTaskAlert: async () => ({ data: [] }),
            getDeviceStatistics: async () => ({ data: {} }),
            listAllTaskInfo: async () => ({ data: [] }),
            execPanelTask: async () => ({ data: {} }),
            controlDeviceV2: async () => ({ data: {} })
        }
    }
}

let instance: API
const info = {
    org: '',
    token: ''
}
export const getApiClient = ({
    org,
    token,
    locale
}: {
    token: string
    org: string
    locale: string
}) => {
    if (!instance || org !== info.org || token !== info.token) {
        instance = new API({})
        info.org = org
        info.token = token
    }
    return instance
}

/**
 * 获取设备
 * @param headerData header包含验证信息等
 * @returns result
 */
export const getDevices = async (headerData: { [key: string]: string }) => {
    const api = getApiClient({
        org: headerData.organization,
        token: headerData.authorization,
        locale: headerData.locale
    })
    return new Promise(resolve => {
        api.bp
            .listAllDeviceStatus()
            .then(({ data }: { data: any }) => {
                resolve(data)
            })
            .catch((_error: any) => {
                console.log('ssss', _error)
            })
    })
}
/**
 * 发送指令
 * @param data 发送的指令
 * @param headerData header包含验证信息等
 * @returns result
 */
export const sendCommand = async (
    sendRaw: any,
    dashboardId: number | string,
    headerData: { [key: string]: string }
) => {
    const api = getApiClient({
        org: headerData.organization,
        token: headerData.authorization,
        locale: headerData.locale
    })
    return new Promise(resolve => {
        api.bp
            .controlPanelDevice(Number(dashboardId), sendRaw)
            .then(({ data }: { data: any }) => {
                resolve(data)
            })
            .catch((_error: any) => {})
    })
}
// 查询Influx
export const queryInflux = async (sql: string, headerData: { [key: string]: string }) => {
    const api = getApiClient({
        org: headerData.organization,
        token: headerData.authorization,
        locale: headerData.locale
    })
    const data = await api.bp.queryInfluxStream({
        fluxQuery: sql
    })
    if (Object.prototype.toString.call(data) === '[object String]') {
        console.log('接口异常')
        return []
    }
    return data
}

// 获取区域结构树
export const getZoneTree = async (baseHeader: { [key: string]: string }) => {
    const api = getApiClient({
        org: baseHeader.organization,
        token: baseHeader.authorization,
        locale: baseHeader.locale
    })
    const { data } = await api.bp.getZoneStructure({ tree: true })
    return data.tree
}
// 获取设备列表
export const getListTaskAlert = async (
    baseHeader: { [key: string]: string },
    dashboardId: number | string,
    params: {
        zoneNodeId: string
        processStatus?: string[]
        period?: string
        page?: string
        pageSize?: string
        isCascaded?: boolean
    }
) => {
    const paramsData: any = {
        pageSize: Number(params.pageSize) || 10,
        page: Number(params.page) || 1,
        // 是否要以下的数据
        isCascaded: false
    }
    if (params.zoneNodeId) {
        paramsData.zoneNodeId = params.zoneNodeId
    }
    if (params.isCascaded) {
        paramsData.isCascaded = String(params.isCascaded)
    }
    if (Object.prototype.toString.call(params.period) === '[object String]' && params.period) {
        paramsData.period = params.period
    }
    if (params.processStatus && params.processStatus.length) {
        paramsData.processStatus = params.processStatus
    }
    const api = getApiClient({
        org: baseHeader.organization,
        token: baseHeader.authorization,
        locale: baseHeader.locale
    })
    const { data } = await api.bp.listPanelTaskAlert(Number(dashboardId), {
        pageSize: Number(params.pageSize) || 10,
        page: Number(params.page) || 1,
        // 是否要以下的数据
        isCascaded: false,
        ...paramsData
    })
    return data
}
export const getDeviceStatistics = async (
    baseHeader: { [key: string]: string },
    params: {
        zoneNodeId: string
        page?: string
        pageSize?: string
        isCascaded?: boolean
    }
) => {
    const sendParams: {
        zoneNodeId?: number
        isCascaded?: boolean
    } = {}
    if (params.zoneNodeId) {
        sendParams.zoneNodeId = Number(params.zoneNodeId)
    }
    if (params.isCascaded) {
        sendParams.isCascaded = params.isCascaded
    }

    const api = getApiClient({
        org: baseHeader.organization,
        token: baseHeader.authorization,
        locale: baseHeader.locale
    })
    const { data } = await api.bp.getDeviceStatistics(sendParams)
    return data
}
export const getTaskList = async (baseHeader: { [key: string]: string }) => {
    const api = getApiClient({
        org: baseHeader.organization,
        token: baseHeader.authorization,
        locale: baseHeader.locale
    })
    return new Promise(resolve => {
        api.bp
            .listAllTaskInfo()
            .then(({ data }: { data: any }) => {
                resolve(data)
            })
            .catch((_error: any) => {})
    })
}
export const execPanelTask = async (baseHeader: { [key: string]: string }, id: string, boardId: any) => {
    const api = getApiClient({
        org: baseHeader.organization,
        token: baseHeader.authorization,
        locale: baseHeader.locale
    })
    const { data } = await api.bp.execPanelTask(boardId, { objectId: id })
    return data
}
/**
 * 控制设备
 * @param data 控制设备
 * @param headerData header包含验证信息等
 * @returns result
 */
export const controlDevice = async (
    sendRaw: ControlDeviceDtoV2,
    uuid: string,
    headerData: { [key: string]: string }
) => {
    const api = getApiClient({
        org: headerData.organization,
        token: headerData.authorization,
        locale: headerData.locale
    })
    return new Promise(resolve => {
        api.bp
            .controlDeviceV2(uuid, sendRaw)
            .then(({ data }: { data: any }) => {
                resolve(data)
            })
            .catch((_error: any) => {})
    })
}
