/**
 * 绘制分段器
 */
import { Group, IText, Rect } from 'fabric'
import {
    clearObject,
    setReadonlyObject,
    clearGroupObject,
    cusDebounce,
    scaleObject
} from '../lib/util'
import {
    SegmentColorPaths,
    SegmenterDefaultStyle,
    SegmentStyleType
} from '@/defaultCompData'
import { translateColor } from '../lib/colorFilter'
export const getI18n = (instruct, defaultList?) => {
    const enumI18n = instruct?.instructionInfo?.enumI18n ?? {}
    const locale = localStorage.getItem('fusquare:locale') || ''
    const controlKeys = []
    if (!instruct?.template?.enum) {
        return {
            enumList: defaultList || [],
            enumI18n,
            locale,
            controlKeys
        }
    }
    const enumList = instruct?.template?.enum.map(ele => {
        controlKeys.push(ele)
        return enumI18n?.[ele]?.[locale] ?? ele
    })
    return {
        enumList,
        controlKeys,
        enumI18n,
        locale
    }
}
export const setSegmenter2 = (element, self, instruct) => {
    scaleObject(element, self.zoom)
    // 首先绘制 里面的边框
    // 创建一个带圆角的矩形
    const { top, left, zoomX, zoomY, opacity, angle, scaleX, scaleY, id, width, height } = element

    // 经过颜色过滤器处理后的样式
    const newStyleObj: SegmentStyleType = translateColor(
        element.filter,
        element.style,
        SegmenterDefaultStyle,
        SegmentColorPaths
    )
    // const enumI18n = instruct?.instructionInfo?.enumI18n ?? {}
    // 将指令国际化 ---
    const { enumList, controlKeys } = getI18n(instruct, ['1', '2', '3', '4'])

    const padding = 2

    // 是否是群控
    const groupControl = instruct.groupControl
    const valueMap = self.valueMap
    // 初始值
    let initValue = enumList[0]

    if (groupControl) {
        // 若是群控则拿到 上一次控制的值,若拿不到则取第一个
        initValue = valueMap[element.id] || enumList[0]
    } else {
        // 若不是群控则取最小值
        initValue = enumList[0]
    }

    // 绘制背景矩形
    clearObject(self.canvas, `${id}_bg`)
    const segmenterBg = new Rect({
        left: left,
        top: top,
        fill: newStyleObj.style.background.color,
        width: width,
        height: height,
        scaleX,
        scaleY,
        rx: height / 2, // 圆角的水平半径
        ry: height / 2, // 圆角的垂直半径
        opacity: opacity,
        angle: angle,
        zoomX,
        zoomY,
        originX: 'center',
        originY: 'center',
        parentId: id,
        id: `${id}_bg`,
        value: 0,
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    setReadonlyObject(segmenterBg)
    self.canvas.add(segmenterBg)

    // 每个枚举的宽度
    const enumWidth = (width - padding * 2) / enumList.length
    const enumHeight = height - padding * 2
    // 滑块默认位置
    const pointLeftDefault =
        left -
        (width * scaleX) / 2 +
        enumWidth * scaleX * 0 +
        (enumWidth * scaleX) / 2 +
        padding * scaleX
    // 绘制滑块
    clearObject(self.canvas, `${id}_point_segmenter`)
    const pointSlider = new Rect({
        width: enumWidth,
        height: enumHeight,
        scaleX,
        scaleY,
        left: pointLeftDefault,
        top: top,
        rx: enumHeight / 2, // 圆角的水平半径
        ry: enumHeight / 2, // 圆角的垂直半径
        zoomX,
        zoomY,
        fill: newStyleObj.style.value.color,
        stroke: '',
        strokeWidth: 0,
        originX: 'center',
        originY: 'center',
        parentId: id,
        id: `${id}_point_segmenter`,
        value: initValue,
        hoverCursor: 'pointer',
        moveCursor: 'default'
    })

    setReadonlyObject(pointSlider)
    self.canvas.add(pointSlider)
    for (let i = 0; i < enumList.length; i++) {
        const isCurrent = i === 0
        // 每个枚举的位置
        const segmentLeft =
            left -
            (width * scaleX) / 2 +
            enumWidth * i * scaleX +
            (enumWidth * scaleX) / 2 +
            padding * scaleX
        clearObject(self.canvas, `${id}_group_${enumList[i]}`)
        const groupText = new Group([], {
            originX: 'center',
            originY: 'center',
            hoverCursor: 'pointer',
            moveCursor: 'default'
        })
        groupText.set({
            id: `${id}_group_${enumList[i]}`,
            parentId: id,
            value: enumList[i],
            controlKey: controlKeys[i]
        })
        setReadonlyObject(groupText)
        self.canvas.add(groupText)

        clearGroupObject(groupText, `enum_${id}_${enumList[i]}`)
        const textObj = new IText(String(enumList[i]), {
            fontSize: 6 * scaleX,
            textAlign: 'center',
            fill: isCurrent
                ? newStyleObj.content.value.selectTextColor
                : newStyleObj.content.value.defaultTextColor,
            fontFamily: 'PingFang',
            id: `enum_${id}_${enumList[i]}`,
            originX: 'center',
            originY: 'center',
            left: segmentLeft,
            top: top,
            hoverCursor: 'pointer',
            moveCursor: 'default'
        })
        setReadonlyObject(textObj)
        groupText.add(textObj)

        // 绘制一个透明的矩形 用于点击事件 避免点击区域太小
        const rect = new Rect({
            width: enumWidth - padding * scaleX,
            height: height,
            fill: 'transparent',
            left: segmentLeft,
            top: top,
            originX: 'center',
            originY: 'center',
            scaleX,
            scaleY
        })
        setReadonlyObject(rect)
        groupText.add(rect)

        groupText.on('mousedown', event => {
            const group: any = event.target!
            const value = group.value
            const left = group.left
            const preValue = pointSlider.value

            // 修改原来的字体颜色
            updateEnumTextColor(
                preValue,
                newStyleObj.content.value.defaultTextColor,
                self.canvas,
                id
            )
            // 修改现在的字体颜色
            updateEnumTextColor(value, newStyleObj.content.value.selectTextColor, self.canvas, id)
            pointSlider.set({
                left,
                value: value
            })
            // pointSlider.animate(
            //     { left, value },
            //     {
            //         duration: 200,
            //         onComplete: () => {
            //             console.log('动画完成')
            //             self.canvas.requestRenderAll()
            //         },
            //         easing: util.ease.easeInOutQuad // 使用平滑的缓动效果
            //     }
            // )
            // pointSlider.set({
            //     value
            // })
            // 发送指令
            debouncedSendInstruct(self, group?.controlKey || value, id)
        })
    }
}

// 创建防抖处理的 sendInstruct 方法
const debouncedSendInstruct = cusDebounce((self: any, value: any, id: string) => {
    self.sendInstruct(value, id)
}, 500)

// 修改字体颜色
const updateEnumTextColor = (text, color, canvas, id) => {
    // 找到上一个值的 objectGroup
    const preObjectGroup = canvas.getObjects().find(item => {
        return item.id === `${id}_group_${text}`
    })
    // 找到上一个值的 object
    const preObject = preObjectGroup?.getObjects().find(item => {
        return item.id === `enum_${id}_${text}`
    })
    preObject?.set({
        fill: color
    })
}

// 更新当前档位
export const updateSegmenterControl = (canvas, instruct, obj, value, zoom = 1) => {
    scaleObject(obj, zoom)
    const { id } = obj
    // 经过颜色过滤器处理后的样式
    const newStyleObj: SegmentStyleType = translateColor(
        obj.filter,
        obj.style,
        SegmenterDefaultStyle,
        SegmentColorPaths
    )
    // 将指令国际化 ---
    const { locale, enumI18n, enumList } = getI18n(instruct)
    const intValue = enumI18n?.[value]?.[locale] || value
    enumList.forEach(item => {
        // 修改原来的字体颜色
        updateEnumTextColor(item, newStyleObj.content.value.defaultTextColor, canvas, id)
    })

    const group = canvas.getObjects().find(item => {
        return item.id === `${id}_group_${intValue}`
    })
    const left = group?.left
    const pointSlider =
        group &&
        canvas.getObjects().find(item => {
            return item.id === `${id}_point_segmenter`
        })

    // 修改现在的字体颜色
    updateEnumTextColor(intValue, newStyleObj.content.value.selectTextColor, canvas, id)
    // pointSlider &&
    //     pointSlider.animate(
    //         { left, value },
    //         {
    //             duration: 200,
    //             onComplete: () => {
    //                 canvas.requestRenderAll()
    //             },
    //             easing: util.ease.easeInOutQuad // 使用平滑的缓动效果
    //         }
    //     )

    pointSlider?.set &&
        pointSlider.set({
            left,
            value: intValue
        })
}
