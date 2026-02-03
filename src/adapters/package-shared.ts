/**
 * @/adapters/package-shared 适配器
 * 提供 shared 包的 stub 实现
 */

// 常用工具函数
export function debounce<T extends (...args: any[]) => any>(fn: T, wait: number) {
    let timer: ReturnType<typeof setTimeout> | null = null
    return function(this: any, ...args: Parameters<T>) {
        if (timer) clearTimeout(timer)
        timer = setTimeout(() => fn.apply(this, args), wait)
    }
}

export function throttle<T extends (...args: any[]) => any>(fn: T, wait: number) {
    let lastTime = 0
    return function(this: any, ...args: Parameters<T>) {
        const now = Date.now()
        if (now - lastTime >= wait) {
            lastTime = now
            return fn.apply(this, args)
        }
    }
}

export function deepClone<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj))
}

export function isEmpty(value: any): boolean {
    if (value == null) return true
    if (Array.isArray(value) || typeof value === 'string') return value.length === 0
    if (typeof value === 'object') return Object.keys(value).length === 0
    return false
}

// UUID 生成
export function uuid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0
        const v = c === 'x' ? r : (r & 0x3 | 0x8)
        return v.toString(16)
    })
}

export function formatDate(date: Date | string | number, format = 'YYYY-MM-DD HH:mm:ss') {
    const d = new Date(date)
    const map: Record<string, number> = {
        'YYYY': d.getFullYear(),
        'MM': d.getMonth() + 1,
        'DD': d.getDate(),
        'HH': d.getHours(),
        'mm': d.getMinutes(),
        'ss': d.getSeconds()
    }
    return format.replace(/YYYY|MM|DD|HH|mm|ss/g, k => 
        String(map[k]).padStart(2, '0')
    )
}

// 时区相关
export function getNowByTimeZone(timezone = 8) {
    const now = new Date()
    const utc = now.getTime() + now.getTimezoneOffset() * 60000
    return new Date(utc + timezone * 3600000)
}

export function formatToLocaleDateStr(date: Date | string | number, options?: Intl.DateTimeFormatOptions) {
    return new Date(date).toLocaleString('zh-CN', options)
}

// URL 正则
export const urlReg = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/

// Axios 参数序列化
export function axiosParamsSerializer(params: any) {
    const searchParams = new URLSearchParams()
    for (const key in params) {
        if (params[key] !== undefined && params[key] !== null) {
            if (Array.isArray(params[key])) {
                params[key].forEach((val: any) => searchParams.append(key, val))
            } else {
                searchParams.append(key, params[key])
            }
        }
    }
    return searchParams.toString()
}

// 格式化日期为 ISO 字符串
export function formatToDateIsoStr(date: Date | string | number | null = null, empty = '--') {
    if (!date) return empty
    return new Date(date).toISOString()
}

// 解析为结构化查询 (stub)
export function parseToStructuredQuery(
    bucket: string,
    startTime: string,
    timeZone: string,
    config: any,
    options?: { name?: string; endTime?: string }
): string {
    // Stub implementation
    return `from(bucket: "${bucket}") |> range(start: ${startTime})`
}

// 解密字符串 (stub)
export function decryptString(str: string): string {
    // Stub - 实际实现应该有加密逻辑
    return str
}

// 加密字符串 (stub)
export function encodeString(str: string): string {
    // Stub - 实际实现应该有加密逻辑
    return str
}

// 颜色辅助函数
export function isHexColor(color: string) {
    const reg = /^#([0-9a-fA-F]{3}|[0-9a-fA-f]{6})$/
    return reg.test(color)
}

export function hexToRGB(hex: string, str = true) {
    let sHex = hex.toLowerCase()
    if (isHexColor(hex)) {
        if (sHex.length === 4) {
            let sColorNew = '#'
            for (let i = 1; i < 4; i += 1) {
                sColorNew += sHex.slice(i, i + 1).concat(sHex.slice(i, i + 1))
            }
            sHex = sColorNew
        }
        const sColorChange: number[] = []
        for (let i = 1; i < 7; i += 2) {
            sColorChange.push(parseInt(`0x${sHex.slice(i, i + 2)}`))
        }
        if (!str) {
            return sColorChange
        }
        return `rgb(${sColorChange[0]},${sColorChange[1]},${sColorChange[2]})`
    }
    if (/^(rgb|RGB)/.test(sHex)) {
        const arr = sHex.replace(/(?:\(|\)|rgb|RGB)*/g, '').split(',')
        return arr.map(val => Number(val))
    }
    return sHex
}

export function rgbToHex(rgb: string) {
    const _this = rgb
    const reg = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/
    if (/^(rgb|RGB)/.test(_this)) {
        const aColor = _this.replace(/(?:\(|\)|rgb|RGB)*/g, '').split(',')
        let strHex = '#'
        for (let i = 0; i < aColor.length; i++) {
            let hex = Number(aColor[i]).toString(16)
            hex = String(hex).length === 1 ? `${0}${hex}` : hex
            if (hex === '0') {
                hex += hex
            }
            strHex += hex
        }
        if (strHex.length !== 7) {
            strHex = _this
        }
        return strHex
    }
    if (reg.test(_this)) {
        const aNum = _this.replace(/#/, '').split('')
        if (aNum.length === 6) {
            return _this
        }
        if (aNum.length === 3) {
            let numHex = '#'
            for (let i = 0; i < aNum.length; i += 1) {
                numHex += aNum[i] + aNum[i]
            }
            return numHex
        }
    } else {
        return _this
    }
}

export function colorToRgba(color: string, alpha: number) {
    color = rgbToHex(color) || color
    let sHex = String(color).toLowerCase()
    if (isHexColor(sHex)) {
        if (sHex.length === 4) {
            let sColorNew = '#'
            for (let i = 1; i < 4; i += 1) {
                sColorNew += sHex.slice(i, i + 1).concat(sHex.slice(i, i + 1))
            }
            sHex = sColorNew
        }
        const sColorChange = []
        for (let i = 1; i < 7; i += 2) {
            sColorChange.push(parseInt(`0x${sHex.slice(i, i + 2)}`))
        }
        return `rgba(${sColorChange.join(',')},${alpha})`
    }
    return sHex
}

export function hexToRGBA(hex: string) {
    let sHex = `${hex}`.toLowerCase()
    if (isHexColor(sHex)) {
        if (sHex.length === 4) {
            let sColorNew = '#'
            for (let i = 1; i < 4; i += 1) {
                sColorNew += sHex.slice(i, i + 1).concat(sHex.slice(i, i + 1))
            }
            sHex = sColorNew
        }
        const sColorChange: number[] = []
        for (let i = 1; i < 7; i += 2) {
            sColorChange.push(parseInt(`0x${sHex.slice(i, i + 2)}`))
        }
        return `rgba(${sColorChange.join(',')},1)`
    }
    return sHex
}

export function invertColor(color: string, opacity?: number) {
    color = hexToRGBA(color)
    const colorList = color
        .replace(/(?:\(|\)|rgb(a)?)*/g, '')
        .split(',')
        .map(item => Number(item))
    if (colorList.length !== 4) {
        colorList[3] = 1
    }
    return `rgba(${255 - colorList[0]}, ${255 - colorList[1]}, ${255 - colorList[2]}, ${opacity ?? colorList[3]})`
}

export function isTransparent(color: string) {
    color = hexToRGBA(color)
    const colorList = color
        .replace(/(?:\(|\)|rgb(a)?)*/g, '')
        .split(',')
        .map(item => Number(item))
    return colorList[3] === 0
}

export function getBgColor(el: HTMLElement | null) {
    if (!el) return '#fff'
    let style = window.getComputedStyle(el)
    let bgColor = style.backgroundColor
    while (el && style && isTransparent(bgColor)) {
        el = el.parentElement
        if (!el) break
        style = window.getComputedStyle(el)
        bgColor = style.backgroundColor
    }
    if (isTransparent(bgColor)) {
        bgColor = '#fff'
    }
    return bgColor
}

// 类型导出
export interface ResponseData<T = any> {
    code: number
    data: T
    message: string
}

// Error codes
export enum ErrorCode {
    SUCCESS = 0,
    ERROR = -1,
    UNAUTHORIZED = 401,
    FORBIDDEN = 403,
    NOT_FOUND = 404,
    INTERNAL_ERROR = 500
}

// Dashboard sub category
export type DashboardSubCategory = 'dashboard' | 'area' | 'classRoom' | string

// APP 支付方式
export enum MpayAppPayMethod {
    ALIPAY_CN = 23,
    ALIPAY_HK = 36,
    VISA_OR_MASTERCARD = 71,
    WECHAT_PAY = 42
}

// trigger click event stub
export function triggerClickEvent(event: any) {
    console.log('triggerClickEvent', event)
}

// 时区列表
export const TimeZoneList = [
    { id: 'UTC', 'zh-cn': '世界协调时间 (UTC)', en: 'Coordinated Universal Time (UTC)', 'zh-tw': '世界協調時間 (UTC)' },
    { id: 'America/New_York', 'zh-cn': '纽约（美国东部时间）', en: 'New York (Eastern Time)', 'zh-tw': '紐約（美國東部時間）' },
    { id: 'America/Chicago', 'zh-cn': '芝加哥（美国中部时间）', en: 'Chicago (Central Time)', 'zh-tw': '芝加哥（美國中部時間）' },
    { id: 'America/Los_Angeles', 'zh-cn': '洛杉矶（美国太平洋时间）', en: 'Los Angeles (Pacific Time)', 'zh-tw': '洛杉磯（美國太平洋時間）' },
    { id: 'Europe/London', 'zh-cn': '伦敦（英国时间）', en: 'London (UK Time)', 'zh-tw': '倫敦（英國時間）' },
    { id: 'Europe/Paris', 'zh-cn': '巴黎（中欧时间）', en: 'Paris (Central European Time)', 'zh-tw': '巴黎（中歐時間）' },
    { id: 'Asia/Dubai', 'zh-cn': '迪拜（海湾标准时间）', en: 'Dubai (Gulf Standard Time)', 'zh-tw': '迪拜（海灣標準時間）' },
    { id: 'Asia/Shanghai', 'zh-cn': '上海（中国标准时间）', en: 'Shanghai (China Standard Time)', 'zh-tw': '上海（中國標準時間）' },
    { id: 'Asia/Hong_Kong', 'zh-cn': '中国香港（中国香港时间）', en: 'Hong Kong (Hong Kong Time)', 'zh-tw': '中國香港（中國香港時間）' },
    { id: 'Asia/Taipei', 'zh-cn': '中国台北（中国台北时间）', en: 'Taipei (Taipei Time)', 'zh-tw': '中國台北（中國台北時間）' },
    { id: 'Asia/Tokyo', 'zh-cn': '东京（日本标准时间）', en: 'Tokyo (Japan Standard Time)', 'zh-tw': '東京（日本標準時間）' },
    { id: 'Asia/Seoul', 'zh-cn': '首尔（韩国标准时间）', en: 'Seoul (Korea Standard Time)', 'zh-tw': '首爾（韓國標準時間）' },
    { id: 'Asia/Singapore', 'zh-cn': '新加坡（新加坡标准时间）', en: 'Singapore (Singapore Time)', 'zh-tw': '新加坡（新加坡時間）' },
    { id: 'Australia/Sydney', 'zh-cn': '悉尼（澳大利亚东部时间）', en: 'Sydney (Australia Eastern Time)', 'zh-tw': '悉尼（澳大利亞東部時間）' },
    { id: 'Pacific/Auckland', 'zh-cn': '奥克兰（新西兰时间）', en: 'Auckland (New Zealand Time)', 'zh-tw': '奧克蘭（新西蘭時間）' }
]

// 日期格式提示
export const DATE_FORMAT_TOOLTIP = [
    { placeholder: 'YY', output: '18', desc: { 'zh-cn': '两位数的年份', 'zh-tw': '兩位數的年份', en: 'Two-digit year' } },
    { placeholder: 'YYYY', output: '2018', desc: { 'zh-cn': '四位数的年份', 'zh-tw': '四位數的年份', en: 'Four-digit year' } },
    { placeholder: 'MM', output: '01-12', desc: { 'zh-cn': '月份，两位数', 'zh-tw': '月份，兩位數', en: 'Month, two digits' } },
    { placeholder: 'DD', output: '01-31', desc: { 'zh-cn': '月份里的一天，两位数', 'zh-tw': '月份裡的一天，兩位數', en: 'Day of the month, two digits' } },
    { placeholder: 'HH', output: '00-23', desc: { 'zh-cn': '小时，两位数', 'zh-tw': '小時，兩位數', en: 'Hour, two digits' } },
    { placeholder: 'mm', output: '00-59', desc: { 'zh-cn': '分钟，两位数', 'zh-tw': '分鐘，兩位數', en: 'Minute, two digits' } },
    { placeholder: 'ss', output: '00-59', desc: { 'zh-cn': '秒 两位数', 'zh-tw': '秒 兩位數', en: 'Second, two digits' } },
    { placeholder: 'A', output: 'AM PM', desc: { 'zh-cn': '上午/下午', 'zh-tw': '上午/下午', en: 'AM / PM' } }
]

export default {
    debounce,
    throttle,
    deepClone,
    isEmpty,
    uuid,
    formatDate,
    getNowByTimeZone,
    formatToLocaleDateStr,
    urlReg,
    axiosParamsSerializer
}
