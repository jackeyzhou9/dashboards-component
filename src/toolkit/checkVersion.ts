import { Modal } from 'ant-design-vue'
import { LOCALE_LANGUAGE_KEY } from './globalValues'
import { externalAccess } from './types'
import { decryptString } from '@/adapters/package-shared'
import { RoleCategory } from '@/adapters/package-shared'

const DEFAULT_INTERVAL = 1000 * 60 // 1分钟
const scriptReg = /\<script.*src=["'](?<src>[^"']+)/gm
const language = {
    en: {
        title: 'Version update prompt',
        content:
            'It is detected that the current version of the system has been updated, please refresh before use.'
    },
    'zh-cn': {
        title: '版本更新提示',
        content: '检测到系统当前版本已更新，请刷新后使用。'
    },
    'zh-tw': {
        title: '版本更新提示',
        content: '檢測到系統當前版本已更新，請刷新後使用。'
    }
}

let isInit = true
// 初始化时就获取当前页面的脚本列表
let lastScripts: string[] = []

// 获取当前页面的 script 标签中 /assets/index-xxx.js 的脚本 src 列表
function getCurrentPageScripts() {
    const scripts = document.querySelectorAll('script[src]')
    const result: string[] = []
    const reg = /\/assets\/index-[\w\d]+\.js$/
    scripts.forEach(script => {
        const src = script.getAttribute('src')
        if (src && reg.test(src)) {
            result.push(src)
        }
    })
    return result
}

// 获取最新的 js 文件
export async function extractNewScripts() {
    const htmlStr = await fetch(`${location.origin || '/'}?_timestamp=${Date.now()}`).then(res =>
        res.text()
    )
    const result: string[] = []
    if (!htmlStr) return result
    let match: RegExpExecArray | null = null
    while ((match = scriptReg.exec(htmlStr))) {
        if (match?.groups?.src) {
            result.push(match?.groups?.src)
        }
    }
    return result
}

// 检查是否需要更新
async function needUpdate() {
    const newScripts = await extractNewScripts()
    let result = false
    if (lastScripts.length > 0) {
        if (isInit) {
            result = !newScripts.includes(lastScripts[0])
        } else {
            if (newScripts.length !== lastScripts.length) {
                result = true
            }
            for (let i = 0; i < newScripts.length; i++) {
                if (newScripts[i] !== lastScripts[i]) {
                    result = true
                    break
                }
            }
        }
    }
    lastScripts = newScripts
    isInit = false
    return result
}

let timer: any = null
// 判断是否是iot设备：从URL参数判断 或者 当前用户role === 302 (OrganizationIotDevice)
async function isIotDevice(): Promise<boolean> {
    // 检查URL参数
    const urlParams = new URLSearchParams(window.location.search)
    const isFromExternal = externalAccess.includes(urlParams.get('from'))
    if (isFromExternal) {
        return true
    }

    // 检查用户角色是否为 IoT 设备角色
    try {
        const userInfoStr = localStorage.getItem('user_info')
        if (!userInfoStr) {
            return false
        }

        const userInfo = JSON.parse(await decryptString(userInfoStr))
        return userInfo?.role === RoleCategory.OrganizationIotDevice
    } catch (error) {
        console.error('Failed to check iot device user:', error)
        return false
    }
}

// 检查登录用户是否为大屏用户 (role === 303) 并且当前正在浏览器全屏状态下
async function isBigScreenUser(): Promise<boolean> {
    try {
        const userInfoStr = localStorage.getItem('user_info')
        if (!userInfoStr) {
            return false
        }

        const userInfo = JSON.parse(await decryptString(userInfoStr))
        const isScreenRole = userInfo?.role === RoleCategory.OrganizationScreen
        // 检查是否处于全屏状态
        const isFullscreen = !!document.fullscreenElement

        return isScreenRole && isFullscreen
    } catch (error) {
        console.error('Failed to check big screen user:', error)
        return false
    }
}

// 自动刷新
async function autoRefresh() {
    clearTimeout(timer)
    timer = setTimeout(async () => {
        const willUpdate = await needUpdate()
        // 如果是iot设备或大屏用户，那么不弹窗也不刷新
        const isIot = await isIotDevice()
        const isBigScreen = await isBigScreenUser()
        const shouldSkipUpdate = isIot || isBigScreen
        if (willUpdate && !shouldSkipUpdate) {
            const isConfirm = await openNotification()
            if (isConfirm) {
                location.reload()
            }

            return
        }
        autoRefresh()
    }, DEFAULT_INTERVAL)
}

// 打开版本更新提示
function openNotification() {
    const locale = localStorage.getItem(LOCALE_LANGUAGE_KEY) || 'en'
    const { title, content } = language[locale] || language.en
    return new Promise<boolean>(resolve => {
        Modal.confirm({
            title,
            content,
            okType: 'danger',
            centered: true,
            wrapClassName: 'confirm-modal',
            onOk() {
                resolve(true)
            },
            onCancel() {
                resolve(false)
            }
        })
    })
}

// 入口主函数
async function main() {
    lastScripts = getCurrentPageScripts()
    autoRefresh()
    // setupVersionCheck()
}

if (import.meta.env.PROD) {
    main()
}

// /** app 版本检测 */
// function setupVersionCheck() {
//     let isShow = false // 是否已经提示
//     /** 监听页面是否可见 */
//     document.addEventListener('visibilitychange', async () => {
//         // 页面不可见、已经提示、开发环境 不检测
//         if (isShow || document.visibilityState !== 'visible') return
//         // 检测是否有新版本
//         const willUpdate = await needUpdate()
//         if (!willUpdate) return
//         // 提示更新
//         isShow = true
//         const isConfirm = await openNotification()
//         if (isConfirm) {
//             location.reload()
//             return
//         }
//     })
// }
