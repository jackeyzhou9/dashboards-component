
export interface RespZoneTree {
    id: string
    name: string
    children?: RespZoneTree[]
    [key: string]: any
}

export interface RespStsCredentials {
    SecurityToken: string
    AccessKeyId: string
    AccessKeySecret: string
    [key: string]: any
}

export interface RespDeviceQueryConfig {
    [key: string]: any
}

export interface RespListAllDeviceV2 {
    list: any[]
    [key: string]: any
}

export default RespListAllDeviceV2
