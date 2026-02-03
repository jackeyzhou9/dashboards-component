// 显示设备状态

import { Group, Rect, IText, Gradient } from 'fabric'
import {
    clearGroupObject,
    loadImageUrl,
    setReadonlyObject,
    calcAlarm,
    truncateTextToFit,
    isEmptyExceptZero,
    setStartIndex,
    scaleObject
} from '../lib/util'
import { translateColor } from '../lib/colorFilter'
import {
    gradientCoords,
    StatusCompVerticalColorPaths,
    StatusCompVerticalDefaultStyle,
    StatusCompVertical
} from '@/defaultCompData'
import { getI18n } from '../control-device/segmenterControl2'

export const statusStyleComp2 = async (element: any, self: any, instruct) => {
    scaleObject(element, self.zoom)
    let newStyleObj: StatusCompVertical
    const alarm = calcAlarm(element.alarmList, element.value)
    if (alarm) {
        newStyleObj = alarm.style
        element.value = alarm.content ? alarm.content : element.value
    } else {
        // 经过颜色过滤器处理后的样式
        newStyleObj = translateColor(
            element.filter,
            element.style,
            StatusCompVerticalDefaultStyle,
            StatusCompVerticalColorPaths
        )
    }

    // 首先画一个矩形背景
    // 创建一个带圆角的矩形
    const { top, left, zoomX, zoomY, opacity, angle, scaleX, id } = element

    // 创建一个组
    // clearObject(self.canvas, `${id}_status2_group`)
    const statusGroup = new Group([], {
        left: left,
        top: top,
        opacity: opacity,
        angle: angle,
        scaleX,
        scaleY: scaleX,
        originX: 'center',
        originY: 'center',
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    statusGroup.set({
        id: `${id}_status_group`,
        parentId: id,
        zoomX,
        zoomY
    })

    drawBg(element, statusGroup, newStyleObj)
    const objImg = await drawIcon(element, statusGroup, instruct, newStyleObj)

    const instructI18n = drawInstructName(element, statusGroup, instruct, newStyleObj)
    const instructValue = drawInstructValue(element, statusGroup, instruct, newStyleObj)

    const instructI18nBounding = instructI18n.getBoundingRect()

    const instructValueBounding = instructValue.getBoundingRect()

    const instructIconBounding = objImg.getBoundingRect()
    const imageSize = newStyleObj.style.icon.size

    const leftData = {
        left: {
            i18nLeft: left - (bgWidth / 2) * scaleX + instructI18nBounding.width / 2 + 4 * scaleX,
            valueLeft: left - (bgWidth / 2) * scaleX + instructValueBounding.width / 2 + 4 * scaleX,
            iconLeft: left - (bgWidth / 2) * scaleX + instructIconBounding.width / 2 + 4 * scaleX
        },
        center: {
            i18nLeft: left,
            valueLeft: left,
            iconLeft: left
        },
        right: {
            i18nLeft: left + (bgWidth / 2) * scaleX - instructI18nBounding.width / 2 - 4 * scaleX,
            valueLeft: left + (bgWidth / 2) * scaleX - instructValueBounding.width / 2 - 4 * scaleX,
            iconLeft: left + (bgWidth / 2) * scaleX - instructIconBounding.width / 2 - 4 * scaleX
        }
    }

    const positionLeft = leftData[newStyleObj.style.alignPosition.position]

    if (newStyleObj.style.icon.show && newStyleObj.content.name.show) {
        // true true

        instructValue.set({
            left: positionLeft.valueLeft,
            top:
                top +
                (instructI18nBounding.height / 2 + 4 * scaleX + instructValueBounding.height / 2)
        })

        const imageTop =
            top - instructI18nBounding.height / 2 - 3 * scaleX - (imageSize * scaleX) / 2
        objImg.set({
            left: positionLeft.iconLeft,
            top: imageTop
        })

        instructI18n.set({
            left: positionLeft.i18nLeft
        })

        statusGroup.add(objImg, instructI18n)
    } else if (!newStyleObj.style.icon.show && newStyleObj.content.name.show) {
        // false true
        instructValue.set({
            left: positionLeft.valueLeft,
            top: top + (instructValueBounding.height + instructI18nBounding.height) / 4
        })
        instructI18n.set({
            left: positionLeft.i18nLeft,
            top: top - (instructValueBounding.height + instructI18nBounding.height) / 4
        })

        statusGroup.add(instructI18n)
    } else if (!newStyleObj.content.name.show && newStyleObj.style.icon.show) {
        // true false
        // 获取指令名称
        instructValue.set({
            left: positionLeft.valueLeft,
            top: top + (instructIconBounding.height + instructValueBounding.height) / 4
        })
        objImg.set({
            left: positionLeft.iconLeft,
            top: top - (instructValueBounding.height + instructIconBounding.height) / 4
        })
        statusGroup.add(objImg)
    } else {
        // false false
        instructValue.set({
            left: positionLeft.valueLeft,
            top
        })
    }

    statusGroup.add(instructValue)
    setReadonlyObject(statusGroup)
    return statusGroup
}

const bgWidth = 96
const bgHeight = 96
function drawBg(ele, statusGroup, newStyleObj: StatusCompVertical) {
    // 绘制背景矩形
    const { top, left, zoomX, zoomY, opacity, angle, scaleX, scaleY, id } = ele
    // 绘制背景矩形
    clearGroupObject(statusGroup, `${id}_status2_bg`)
    const bgRect = new Rect({
        left: left,
        top: top,
        fill: newStyleObj.style.background.color,
        width: bgWidth,
        height: bgHeight,
        rx: 10, // 圆角的水平半径
        ry: 10, // 圆角的垂直半径
        opacity: opacity,
        angle: angle,
        scaleX,
        scaleY,
        zoomX,
        zoomY,
        originX: 'center',
        originY: 'center',
        parentId: `${id}_status2_group`,
        id: `${id}_status2_bg`,
        value: 0,
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    // 设置渐变填充
    if (newStyleObj.style.background.fillStyle === 'gradient') {
        const coords = gradientCoords[newStyleObj.style.background.direction]
        bgRect.set(
            'fill',
            new Gradient({
                type: 'linear', // 设置为线性渐变
                gradientUnits: 'percentage', // 使用百分比为单位
                coords,
                colorStops: [
                    { offset: 0, color: newStyleObj.style.background.color },
                    { offset: 1, color: newStyleObj.style.background.gradientColor }
                ]
            })
        )
    }
    if (newStyleObj.style.background.isShadow) {
        bgRect.set({
            shadow: {
                offsetX: 1,
                offsetY: 1,
                blur: newStyleObj.style.background.shadowBlur,
                spread: 0,
                color: newStyleObj.style.background.shadowColor
            }
        })
    }
    statusGroup.add(bgRect)
}

// 绘制图标
async function drawIcon(ele, statusGroup, instruct, newStyleObj: StatusCompVertical) {
    const { icon } = instruct.instructionInfo || { icon: undefined }
    let iconUrl = icon
        ? icon['light'] || icon['default']
        : 'icons/instruction-icon/default-icon.svg'

    if (newStyleObj.style.icon.url) {
        // 如果有上传的图标，则使用上传的图标
        iconUrl = newStyleObj.style.icon.url
    }

    const { top, left, zoomX, zoomY, opacity, angle, scaleX, scaleY, id } = ele

    // 图片的位置 12 是距离 背景左边的 固定宽度
    // const instructI18nHeight = instructI18n.getBoundingRect().height

    const imageSize = newStyleObj.style.icon.size
    clearGroupObject(statusGroup, `${id}_status2_icon`)
    const objImg = await loadImageUrl(iconUrl, imageSize, scaleX, scaleY)
    // const imageTop = top - instructI18nHeight / 2 - 3 * scaleX - (imageSize * scaleX) / 2
    objImg.set({
        name: `${id}_status2_icon`,
        left: left,
        top: top,
        zoomX,
        zoomY,
        opacity,
        angle,
        originX: 'center',
        originY: 'center',
        id: `${id}_status2_icon`,
        value: 0,
        hoverCursor: 'pointer',
        moveCursor: 'default',
        parentId: `${id}_status2_group`
    })

    return objImg
}

// 设置指令名称
function drawInstructName(
    element: any,
    statusGroup: any,
    instruct,
    newStyleObj: StatusCompVertical
) {
    const { top, left, scaleX, id, scaleY } = element

    const { i18n } = instruct.instructionInfo || { i18n: undefined }

    const lang = localStorage.getItem('fusquare:locale') || 'en'
    const i18nKey = i18n ? i18n[lang] : 'Name'

    // 计算可用宽度
    const availableWidth = bgWidth * scaleX

    // 使用公用方法截断文本
    const truncatedText = truncateTextToFit(
        i18nKey,
        newStyleObj.content.name.fontSize,
        availableWidth,
        scaleX,
        'PingFang'
    )
    clearGroupObject(statusGroup, `${id}_status2_name`)
    // 设置指令名文字
    const instructI18n = new IText(truncatedText, {
        fontSize: newStyleObj.content.name.fontSize,
        textAlign: 'center',
        fill: newStyleObj.content.name.color,
        fontFamily: 'PingFang',
        id: `${id}_status2_name`,
        parentId: `${id}_status2_group`,
        originX: 'center',
        originY: 'center',
        left: left,
        top: top,
        hoverCursor: 'default',
        moveCursor: 'default',
        scaleX,
        scaleY
    })

    return instructI18n
}

// // 绘制指令值
function drawInstructValue(
    element: any,
    statusGroup: any,
    instruct,
    newStyleObj: StatusCompVertical
) {
    const { top, left, scaleX, id, scaleY } = element

    clearGroupObject(statusGroup, `${id}_status_value`)
    const unit = instruct?.template?.unit || ''
    const value = isEmptyExceptZero(element.value) ? 'Value' : element.value
    const valueAndUnit = newStyleObj.content.unit.show ? `${value}${unit}` : value

    // 计算可用宽度
    const availableWidth = bgWidth * scaleX

    // 使用公用方法截断文本
    const truncatedText = truncateTextToFit(
        valueAndUnit,
        newStyleObj.content.value.fontSize,
        availableWidth,
        scaleX
    )
    // 设置指令名文字
    const instructValue = new IText(truncatedText, {
        fontSize: newStyleObj.content.value.fontSize,
        textAlign: 'center',
        fill: newStyleObj.content.value.color,
        fontFamily: 'PingFang',
        id: `${id}_status_value`,
        parentId: `${id}_status2_group`,
        originX: 'center',
        originY: 'center',
        left: left,
        top: top,
        hoverCursor: 'default',
        moveCursor: 'default',
        scaleX,
        scaleY
    })

    // 设置 `unit` 的样式
    const textlenght = truncatedText.length
    const valueLength = String(value).length // 计算 value 的长度

    instructValue.styles = {
        0: {} // 初始化行样式（Fabric.js 的行号从 0 开始）
    }
    // 检查是否有省略号
    const hasEllipsis = truncatedText.endsWith('...')

    const startIndex = setStartIndex(truncatedText, valueLength, hasEllipsis)
    // 给 unit 的每个字符设置样式
    for (let i = startIndex; i < textlenght; i++) {
        instructValue.styles[0][i] = {
            fill: newStyleObj.content.unit.show
                ? newStyleObj.content.unit.color
                : newStyleObj.content.value.color, // 单独给 unit 设置颜色
            fontSize: newStyleObj.content.unit.show
                ? newStyleObj.content.unit.fontSize
                : newStyleObj.content.value.fontSize // 根据是否有省略号决定字号
        }
    }
    return instructValue
}

/**
 * 更新指令值
 * @param canvas
 * @param element
 * @param value
 * @param instruct
 */
export const updateStatusVerticalValue = (
    canvas,
    element: any,
    value: any,
    instruct: any,
    zoom = 1
) => {
    scaleObject(element, zoom)
    const { scaleX } = element
    const unit = instruct?.template?.unit || ''
    // 经过颜色过滤器处理后的样式
    const newStyleObj = translateColor(
        element.filter,
        element.style,
        StatusCompVerticalDefaultStyle,
        StatusCompVerticalColorPaths
    )
    // 指令国际化
    const { enumI18n, locale } = getI18n(instruct)
    value = enumI18n?.[value]?.[locale] || value
    const valueAndUnit = newStyleObj.content.unit.show ? `${value}${unit}` : value

    // 计算可用宽度
    const availableWidth = bgWidth * scaleX

    // 使用公用方法截断文本
    const truncatedText = truncateTextToFit(
        valueAndUnit,
        newStyleObj.content.value.fontSize,
        availableWidth,
        scaleX
    )
    const statusGroup = canvas.getObjects().find(item => item.id === `${element.id}_status_group`)
    if (statusGroup) {
        const valueObj = statusGroup
            .getObjects()
            .find(item => item.id === `${element.id}_status_value`)
        if (valueObj) {
            valueObj.set('text', `${truncatedText}`)

            // 设置 `unit` 的样式
            const textlenght = truncatedText.length
            const valueLength = String(value).length // 计算 value 的长度

            valueObj.styles = {
                0: {} // 初始化行样式（Fabric.js 的行号从 0 开始）
            }
            // 检查是否有省略号
            const hasEllipsis = truncatedText.endsWith('...')
            const startIndex = setStartIndex(truncatedText, valueLength, hasEllipsis)
            // 给 unit 的每个字符设置样式
            for (let i = startIndex; i < textlenght; i++) {
                valueObj.styles[0][i] = {
                    fill: newStyleObj.content.unit.show
                        ? newStyleObj.content.unit.color
                        : newStyleObj.content.value.color, // 单独给 unit 设置颜色
                    fontSize: newStyleObj.content.unit.show
                        ? newStyleObj.content.unit.fontSize
                        : newStyleObj.content.value.fontSize // 根据是否有省略号决定字号
                }
            }
        }
    }
}
