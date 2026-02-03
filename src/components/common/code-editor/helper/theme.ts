// Monaco Editor 环境配置
// 注意：Worker 需要由使用此包的项目自行配置
// 在你的项目中配置:
// import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker'
// import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker'
// ...etc

/**
 * 设置 Monaco Editor 环境
 * @param config Monaco 环境配置
 */
export function setupMonacoEnvironment(config?: {
    getWorker?: (moduleId: string, label: string) => Worker
}) {
    if (typeof window === 'undefined') return
    
    if (config?.getWorker) {
        (self as any).MonacoEnvironment = {
            getWorker: config.getWorker
        }
    }
}

// 导出一个检查函数，让使用者知道是否已配置
export function isMonacoConfigured(): boolean {
    return typeof window !== 'undefined' && !!(self as any).MonacoEnvironment
}
