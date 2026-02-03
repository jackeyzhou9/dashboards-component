/** rgba 颜色取反 */
export function invertColor(color: string, opacity?: number) {
    color = hexToRGBA(color)
    const colorList = color
        .replace(/(?:\(|\)|rgb(a)?)*/g, '')
        .split(',')
        .map(item => Number(item))
    // 透明度默认为 1
    if (colorList.length !== 4) {
        colorList[3] = 1
    }
    return `rgba(${255 - colorList[0]}, ${255 - colorList[1]}, ${255 - colorList[2]}, ${opacity ?? colorList[3]})`
}

/** 十六进制颜色转 rgba */
export function hexToRGBA(hex: string) {
    let sHex = hex.toLowerCase()
    if (isHexColor(sHex)) {
        if (sHex.length === 4) {
            let sColorNew = '#'
            for (let i = 1; i < 4; i += 1) {
                sColorNew += sHex.slice(i, i + 1).concat(sHex.slice(i, i + 1))
            }
            sHex = sColorNew
        }
        //处理六位的颜色值
        const sColorChange: number[] = []
        for (let i = 1; i < 7; i += 2) {
            sColorChange.push(parseInt('0x' + sHex.slice(i, i + 2)))
        }
        return 'rgba(' + sColorChange.join(',') + ',1)'
    }
    return sHex
}

/**
 * 判断是否 十六进制颜色值.
 * 输入形式可为 #fff000 #f00
 */
export function isHexColor(color: string) {
    const reg = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/
    return reg.test(color)
}

/** 判断 rgba 颜色是否是透明 */
export function isTransparent(color: string) {
    color = hexToRGBA(color)
    const colorList = color
        .replace(/(?:\(|\)|rgb(a)?)*/g, '')
        .split(',')
        .map(item => Number(item))
    return colorList[3] === 0
}

/** 获取背景色 */
export function getBgColor(el: HTMLElement | null) {
    if (!el) return '#fff'
    let style = window.getComputedStyle(el)
    let bgColor = style.backgroundColor
    // 如果当前元素透明，查找非透明的父元素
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
// 定义一个函数，用于将RGBA颜色值转换为十六进制颜色值
export const rgbaToHex = (rgba: string): string => {
    if (!rgba) {
        return ''
    }
    // 去除字符串两端可能存在的空白字符
    rgba = rgba.trim()

    // 使用正则表达式匹配RGBA格式的颜色值，提取红、绿、蓝、透明度分量
    const parts = rgba.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/i)
    if (!parts) {
        return rgba
    }

    const r = parseInt(parts[1])
    const g = parseInt(parts[2])
    const b = parseInt(parts[3])
    const a = parseFloat(parts[4])

    // 对颜色分量的值进行范围校验，确保在合法区间内
    if (r < 0 || r > 255 || g < 0 || g > 255 || b < 0 || b > 255 || a < 0 || a > 1) {
        return rgba
    }

    // 将红、绿、蓝分量转换为十六进制并补全两位
    const hexR = r.toString(16).padStart(2, '0')
    const hexG = g.toString(16).padStart(2, '0')
    const hexB = b.toString(16).padStart(2, '0')

    if (a === 1) {
        return `#${hexR}${hexG}${hexB}`
    }

    // 将透明度分量转换为十六进制并补全两位，先将透明度值（0-1范围）转换为0-255范围
    const hexA = Math.round(a * 255)
        .toString(16)
        .padStart(2, '0')

    return `#${hexR}${hexG}${hexB}${hexA}`
}
