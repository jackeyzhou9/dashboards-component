import OSS from 'ali-oss'
import { generateRandomUID } from './common'
const ali_store_url = 'ui_pugin_chart-attribute'

const getHost = () =>
    `${import.meta.env.SAAS_SERVER_URL}/api/v1` || 'https://saas-sandbox.cloud-building.com/api/v1'

// 获取sts凭证
export const getOssCredential = async (baseHeader: any): Promise<{ data: any }> => {
    const headers: any = new Headers({
        ...baseHeader
    })
    return new Promise(resolve => {
        const requestOptions: any = {
            method: 'GET',
            headers
        }
        fetch(`${getHost()}/bp/public/getOssCredential`, requestOptions)
            .then(res => res.json())
            .then((data: any) => {
                resolve(data)
            })
    })
}
// 上传图片
export async function putImage(file: any, baseHeader: any) {
    const { data } = await getOssCredential(baseHeader)
    const { credentials, dirPath } = data
    const { SecurityToken, AccessKeyId, AccessKeySecret } = credentials
    const client = new OSS({
        region: 'oss-cn-hongkong',
        accessKeyId: AccessKeyId,
        accessKeySecret: AccessKeySecret,
        stsToken: SecurityToken,
        bucket: 'cbosv3',
        refreshSTSTokenInterval: 9000
    })
    const filename = `${dirPath}/${ali_store_url}_${generateRandomUID()}`
    const res = await client.put(filename, file)
    return res
}
// 删除图片，后端已关闭这项功能
export async function deleteImage(name: string, baseHeader: any) {
    const { data } = await getOssCredential(baseHeader)
    const { credentials } = data
    const { SecurityToken, AccessKeyId, AccessKeySecret } = credentials
    const client = new OSS({
        region: 'oss-cn-hongkong',
        accessKeyId: AccessKeyId,
        accessKeySecret: AccessKeySecret,
        stsToken: SecurityToken,
        bucket: 'cbosv3',
        refreshSTSTokenInterval: 9000
    })
    const res = await client.delete(name)
    return res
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
