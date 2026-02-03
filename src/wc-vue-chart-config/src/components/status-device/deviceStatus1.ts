// 显示设备状态

import { Group, Rect, IText, util, filters } from 'fabric'
import { clearObject, setReadonlyObject, clearGroupObject, loadImageUrl } from '../lib/util'
export const deviceStatus1 = async (element: any, self: any, instruct) => {
    const { i18n, icon } = instruct.instructionInfo
    const lang = localStorage.getItem('fusquare:locale') || 'en'
    const i18nKey = i18n[lang]
    const iconUrl = icon['light'] || icon['default']
    // if (instruct?.template) {
    // 首先画一个矩形背景
    // 创建一个带圆角的矩形
    const { top, left, zoomX, zoomY, opacity, angle, scaleX, scaleY, id, width, height } = element

    // 创建一个组
    clearObject(self.canvas, `${id}_status1_group`)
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
        id: `${id}_status1_group`,
        parentId: id
    })

    setReadonlyObject(statusGroup)
    self.canvas.add(statusGroup)
    // 绘制背景矩形
    clearGroupObject(statusGroup, `${id}_status1_bg`)
    const segmenterBg = new Rect({
        left: left,
        top: top,
        fill: '#F6F8FF',
        width: width,
        height: height,
        rx: 8, // 圆角的水平半径
        ry: 8, // 圆角的垂直半径
        opacity: opacity,
        angle: angle,
        scaleX,
        scaleY,
        zoomX,
        zoomY,
        originX: 'center',
        originY: 'center',
        parentId: `${id}_status1_group`,
        id: `${id}_status1_bg`,
        value: 0,
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    setReadonlyObject(segmenterBg)
    statusGroup.add(segmenterBg)

    clearGroupObject(statusGroup, `${id}_status1_icon`)
    const imageSize = 24
    const instructSize = 7
    const valueSize = 8

    const objImg = await loadImageUrl(iconUrl, imageSize, scaleX, scaleY)
    // 图片的位置 12 是距离 背景左边的 固定宽度
    const imageLeft = left - (width * scaleX) / 2 + (imageSize * scaleX) / 2 + 9 * scaleX
    objImg.set({
        name: `${id}_status1_icon`,
        left: imageLeft,
        top: top,
        zoomX,
        zoomY,
        opacity,
        angle,
        originX: 'center',
        originY: 'center',
        id: `${id}_status1_icon`,
        value: 0,
        hoverCursor: 'pointer',
        moveCursor: 'default',
        parentId: `${id}_status1_group`
    })

    // // 添加对比度、亮度和饱和度滤镜
    // objImg.filters.push(new filters.HueRotation({ rotation: (-90 * Math.PI) / 180 }))
    // objImg.set({ imageSmoothingEnabled: false, imageSmoothingQuality: 'high' })
    // objImg.applyFilters()

    // 触发呼吸动画
    setReadonlyObject(objImg)
    statusGroup.add(objImg)

    clearGroupObject(statusGroup, `${id}_status1_text`)
    //设置指令名文字
    const instructI18n = new IText(String(i18nKey), {
        fontSize: instructSize * scaleX,
        textAlign: 'center',
        fill: '#868B91',
        fontFamily: 'PingFang',
        id: `${id}_status1_text`,
        parentId: `${id}_status1_group`,
        originX: 'center',
        originY: 'center',
        left: left,
        top: top,
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    const instructI18nHeight = instructI18n.getBoundingRect().height
    const instructI18nWidth = instructI18n.getBoundingRect().width
    instructI18n.set({
        left: imageLeft + (imageSize * scaleX) / 2 + 3 * scaleX + instructI18nWidth / 2,
        top: top - instructI18nHeight / 2
    })
    setReadonlyObject(instructI18n)
    statusGroup.add(instructI18n)
    //设置指令名文字
    clearGroupObject(statusGroup, `${id}_status1_value`)
    const unit = instruct?.template?.unit || ''
    const instructValue = new IText(String(instruct.value) + unit, {
        fontSize: valueSize * scaleX,
        textAlign: 'center',
        fill: '#1B1D1F',
        fontFamily: 'PingFang',
        id: `${id}_status1_value`,
        parentId: `${id}_status1_group`,
        originX: 'center',
        originY: 'center',
        left: left,
        top: top + 8 * scaleX,
        hoverCursor: 'default',
        moveCursor: 'default'
    })
    const instructValueHeight = instructValue.getBoundingRect().height
    const instructValueWidth = instructValue.getBoundingRect().width
    instructValue.set({
        left: imageLeft + (imageSize * scaleX) / 2 + 3 * scaleX + instructValueWidth / 2,
        top: top + instructValueHeight / 2
    })
    setReadonlyObject(instructValue)
    statusGroup.add(instructValue)
    self.canvas.requestRenderAll()
    // }
    // breatheEffect(objImg)
    // ;(function render() {
    //     util.requestAnimFrame(render)
    //     self.canvas.requestRenderAll()
    // })()
}

// function breatheEffect(obj) {
//     obj.animate(
//         { opacity: 0 },
//         {
//             duration: 2000, // 动画持续时间 4秒
//             onComplete: function () {
//                 // 缩小到原始大小
//                 obj.animate(
//                     { opacity: 1 }, // 恢复到原始大小
//                     {
//                         duration: 2000, // 动画持续时间 4秒
//                         onComplete: function () {
//                             // 递归调用，继续呼吸动画
//                             breatheEffect(obj)
//                         },
//                         easing: util.ease.easeInOutQuad // 使用平滑的缓动效果
//                     }
//                 )
//             },
//             easing: util.ease.easeInOutQuad // 使用平滑的缓动效果
//         }
//     )
// }
