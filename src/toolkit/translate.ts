/**
 * 翻译模块的基础 URL 和整个项目的基础 URL 逻辑不一样
 * 除了生产环境，其他环境都连接沙盒环境 API
 *
 * 本地开发环境: https://saas-sandbox.cloud-building.com/
 * *** 深圳 office: https://saas-sandbox.cloud-building.com/
 * 线上沙盒: /
 * 生产环境: /
 */

import { createI18n as _createI18n, useI18n as _useI18n } from 'vue-i18n'
import { IS_DEV } from '../toolkit/setting'
import { LOCALE_LANGUAGE_KEY } from '../toolkit/globalValues'

export type GetI18nListDto = {
    qf?: string // '' | 'id' | 'key' | 'en' | 'zhCn' | 'zhTw'
    qm?: boolean
    q?: string
    prop?: string // 'id' | 'key' | 'en' | 'zhCn' | 'zhTw'
    order?: string // 'ascending' | 'descending'
    limit?: number
    offset?: number
}

export type CreateI18nDto = {
    key: string
    en: string
    zhCn: string
    zhTw: string
}

export type UpdateI18nDto = {
    en: string
    zhCn: string
    zhTw: string
}

// TODO: 考虑深圳 office
const BASE_URL =
    `${import.meta.env.SAAS_SERVER_URL}/api` || 'https://saas-sandbox.cloud-building.com/api'
// 可以切换使用本地开发环境方便在没网络或者网络不稳定的情况下开发调试
// const BASE_URL = IS_DEV ? 'http://localhost:3000/' : '/'

const MSG = 'I18N-WANGNING-KEY-MESSING_IN_DEV'

const keySet = new Set<string>()

// fetch 统一拦截包装器
const fetch = async (
    input: string | URL | globalThis.Request,
    init?: RequestInit
): Promise<Response> => {
    const { fetch: originalFetch } = window
    const response = await originalFetch(input, init)

    if (!response.ok) {
        const error: any = new Error(response.statusText)
        error.code = response.status
        throw error
    }

    return response
}

/**
 * 开发环境自动翻译
 *
 * @param key
 * @returns
 */
const i18nUpsetByKey = async (key: string) => {
    if (keySet.has(key)) return null
    keySet.add(key)
    // console.info('---- 开发环境自动翻译:', { key })
    const res = await fetch(`${BASE_URL}/v1/bp/i18n/upsetByKey`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            key
        })
    })
    const json = await res.json()
    return json
}

const createMessages = (list: { key: string; en: string; zhCn: string; zhTw: string }[]) => {
    const messages: {
        en: { [key: string]: string }
        'zh-tw': { [key: string]: string }
        'zh-cn': { [key: string]: string }
    } = {
        en: {},
        'zh-tw': {},
        'zh-cn': {}
    }

    list.forEach(({ key, en, zhCn, zhTw }) => {
        messages.en[key] = en
        messages['zh-tw'][key] = zhTw
        messages['zh-cn'][key] = zhCn
    })

    return messages
}

/**
 * 获取翻译列表
 */
export const getI18nList = async (query?: GetI18nListDto) => {
    let searchParams = new URLSearchParams({
        limit: '10000'
    })
    if (query) {
        searchParams = new URLSearchParams(query! as Record<string, string>)
    }
    const url = `${BASE_URL}/v1/bp/i18n?${searchParams}`
    const res = await fetch(url)
    const json = await res.json()
    return json
}

/**
 * 暂不开放创建翻译
 * 创建翻译
 */
export const createI18n = async (body: CreateI18nDto) => {
    const res = await fetch(`${BASE_URL}/v1/bp/i18n`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
    })
    const json = await res.json()
    return json
}

/**
 * 获取翻译
 */
export const getI18n = async (id: number) => {
    const res = await fetch(`${BASE_URL}/v1/bp/i18n/${id}`)
    const json = await res.json()
    return json
}

/**
 * 更新翻译
 */
export const updateI18n = async (id: number, body: UpdateI18nDto) => {
    const res = await fetch(`${BASE_URL}/v1/bp/i18n/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
    })
    const json = await res.json()
    return json
}

/**
 * 暂不开放删除翻译
 * 删除翻译
 */
// export const deleteI18n = async (id: number) => {
//     const res = await fetch(`${BASE_URL}/v1/bp/i18n/${id}`, {
//         method: 'DELETE'
//     })
//     const json = await res.json()
//     return json
// }

/**
 * 创建翻译实例
 */
export const createI18nPlugin = async () => {
    const { list } = await getI18nList()
    const messages = createMessages(list)

    const locale = localStorage.getItem(LOCALE_LANGUAGE_KEY) || 'en'

    const i18n = _createI18n({
        legacy: false,
        locale,
        messages
    })

    return i18n
}

/**
 * 使用翻译
 */
export const useI18n = () => {
    const { t: _t, locale, mergeLocaleMessage } = _useI18n()

    const t = (key: string, translate = true): string => {
        if (IS_DEV && translate) {
            // 如果是开发环境
            const res = _t(key, MSG)

            if (res === MSG) {
                // 自动向数据库插入 key
                // console.info('---- 自动向数据库插入 key:', key)
                i18nUpsetByKey(key)
                    .then((res: { en: string; zhTw: string; zhCn: string } | null) => {
                        if (!res) return

                        const { en, zhTw, zhCn } = res

                        if (en && zhCn && zhTw) {
                            // 本地动态更新
                            // console.info('---- 本地动态更新成功:', { key, en, zhTw, zhCn })
                            mergeLocaleMessage('en', { [key]: en })
                            mergeLocaleMessage('zh-tw', { [key]: zhTw })
                            mergeLocaleMessage('zh-cn', { [key]: zhCn })
                        }
                    })
                    .catch(err => {
                        console.error('翻译失败:', key)
                        keySet.delete(key)
                        console.error(err)
                    })

                return key
            } else {
                return res
            }
        } else {
            return _t(key)
        }
    }
    if (!window['$t']) {
        window['$t'] = t
    }

    const tt = (key: string, translate = false): (() => string) => {
        return () => t(key, translate)
    }
    return {
        t,
        tt,
        locale,
        mergeLocaleMessage
    }
}
