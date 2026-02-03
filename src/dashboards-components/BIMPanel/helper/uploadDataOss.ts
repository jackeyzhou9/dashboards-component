import OSS from 'ali-oss'
import { apiInstance } from '@/service/initApi'
import { RespStsCredentials } from '@/types/external/data-contracts'
import { message } from 'ant-design-vue'
import mitt from '@/toolkit/mitt'

let cacheOSSInstance: OSS | null = null
const cacheInfo = {
    id: null as number | null,
    credentials: null as RespStsCredentials | null,
    dirPath: '',
    lastGetTokenTime: 0
}
const EXPIRED_TIME = 60 * 1000

/**
 * 将json 转成 压缩包 gzip
 * @param data
 * @returns
 */
export async function compressJsonWithGzip(data: any): Promise<Blob> {
    const jsonString = JSON.stringify(data)
    const encoder = new TextEncoder()
    const uint8Array = encoder.encode(jsonString)

    const cs = new CompressionStream('gzip')

    const compressedStream = new Blob([uint8Array]).stream().pipeThrough(cs)

    const compressedBlob = await new Response(compressedStream).blob()

    return compressedBlob
}

/**
 * 将压缩包上传到阿里云
 * @param data
 * @param filePath
 * @returns
 */
export async function uploadCompressedJsonToOSS(
    jsonData: any,
    dashboardId: number,
    panelId: string
) {
    const compressedBlob = await compressJsonWithGzip(jsonData)

    const ossInstance = await initOSSInstance(dashboardId)

    if (!ossInstance) {
        message.error('获取OSS凭证失败')
        return null
    }
    const dataPath = `${cacheInfo.dirPath}/${panelId}.json.gz`
    mitt.emit('is-loading')
    const result = await ossInstance.put(dataPath, compressedBlob, {
        headers: {
            'Content-Encoding': 'gzip',
            'Content-Type': 'application/json'
        }
    })
    mitt.emit('no-loading')
    return result.url
}

/**
 * 从阿里云下载压缩包并解压
 * @param url
 * @returns
 */
export async function fetchAndDecompressGzipJson(url) {
    const response = await fetch(url)

    const json = await response.json()
    return json
}

// 获取OSS凭证
async function getOSSToken(id: number) {
    const { data } = await apiInstance.bp.getZoneDashboardConfigOssTokenV2(id)
    cacheInfo.credentials = data?.credentials
    cacheInfo.dirPath = data?.dirPath
    cacheInfo.lastGetTokenTime = Date.now()
    return cacheInfo
}

// 初始化OSS实例
async function initOSSInstance(id?: number) {
    // 如果token过期，或者没有获取过，则重新获取
    if (
        cacheInfo.id !== id ||
        !cacheInfo.lastGetTokenTime ||
        !cacheInfo.credentials ||
        (cacheInfo.lastGetTokenTime && Date.now() - cacheInfo.lastGetTokenTime > EXPIRED_TIME)
    ) {
        cacheOSSInstance = null
        cacheInfo.id = id || null
        cacheInfo.lastGetTokenTime = 0
        cacheInfo.credentials = null
        cacheInfo.dirPath = ''
        const info = await getOSSToken(id)
        if (!info) return null
    }
    // 如果没有实例，则创建
    if (!cacheOSSInstance) {
        const { SecurityToken, AccessKeyId, AccessKeySecret } = cacheInfo.credentials || {}
        cacheOSSInstance = new OSS({
            region: 'oss-cn-hongkong',
            accessKeyId: AccessKeyId,
            accessKeySecret: AccessKeySecret,
            stsToken: `${SecurityToken}`,
            bucket: 'cbosv3',
            refreshSTSTokenInterval: 9000
        })
    }
    cacheOSSInstance.useBucket('cbosv3')
    return cacheOSSInstance
}
