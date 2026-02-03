// 清除Object
import { FabricImage, IText } from 'fabric'
import moment from 'moment'
import { statusStyleComp1, updateStatusLevelValue } from '@/wc-vue-chart-config/src/components/status-device/statusStyleComp1'
import { statusStyleComp2, updateStatusVerticalValue } from '@/wc-vue-chart-config/src/components/status-device/statusStyleComp2'
import { commonWarningFormat } from '@/defaultDefine'
import { AlarmDataType } from '@/types'
import { isEmpty } from 'lodash'

const ossUrl = 'https://cbosv3.oss-cn-hongkong.aliyuncs.com'

// 状态组件绘制方法映射
const statusCompMap = {
    Status1: statusStyleComp1,
    Status2: statusStyleComp2,
    Status3: statusStyleComp2,
    Status4: statusStyleComp1,
    Status5: statusStyleComp1,
    Status6: statusStyleComp1,
    Status7: statusStyleComp1,
    StatusCompLevel: statusStyleComp1,
    StatusCompVertical: statusStyleComp2
}

// 状态组件绘制方法映射
const updateStatusValueCompMap = {
    Status1: updateStatusLevelValue,
    Status2: updateStatusVerticalValue,
    Status3: updateStatusVerticalValue,
    Status4: updateStatusLevelValue,
    Status5: updateStatusLevelValue,
    Status6: updateStatusLevelValue,
    Status7: updateStatusLevelValue,
    StatusCompLevel: updateStatusLevelValue,
    StatusCompVertical: updateStatusVerticalValue
}

export const clearObject = (canvas: any, id: string) => {
    canvas
        .getObjects()
        .filter(obj => obj.id === id)
        .forEach(item => canvas?.remove(item))
}

export const clearObjectById = async (canvas: any, id: string): Promise<number[]> => {
    // 获取所有对象及其索引
    const objects = canvas.getObjects()

    // 过滤出匹配的对象并记录其索引
    const indices = objects
        .map((obj, index) => (obj.id === id ? index : -1))
        .filter(index => index !== -1)
    // 移除匹配的对象
    indices.forEach(index => canvas.remove(objects[index]))

    return indices
}

// 清除groupObject
export const clearGroupObject = (group: any, id: string) => {
    group
        .getObjects()
        .filter(obj => obj.id === id)
        .forEach(item => group?.remove(item))
}

export const setReadonlyObject = (object: any) => {
    // 非编辑状不允许编辑
    object.set({
        lockRotation: true,
        lockMovementY: true,
        lockMovementX: true,
        hasControls: false,
        selectable: false,
        hasBorders: false // 禁用选中边框
    })

    object.set({
        // hoverCursor: 'default',
        moveCursor: 'default'
    })
}
// 通过url载加远程图片
export const loadImageUrl = async (
    url: string,
    size: number,
    scaleX: number,
    scaleY: number
): Promise<any> => {
    // eslint-disable-next-line no-async-promise-executor
    return new Promise(async resolve => {
        if (!url) {
            return FabricImage.fromURL('')
        }
        const imgUrl = url.includes('http') ? `${url}` : `${ossUrl}/${url}`
        // const imgUrl = url.includes('http') ? `${url}` : `${ossUrl}/${url}`
        // if (imgUrl.startsWith(ossUrl)) {
        //     imgUrl = imgUrl.replace(ossUrl, '/cbosv3')
        // }
        try {
            const img = await FabricImage.fromURL(imgUrl, { crossOrigin: 'anonymous' })
            img.set({
                scaleX: (size / img.width) * scaleX,
                scaleY: (size / img.height) * scaleY
            })
            resolve(img)
        } catch (_error) {
            resolve(FabricImage.fromURL(''))
        }
    })
}

// 将字符串编码为 Uint8Array
export function utf8ToUint8Array(str) {
    return new TextEncoder().encode(str)
}

// 将 Uint8Array 转换为 Base64 字符串
export function uint8ArrayToBase64(array) {
    return btoa(String.fromCharCode.apply(null, array))
}
// 更新指令的 最新数值
export const updateDeviceStatus = async (canvas, instruct, obj, _value, name, zoom) => {
    const alarm = calcAlarm(obj.alarmList, obj.value)
    if (alarm) {
        const statusComp = statusCompMap[name]
        const statusGroup = await statusComp(obj, { canvas, zoom }, instruct)
        const indexArr = await clearObjectById(canvas, `${obj.id}_status_group`)
        // 将对象放回原来的堆栈位置
        if (indexArr.length > 0) {
            canvas.insertAt(indexArr[0], statusGroup)
        } else {
            canvas.add(statusGroup)
        }
    } else {
        const updateInsructValue = updateStatusValueCompMap[name]
        updateInsructValue(canvas, obj, obj.value, instruct, zoom)
    }
    canvas.requestRenderAll()
}

// 将时间戳转换成浏览器本地的时间
export const formatTime = (timestamp: number, format = 'YYYY-MM-DD HH:mm:ss') => {
    return moment(timestamp).format(format)
}

/**
 * 防抖
 * @param func
 * @param wait
 * @returns
 */
export function cusDebounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
): (...args: Parameters<T>) => void {
    const timeouts: { [key: string]: ReturnType<typeof setTimeout> | null } = {} // 用于保存不同 id 对应的定时器

    return function (...args: Parameters<T>): void {
        const id = args[args.length - 1] // 假设 id 是传入参数的最后一个
        if (timeouts[id] !== undefined && timeouts[id] !== null) {
            // 如果 id 相同且之前有防抖定时器，就清除它
            clearTimeout(timeouts[id] as ReturnType<typeof setTimeout>)
        }

        timeouts[id] = setTimeout(() => {
            // 执行原始函数
            func(...args)
            // 清除定时器记录
            timeouts[id] = null
        }, wait)
    }
}

// 计算文本值
export function calcTextValue(value, template) {
    let curVal = 0
    const { min, max, step } = template
    if (value < min) {
        curVal = min
    } else if (value > max) {
        curVal = max
    } else {
        curVal = Math.round(value / step) * step
    }
    const result = adjustPrecision(curVal, step) || min
    return result
}

/**
 * 使结果与步长的精度保持一致
 * @param curVal
 * @param multipleOf
 * @returns
 */
function adjustPrecision(curVal: number, multipleOf: number): number {
    // 获取 multipleOf 的小数位数
    const multipleOfStr = multipleOf.toString()
    const decimalIndex = multipleOfStr.indexOf('.')
    const decimalPlaces = decimalIndex === -1 ? 0 : multipleOfStr.length - decimalIndex - 1

    // 调整 curVal 的精度
    return parseFloat(curVal.toFixed(decimalPlaces))
}

/**
 * 修改svg 路径颜色
 * 获取远程的svg 文件,修改svg代码里面某个id对应标签的颜色 然后重新生成 url
 * @param svgUrl 本地 svg 文件的url
 * @param color 需要改变的颜色
 * @param id 需要改变的颜色对应的id
 * @returns 返回重新生成的url
 */
export const modifySvgPathColor = async (
    svgUrl: string,
    color: string,
    id: string
): Promise<string> => {
    try {
        // 1. 获取 SVG 文件
        const response = await fetch(svgUrl)
        if (!response.ok) {
            throw new Error('Failed to fetch SVG file')
        }
        // 2. 获取 SVG 内容
        const svgText = await response.text()

        // 3. 创建一个 DOMParser 解析 SVG 文本
        const parser = new DOMParser()
        const svgDoc = parser.parseFromString(svgText, 'image/svg+xml')
        // 4. 获取指定 id 的元素
        const targetElement = svgDoc.getElementById(id)
        if (!targetElement) {
            throw new Error(`Element with id "${id}" not found`)
        }

        // 5. 修改元素的颜色，假设修改 `fill` 属性
        targetElement.setAttribute('fill', color)
        // 6. 返回修改后的 SVG 内容并生成 URL
        const modifiedSvgText = new XMLSerializer().serializeToString(svgDoc)
        const modifiedSvgUrl = URL.createObjectURL(
            new Blob([modifiedSvgText], { type: 'image/svg+xml' })
        )

        return modifiedSvgUrl
    } catch (error) {
        console.error(error)
        throw new Error('Failed to get or modify the SVG')
    }
}

// 警报计算
export function calcAlarm(alarmList: AlarmDataType[] = [], curVal: any): any {
    const list =
        alarmList.map(item => {
            item['value'] = item.alarmValue
            return item
        }) || []
    const result = commonWarningFormat(list, curVal)

    return isEmpty(result) ? null : result
}

// 公用方法：计算文本宽度并截断文本
export function truncateTextToFit(
    text: string,
    fontSize: number,
    maxWidth: number,
    scale: number,
    fontFamily: string = 'PingFang'
): string {
    const ellipsis = '...'
    const tempText = new IText(`${text}`, {
        fontSize: fontSize, // 考虑缩放比例
        fontFamily: fontFamily,
        scaleX: scale
    })

    const ellipsisText = new IText(ellipsis, {
        fontSize: fontSize,
        fontFamily: fontFamily,
        scaleX: scale
    })

    const ellipsisWidth = ellipsisText.getBoundingRect().width

    let truncatedText = text
    while (
        tempText.getBoundingRect().width + ellipsisWidth > maxWidth &&
        truncatedText.length > 0
    ) {
        truncatedText = truncatedText.slice(0, -1)
        tempText.set('text', truncatedText)
    }

    return truncatedText + (truncatedText.length < text.length ? ellipsis : '')
}

export function isEmptyExceptZero(value) {
    // 如果是数字 0，则直接返回 false（不为空）
    if (value === 0) return false
    // 对其他值使用 _.isEmpty 检查
    return !value
}

/**
 * 设置开始位置
 * @param truncatedText
 * @param valueLength
 * @param hasEllipsis
 */
export function setStartIndex(truncatedText, valueLength, hasEllipsis) {
    const textlenght = truncatedText.length
    let startIndex = valueLength // 默认从 value 后面开始
    // 如果有省略号
    if (hasEllipsis) {
        if (valueLength >= textlenght - 3) {
            // 证明有部分值被省略 则从省略号开始
            startIndex = textlenght - 3
            // 如果 value 长度大于省略号长度，则从 value 后面开始
        } else {
            // 如果 value 长度小于省略号长度，则从 value 后面开始
            startIndex = valueLength
        }
    } else {
        startIndex = valueLength
    }
    return startIndex
}

// 根据缩放系数缩放object 的位置和scale
export const scaleObject = (element, zoom = 1) => {
    // 缩放位置
    element.left = element.left * zoom
    element.top = element.top * zoom
    element.scaleX = element.scaleX * zoom
    element.scaleY = element.scaleY * zoom
}

/**
 * 将数值保留指定位数的小数并四舍五入
 * @param num 需要处理的数值
 * @param decimals 需要保留的小数位数，默认为2
 * @returns 处理后的数值
 */
export function roundToDecimals(num: number, decimals: number = 2): number {
    const factor = Math.pow(10, decimals)
    return Math.round(num * factor) / factor
}
