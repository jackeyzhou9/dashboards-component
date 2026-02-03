/**
 * Error Handler 适配器
 * 提供错误处理的 stub 实现
 */

export function handleError(error: any) {
    console.error('[Dashboard Error]:', error)
}

export function handleApiError(error: any) {
    console.error('[Dashboard API Error]:', error?.message || error)
    return Promise.reject(error)
}

export function showErrorMessage(message: string) {
    console.error('[Error Message]:', message)
}

export default {
    handleError,
    handleApiError,
    showErrorMessage
}
