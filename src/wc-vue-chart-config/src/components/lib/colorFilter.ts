import { cloneDeep } from 'lodash-es'

/**
 * 颜色滤镜转换工具类
 */
export class ColorFilter {
    /**
     * 将颜色值转换为RGB对象
     * @param color - 十六进制颜色值或RGB颜色值
     * @returns RGB对象
     */
    static parseColor(color: string): { r: number; g: number; b: number } {
        // 创建一个临时div来解析颜色
        const div = document.createElement('div')
        div.style.color = color
        document.body.appendChild(div)
        const computedColor = window.getComputedStyle(div).color
        document.body.removeChild(div)

        // 解析RGB值
        const matchResult = computedColor.match(/\d+/g)
        if (!matchResult) {
            throw new Error('无法解析颜色值')
        }
        const [r, g, b] = matchResult.map(Number)
        return { r, g, b }
    }

    /**
     * RGB转HSL
     * @param rgb RGB对象
     * @returns HSL对象
     */
    static rgbToHsl(rgb: { r: number; g: number; b: number }): { h: number; s: number; l: number } {
        let { r, g, b } = rgb
        r /= 255
        g /= 255
        b /= 255

        const max = Math.max(r, g, b)
        const min = Math.min(r, g, b)
        let h = 0,
            s = 0
        const l = (max + min) / 2

        if (max !== min) {
            const d = max - min
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

            switch (max) {
                case r:
                    h = (g - b) / d + (g < b ? 6 : 0)
                    break
                case g:
                    h = (b - r) / d + 2
                    break
                case b:
                    h = (r - g) / d + 4
                    break
            }
            h /= 6
        }

        return {
            h: h * 360,
            s: s * 100,
            l: l * 100
        }
    }

    /**
     * HSL转RGB
     * @param hsl HSL对象
     * @returns RGB对象
     */
    static hslToRgb(hsl: { h: number; s: number; l: number }): { r: number; g: number; b: number } {
        let { h, s, l } = hsl
        h /= 360
        s /= 100
        l /= 100

        let r: number, g: number, b: number

        if (s === 0) {
            r = g = b = l // 灰色
        } else {
            const hue2rgb = (p: number, q: number, t: number): number => {
                if (t < 0) t += 1
                if (t > 1) t -= 1
                if (t < 1 / 6) return p + (q - p) * 6 * t
                if (t < 1 / 2) return q
                if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
                return p
            }

            const q = l < 0.5 ? l * (1 + s) : l + s - l * s
            const p = 2 * l - q

            r = hue2rgb(p, q, h + 1 / 3)
            g = hue2rgb(p, q, h)
            b = hue2rgb(p, q, h - 1 / 3)
        }

        return {
            r: Math.round(r * 255),
            g: Math.round(g * 255),
            b: Math.round(b * 255)
        }
    }

    /**
     * RGB转十六进制
     * @param rgb RGB对象
     * @returns 十六进制颜色值
     */
    static rgbToHex(rgb: { r: number; g: number; b: number }): string {
        const toHex = (n: number): string => {
            const hex = Math.round(n).toString(16)
            return hex.length === 1 ? `0${hex}` : hex
        }
        return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`
    }

    /**
     * 应用滤镜效果到颜色
     * @param color 输入颜色
     * @param filters 滤镜参数
     * @returns 处理后的颜色
     */
    static applyFilter(
        color: string,
        filters: {
            brightness?: number
            contrast?: number
            grayscale?: number
            hueRotate?: number
            saturate?: number
            sepia?: number
            invert?: number
            opacity?: number
        }
    ): string {
        // 解析初始颜色
        let rgb = this.parseColor(color)
        const hsl = this.rgbToHsl(rgb)

        // 应用亮度
        if (filters.brightness !== undefined && filters.brightness !== 100) {
            const factor = filters.brightness / 100
            rgb.r = Math.min(255, Math.round(rgb.r * factor))
            rgb.g = Math.min(255, Math.round(rgb.g * factor))
            rgb.b = Math.min(255, Math.round(rgb.b * factor))
        }

        // 应用对比度
        if (filters.contrast !== undefined && filters.contrast !== 100) {
            const factor = (filters.contrast / 100) ** 2
            rgb.r = Math.min(255, Math.round(((rgb.r / 255 - 0.5) * factor + 0.5) * 255))
            rgb.g = Math.min(255, Math.round(((rgb.g / 255 - 0.5) * factor + 0.5) * 255))
            rgb.b = Math.min(255, Math.round(((rgb.b / 255 - 0.5) * factor + 0.5) * 255))
        }

        // 应用灰度
        if (filters.grayscale !== undefined && filters.grayscale > 0) {
            const gray = Math.round(0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b)
            const factor = filters.grayscale / 100
            rgb.r = Math.round(rgb.r * (1 - factor) + gray * factor)
            rgb.g = Math.round(rgb.g * (1 - factor) + gray * factor)
            rgb.b = Math.round(rgb.b * (1 - factor) + gray * factor)
        }

        // 应用色相旋转
        if (filters.hueRotate !== undefined && filters.hueRotate !== 0) {
            hsl.h = (hsl.h + filters.hueRotate) % 360
            if (hsl.h < 0) hsl.h += 360
            rgb = this.hslToRgb(hsl)
        }

        // 应用饱和度
        if (filters.saturate !== undefined && filters.saturate !== 100) {
            hsl.s *= filters.saturate / 100
            hsl.s = Math.min(100, Math.max(0, hsl.s))
            rgb = this.hslToRgb(hsl)
        }

        // 应用褐色
        if (filters.sepia !== undefined && filters.sepia > 0) {
            const sr = Math.min(255, Math.round(rgb.r * 0.393 + rgb.g * 0.769 + rgb.b * 0.189))
            const sg = Math.min(255, Math.round(rgb.r * 0.349 + rgb.g * 0.686 + rgb.b * 0.168))
            const sb = Math.min(255, Math.round(rgb.r * 0.272 + rgb.g * 0.534 + rgb.b * 0.131))

            const factor = filters.sepia / 100
            rgb.r = Math.round(rgb.r * (1 - factor) + sr * factor)
            rgb.g = Math.round(rgb.g * (1 - factor) + sg * factor)
            rgb.b = Math.round(rgb.b * (1 - factor) + sb * factor)
        }

        // 应用反相
        if (filters.invert !== undefined && filters.invert > 0) {
            const factor = filters.invert / 100
            rgb.r = Math.round(rgb.r * (1 - factor) + (255 - rgb.r) * factor)
            rgb.g = Math.round(rgb.g * (1 - factor) + (255 - rgb.g) * factor)
            rgb.b = Math.round(rgb.b * (1 - factor) + (255 - rgb.b) * factor)
        }

        // 应用不透明度（返回rgba格式）
        if (filters.opacity !== undefined && filters.opacity !== 100) {
            return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${filters.opacity / 100})`
        }

        // 返回十六进制颜色
        return this.rgbToHex(rgb)
    }
}

// 工厂方法创建实例（可选）
export const createColorFilter = (): ColorFilter => new ColorFilter()

/**
 * 使用示例
 */
export function testUse() {
    // 示例：原始颜色
    const originalColor = '#4166FF' // 十六进制颜色

    // 示例：应用多种滤镜
    const filters = {
        brightness: 120, // 增加亮度 (120%)
        contrast: 90, // 减少对比度 (90%)
        grayscale: 50, // 应用 50% 灰度
        hueRotate: 45, // 色相旋转 45 度
        saturate: 150, // 增加饱和度 (150%)
        sepia: 30, // 应用 30% 褐色效果
        invert: 10, // 反相 10%
        opacity: 80 // 设置不透明度为 80%
    }

    // 使用 ColorFilter 应用滤镜
    const filteredColor = ColorFilter.applyFilter(originalColor, filters)

    // 打印结果
    console.log('原始颜色:', originalColor)
    console.log('应用滤镜后的颜色:', filteredColor)
}

/**
 * 将样式颜色经过过滤器 转换
 * @param styleObj
 * @param filtersObj
 */

export function getFiltersStyleObj(
    styleObj: any,
    filtersObj: { hueRotate: number },
    colorPaths: string[][]
) {
    // 确保 hueRotate 是有效的数值，默认为 0
    const hueRotate = Number.isFinite(filtersObj.hueRotate) ? filtersObj.hueRotate : 0

    // 检查 styleObj 是否为对象
    if (typeof styleObj !== 'object' || styleObj === null) {
        throw new Error('styleObj must be a non-null object')
    }

    // 深拷贝 styleObj 以避免修改原始对象
    const newStyleObj = cloneDeep(styleObj)

    // 定义一个辅助函数来应用颜色过滤
    function applyHueRotate(colorKeyPath: string[]) {
        let currentObj: any = newStyleObj
        for (let i = 0; i < colorKeyPath.length - 1; i++) {
            const key = colorKeyPath[i]
            if (!currentObj[key]) {
                console.warn(
                    `Missing property in styleObj: ${colorKeyPath.slice(0, i + 1).join('.')}`
                )
                return
            }
            currentObj = currentObj[key]
        }
        const finalKey = colorKeyPath[colorKeyPath.length - 1]
        if (currentObj[finalKey]) {
            currentObj[finalKey] = ColorFilter.applyFilter(currentObj[finalKey], { hueRotate })
        } else {
            console.warn(`Missing final property in styleObj: ${colorKeyPath.join('.')}`)
        }
    }

    for (const path of colorPaths) {
        applyHueRotate(path)
    }

    return newStyleObj
}

// 色彩转换
export function translateColor(
    filter: { enable: boolean; hueRotate: number },
    eleStyle: any,
    defaultStyle: any,
    colorPaths: string[][]
) {
    // 启用滤镜
    if (filter && filter.enable) {
        const baseStyle = cloneDeep(defaultStyle)
        const targetStyle = cloneDeep(eleStyle) || cloneDeep(defaultStyle)
        // 如果启用滤镜 那么 只能在基础的 样式上做颜色过滤
        // 首先将除颜色以外的样式 替换到 eleStyle 上
        replaceColorPaths(baseStyle, targetStyle, colorPaths)
        return getFiltersStyleObj(targetStyle, { hueRotate: filter.hueRotate || 0 }, colorPaths)
    } else {
        // 禁用滤镜
        return { ...defaultStyle, ...eleStyle }
    }
}

// 替换颜色路径值
function replaceColorPaths(source: any, target: any, colorPaths: string[][]) {
    colorPaths.forEach(path => {
        let currentSource = source
        let currentTarget = target
        for (let i = 0; i < path.length - 1; i++) {
            currentSource = currentSource?.[path[i]]
            currentTarget = currentTarget?.[path[i]]
        }
        const finalKey = path[path.length - 1]
        if (currentSource && currentTarget) {
            currentTarget[finalKey] = currentSource[finalKey] // 替换目标项的颜色值
        }
    })
}
