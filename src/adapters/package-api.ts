/**
 * @package/ui/api 适配器
 * 提供 API 请求的 stub 实现
 */

import { getApi, getAuthInfo } from '../composables/useDashboardStore'

// 创建请求实例
export function createRequest(config?: any) {
    return {
        get: async (url: string, params?: any) => {
            const api = getApi()
            console.log('API GET:', url, params)
            return { data: null }
        },
        post: async (url: string, data?: any) => {
            console.log('API POST:', url, data)
            return { data: null }
        },
        put: async (url: string, data?: any) => {
            console.log('API PUT:', url, data)
            return { data: null }
        },
        delete: async (url: string) => {
            console.log('API DELETE:', url)
            return { data: null }
        }
    }
}

// API 实例
export const apiInstance = createRequest()

// 通用请求方法
export async function request<T = any>(config: {
    url: string
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
    data?: any
    params?: any
}): Promise<{ data: T }> {
    console.log('Request:', config)
    return { data: null as T }
}

// API 类 - 兼容原有 API 模块
export class API {
    static async get<T = any>(url: string, params?: any): Promise<{ data: T }> {
        return request({ url, method: 'GET', params })
    }
    
    static async post<T = any>(url: string, data?: any): Promise<{ data: T }> {
        return request({ url, method: 'POST', data })
    }
    
    static async put<T = any>(url: string, data?: any): Promise<{ data: T }> {
        return request({ url, method: 'PUT', data })
    }
    
    static async delete<T = any>(url: string): Promise<{ data: T }> {
        return request({ url, method: 'DELETE' })
    }
}

// 导出默认实例
export default apiInstance
