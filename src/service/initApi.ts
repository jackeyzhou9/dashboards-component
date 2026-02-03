import { getApiClient } from '@/lib/api'
import { getAuthInfo } from '@/composables/useDashboardStore'

// 获取 API 实例的工厂函数
export const getApiInstance = () => {
    const authInfo = getAuthInfo()
    return getApiClient({
        org: authInfo.company,
        token: authInfo.token,
        locale: authInfo.locale
    })
}

export const apiInstance = {
    get bp() {
        return getApiInstance().bp
    }
}

// OSS 图片上传
export async function putOSSImage(file: File): Promise<string> {
    // Stub implementation - should be replaced with actual OSS upload
    console.log('Upload image:', file.name)
    return URL.createObjectURL(file)
}
