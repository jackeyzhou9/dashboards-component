// composables/useHotPatch.ts
import { ref } from 'vue'

export function useHotPatch() {
    const loading = ref(false)
    const error = ref<null | string>(null)

    /**
     * 加载并运行远程热更新 JS 脚本
     * @param url 远程 JS 文件地址
     * @param ctx 传入主项目上下文
     */
    async function runRemoteScript(codeStr: string, ctx: Record<string, any> = {}) {
        loading.value = true
        error.value = null

        try {
            // 用正则找出 function xxx(...) { ... }，忽略嵌套
            const funcRegex = /function\s+([a-zA-Z0-9_$]+)\s*\([^)]*\)\s*\{[\s\S]*?\}/g
            const match = funcRegex.exec(codeStr)

            if (!match) {
                throw new Error('No top-level function found')
            }

            const funcName = match[1] // 提取函数名

            // 构造一段代码：定义函数 + 执行它
            const runCode = `
                ${codeStr}
                return ${funcName}(ctx);
            `
            const result = new Function('ctx', runCode) // 用 new Function 执行
            return result(ctx)
        } catch (err: any) {
            error.value = err.message || '远程脚本执行失败'
            console.error('[HotPatch Error]', err)
        } finally {
            loading.value = false
        }
    }

    return {
        loading,
        error,
        runRemoteScript
    }
}
