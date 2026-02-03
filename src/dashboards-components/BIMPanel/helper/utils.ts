import {
    Scene,
    Color3,
    StandardMaterial,
    DynamicTexture,
    MeshBuilder,
    TransformNode,
    Texture,
    Color4,
    Engine,
    Mesh
} from '@babylonjs/core'
import { AdvancedDynamicTexture, Line, Rectangle, Ellipse, Image } from '@babylonjs/gui'
import { LabelPlanConfig } from './modelTypes'
import { useDeviceDataHook } from '@/toolkit/mqttStatusDeviceDataHook'
import { useDeviceData } from '@/components/common/custom-device-select-modal/useDeviceData'
import { cloneDeep } from 'lodash'

/** 遍历树结构
 * 从树结构中获取当前节点的信息
 * @param targetId 唯一id
 * @param list 树结构
 * @returns 找到的节点信息，如果未找到则返回null
 */
export function getNodeInfoById(list: any[], targetId: string) {
    // 递归查找节点的辅助函数
    function findNodeById(nodes, id) {
        for (const node of nodes) {
            // 检查当前节点
            if (node.sceneNodeData.id === id) {
                return node
            }

            // 如果有子节点，递归查找
            if (node.children && node.children.length > 0) {
                const foundNode = findNodeById(node.children, id)
                if (foundNode) {
                    return foundNode
                }
            }
        }
        return null // 未找到节点
    }

    // 从根节点开始查找
    return findNodeById(list, targetId)
}

/**
 * 从列表中根据id 找到 我需要的 节点
 * @param list 树结构
 * @param id 节点唯一id
 * @returns 找到的节点信息，如果未找到则返回null
 */
export function getNodeInfoByIdToList(list: any[], targetId: string) {
    const node = list.find(item => item.sceneNodeData.id === targetId)
    return node || null
}

/**
 * 遍历树结构 id
 * @param list 树结构
 * @param id 节点唯一id
 * @returns 找到的父节点信息，如果未找到则返回null
 */
export function getParentNodeInfoById(list: any[], targetId: string) {
    // 递归查找父节点的辅助函数
    function findParentNode(nodes, id, path = []) {
        for (let i = 0; i < nodes.length; i++) {
            const node = nodes[i]

            // 检查当前节点的子节点是否包含目标节点
            if (node.children && node.children.length > 0) {
                for (let j = 0; j < node.children.length; j++) {
                    const child = node.children[j]
                    if (child.sceneNodeData.id === id) {
                        return node // 找到了目标节点的父节点
                    }
                }

                // 在子节点中递归查找
                const foundParent = findParentNode(node.children, id, [...path, node])
                if (foundParent) {
                    return foundParent
                }
            }
        }
        return null // 未找到父节点
    }

    // 从根节点开始查找
    return findParentNode(list, targetId)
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

/**
 * 将树结构的数据转换成一维数组
 * @param treeData 树形结构数据
 * @param filter 可选的过滤函数，返回true表示保留该节点
 * @returns 扁平化后的一维数组
 */
export function treeToList<T extends { children?: T[] }>(
    treeData: T[],
    filter?: (node: T) => boolean
): T[] {
    const result: T[] = []

    function traverse(node: T) {
        // 如果提供了过滤函数，则根据过滤结果决定是否添加节点
        if (!filter || filter(node)) {
            // 创建一个不包含 children 的新对象
            const nodeWithoutChildren = { ...node }
            if ('children' in nodeWithoutChildren) {
                delete nodeWithoutChildren.children
            }
            // 将不包含 children 的节点添加到结果数组
            result.push(nodeWithoutChildren as T)
        }

        // 简化子节点检查逻辑
        const children = node.children
        if (children?.length) {
            children.forEach(traverse)
        }
    }

    // 遍历所有根节点
    treeData.forEach(traverse)

    return result
}

/**
 * 遍历树节点,将指定节点的disabled属性设置为true,其它节点的disabled属性设置为false
 * @param treeData 树形结构数据
 * @param targetId 需要禁用的节点ID
 * @param idField 节点ID字段名，默认为'sceneNodeData.id'
 * @returns 处理后的树形结构数据
 */
export function setNodeDisabled<T extends { children?: T[]; disabled?: boolean }>(
    treeData: T[],
    targetId: string,
    idField: string = 'sceneNodeData.id'
): T[] {
    // 深拷贝树结构，避免修改原始数据
    const clonedTree = JSON.parse(JSON.stringify(treeData)) as T[]

    // 递归处理每个节点
    function processNode(node: T) {
        // 获取节点ID，支持嵌套属性路径
        const getId = (obj: any, path: string) => {
            const keys = path.split('.')
            return keys.reduce((o, key) => (o && o[key] !== undefined ? o[key] : undefined), obj)
        }

        const nodeId = getId(node, idField)

        // 设置当前节点的disabled属性
        node.disabled = nodeId === targetId

        // 处理子节点
        if (node.children?.length) {
            node.children.forEach(processNode)
        }
    }

    // 处理所有根节点
    clonedTree.forEach(processNode)

    return clonedTree
}

// 创建气泡节点函数
/**
 * 创建一个带有文本的气泡 3D 节点
 * @param {Vector3} position - 气泡节点在世界空间中的位置
 * @param {string} text - 气泡中显示的文本内容 (支持自定义富文本标记)
 * @param {number} bubbleWidth - 气泡框的宽度 (像素)
 * @param {number} bubbleHeight - 气泡框的高度 (像素)
 * @param {number} lineLength - 从气泡底部到下方圆点的连线长度 (像素)
 * @param {number} lineSpacing - 文本行间距 (像素)
 * @param {{top: number, bottom: number, left: number, right: number}} padding - 气泡框内部文本的内边距 (像素)
 * @param {number} [lineWidth=5] - 连线的宽度 (像素), 注意：这里单位是像素，内部会乘以 scale
 * @param {object} [options={}] - 其他可选样式配置
 * @param {string} [options.lineColor] - 连线颜色
 * @param {string} [options.dotOuterColor] - 圆点外圈颜色
 * @param {string} [options.dotInnerColor] - 圆点内圈颜色
 * @param {string} [options.bubbleBorderColor] - 气泡边框颜色
 * @param {number} [options.bubbleBorderWidth] - 气泡边框宽度 (像素)
 * @param {number} [options.bubbleCornerRadius] - 气泡圆角半径 (像素)
 * @param {string} [options.bubbleBackgroundColor] - 气泡背景颜色
 * @param {string} [options.contentColor] - 文本默认颜色
 * @param {number} [options.bubbleAngle] - 气泡平面绕 Z 轴旋转的角度 (弧度)
 * @returns {TransformNode} 创建的气泡根节点
 */
export function createBubbleNodeLabel1(
    scene,
    position,
    text,
    options: LabelPlanConfig,
    isOffset: boolean = false
) {
    const {
        bubbleWidth,
        bubbleHeight,
        lineLength,
        lineSpacing,
        padding,
        lineWidth,
        lineColor = '#fff', // 连线颜色
        dotOuterColor = '#fff', // 圆点外圈颜色
        dotInnerColor = '#4166ff', // 圆点内圈颜色
        dotRadius = 15, // 圆点半径 (像素)
        bubbleBorderColor = '#fff', // 气泡边框颜色
        bubbleBorderWidth = 2, // 气泡边框宽度 (像素)
        bubbleCornerRadius = 12, // 气泡圆角半径 (像素)
        bubbleBackgroundColor = '#4166ff', // 气泡背景颜色
        contentColor = '#fff', // 文本默认颜色
        bubbleAngle = 0 // 气泡平面绕 Z 轴旋转的角度 (弧度)
    } = options
    // 移除 TransformNode 相关代码
    // --- 内部参数计算 ---
    const marginBottom = 0 // 底部额外边距 (像素), 当前未使用
    // 计算 Canvas 总尺寸 (像素)
    const canvasWidth = bubbleWidth
    const canvasHeight = bubbleHeight + lineLength + dotRadius * 2 + marginBottom

    // --- 高分辨率与抗锯齿 ---
    // 使用 scale 来提高 DynamicTexture 的分辨率，从而获得更平滑的边缘
    const scale = 8 // 或 8，提升分辨率
    const realCanvasWidth = canvasWidth * scale // 实际 Canvas 宽度
    const realCanvasHeight = canvasHeight * scale // 实际 Canvas 高度

    // --- 创建承载纹理的平面 ---
    // 计算 Babylon.js 中的平面尺寸 (单位)
    // 注意：这里的 100 是一个任意选择的缩放因子，用于将像素尺寸转换为 3D 世界单位
    // 你可以根据场景的整体比例调整这个值
    const planeScaleFactor = 100
    const bubblePlaneHeight = canvasHeight / planeScaleFactor
    const bubblePlaneWidth = canvasWidth / planeScaleFactor

    const plane = MeshBuilder.CreatePlane(
        'bubblePlane',
        { width: bubblePlaneWidth, height: bubblePlaneHeight },
        scene
    )
    // 直接设置平面位置
    plane.position = position.clone()
    const offsetY = bubblePlaneHeight / 2 // 保持原位置偏移逻辑
    if (isOffset) {
        plane.position.y += offsetY // 保持原位置偏移逻辑
    }

    plane.billboardMode = Mesh.BILLBOARDMODE_Y
    // plane.rotation.z = bubbleAngle

    // --- 创建动态纹理 ---
    const texture = new DynamicTexture(
        'bubbleTexture',
        { width: realCanvasWidth, height: realCanvasHeight },
        scene,
        true /* generate mipmaps */
    )
    texture.hasAlpha = true // 启用 alpha 通道以支持透明度
    // 设置纹理采样模式，BILINEAR 通常能在清晰度和性能之间取得较好平衡
    texture.updateSamplingMode(Texture.BILINEAR_SAMPLINGMODE)
    const ctx = texture.getContext() as any // 获取 2D 绘图上下文

    /**
     * 绘制圆角矩形路径
     * @param {CanvasRenderingContext2D} ctx - Canvas 2D 上下文
     * @param {number} x - 矩形左上角 x 坐标
     * @param {number} y - 矩形左上角 y 坐标
     * @param {number} width - 矩形宽度
     * @param {number} height - 矩形高度
     * @param {number} radius - 圆角半径
     */
    function drawRoundRect(ctx, x, y, width, height, radius) {
        ctx.beginPath()
        ctx.moveTo(x + radius, y)
        ctx.lineTo(x + width - radius, y)
        ctx.arcTo(x + width, y, x + width, y + radius, radius)
        ctx.lineTo(x + width, y + height - radius)
        ctx.arcTo(x + width, y + height, x + width - radius, y + height, radius)
        ctx.lineTo(x + radius, y + height)
        ctx.arcTo(x, y + height, x, y + height - radius, radius)
        ctx.lineTo(x, y + radius)
        ctx.arcTo(x, y, x + radius, y, radius)
        ctx.closePath()
    }

    /**
     * 在 Canvas 上绘制完整的气泡图形（包括背景、边框、连线、圆点和文本）
     * @param {string} textToDraw - 要绘制的原始文本（包含富文本标记）
     */
    function drawBubble(textToDraw) {
        // --- 1. 清除画布 ---
        // 获取背景色，如果未提供则使用默认半透明黑色
        // 使用 parseColorToRgba0 获取对应的完全透明色进行清除
        const clearColor = parseColorToRgba0(bubbleBackgroundColor)
        ctx.save() // 保存当前状态
        ctx.fillStyle = clearColor // 设置填充色为透明
        ctx.fillRect(0, 0, realCanvasWidth, realCanvasHeight) // 填充整个画布
        ctx.restore() // 恢复之前状态

        // --- 2. 设置全局绘图质量 ---
        ctx.imageSmoothingEnabled = false // 启用图像平滑
        ctx.imageSmoothingQuality = 'high' // 设置平滑质量

        // --- 3. 计算坐标和尺寸 (基于 scale) ---
        const scaledDotRadius = dotRadius * scale
        const scaledLineLength = lineLength * scale
        const scaledBubbleWidth = bubbleWidth * scale
        const scaledBubbleHeight = bubbleHeight * scale
        const scaledPadding = {
            top: padding.top * scale,
            bottom: padding.bottom * scale,
            left: padding.left * scale,
            right: padding.right * scale
        }
        const scaledLineWidth = lineWidth * scale // 使用传入的 lineWidth
        const scaledBorderWidth = bubbleBorderWidth * scale
        const scaledCornerRadius = bubbleCornerRadius * scale

        // 圆点中心坐标
        const dotCenterX = realCanvasWidth / 2
        const dotCenterY = realCanvasHeight - scaledDotRadius // 圆点位于画布最下方中心

        // 气泡框的绘制区域 Y 坐标起点
        const bubbleY = dotCenterY - scaledDotRadius - scaledLineLength - scaledBubbleHeight
        // 气泡框的绘制区域 X 坐标起点 (通常是 0)
        const bubbleX = 0

        // --- 4. 绘制底部圆点 ---
        // 外圈 (使用阴影模拟抗锯齿)
        ctx.save()
        ctx.beginPath()
        ctx.arc(dotCenterX, dotCenterY, scaledDotRadius, 0, Math.PI * 2)
        ctx.fillStyle = dotOuterColor
        ctx.shadowColor = dotOuterColor // 使用阴影颜色
        ctx.shadowBlur = 8 * scale // 阴影模糊半径，制造柔和边缘
        ctx.fill()
        ctx.restore()

        // 内圈
        ctx.save()
        ctx.beginPath()
        ctx.arc(dotCenterX, dotCenterY, scaledDotRadius * 0.7, 0, Math.PI * 2) // 内圈半径稍小
        ctx.fillStyle = dotInnerColor
        ctx.fill()
        ctx.restore()

        // --- 5. 绘制连线 ---
        ctx.save()
        ctx.beginPath()
        // 起点：圆点顶部
        ctx.moveTo(dotCenterX, dotCenterY - scaledDotRadius)
        // 终点：气泡框底部中心
        ctx.lineTo(dotCenterX, dotCenterY - scaledDotRadius - scaledLineLength)
        ctx.strokeStyle = lineColor
        ctx.lineWidth = scaledLineWidth
        ctx.lineCap = 'round' // 设置线条端点为圆形，使其更平滑
        ctx.stroke()
        ctx.restore()

        // --- 6. 绘制气泡框 (背景和边框) ---
        // 为了让边框精确绘制在 bubbleWidth/bubbleHeight 定义的范围内，
        // 绘制路径需要向内偏移 scaledBorderWidth / 2
        const pathX = bubbleX + scaledBorderWidth / 2
        const pathY = bubbleY + scaledBorderWidth / 2
        const pathW = scaledBubbleWidth - scaledBorderWidth
        const pathH = scaledBubbleHeight - scaledBorderWidth
        // 路径的圆角半径也需要减去边框宽度的一半
        const pathRadius = Math.max(0, scaledCornerRadius - scaledBorderWidth / 2) // 确保半径不为负

        ctx.save()
        // 使用辅助函数定义圆角矩形路径
        drawRoundRect(ctx, pathX, pathY, pathW, pathH, pathRadius)

        // 设置填充和边框样式
        ctx.fillStyle = bubbleBackgroundColor // 使用原始背景色填充
        ctx.strokeStyle = bubbleBorderColor
        ctx.lineWidth = scaledBorderWidth // 设置边框宽度

        // 先填充背景，再绘制边框 (stroke 会沿着路径中心绘制)
        ctx.fill()
        ctx.stroke()
        ctx.restore()

        // --- 7. 绘制富文本内容 ---
        // 默认样式
        const defaultFontSize = 28 * scale
        const defaultColor = contentColor
        const defaultAlign = 'left' // 默认对齐方式

        // 将文本按段落分割
        const paragraphs = textToDraw.split('\n')

        // 文本绘制的起始位置
        let currentY = bubbleY + scaledPadding.top + scaledBorderWidth

        // 处理每个段落
        paragraphs.forEach(paragraph => {
            // 段落的默认样式
            let paragraphAlign = defaultAlign
            let paragraphTop = 0

            // 提取段落级别的属性（对齐方式和段落顶部间距）
            const alignMatch = paragraph.match(/\[align=(left|center|right)\]/)
            if (alignMatch) {
                paragraphAlign = alignMatch[1]
                paragraph = paragraph.replace(alignMatch[0], '')
            }

            const paragraphTopMatch = paragraph.match(/\[paragraphTop=(\d+)\]/)
            if (paragraphTopMatch) {
                paragraphTop = parseInt(paragraphTopMatch[1]) * scale
                paragraph = paragraph.replace(paragraphTopMatch[0], '')
            }

            // 应用段落顶部间距
            currentY += paragraphTop

            // 解析段落内的富文本标记
            // 创建一个标记数组，每个元素包含：文本内容、颜色、字体大小
            const textSegments = []

            // 临时变量，用于构建当前文本段
            let remainingText = paragraph
            let currentSegment = {
                text: '',
                color: defaultColor,
                fontSize: defaultFontSize
            }

            // 循环处理所有样式标记
            while (remainingText.length > 0) {
                // 查找下一个样式标记
                const colorMatch = remainingText.match(/\[#([0-9a-fA-F]{6})\]/)
                const sizeMatch = remainingText.match(/\[size=(\d+)\]/)

                // 找出最近的标记
                let nextTagIndex = remainingText.length
                let nextTagType = null

                if (colorMatch && colorMatch.index < nextTagIndex) {
                    nextTagIndex = colorMatch.index
                    nextTagType = 'color'
                }

                if (sizeMatch && sizeMatch.index < nextTagIndex) {
                    nextTagIndex = sizeMatch.index
                    nextTagType = 'size'
                }

                // 如果没有找到标记，或标记在文本末尾
                if (nextTagIndex === remainingText.length || nextTagType === null) {
                    // 将剩余文本添加到当前段
                    currentSegment.text += remainingText
                    textSegments.push({ ...currentSegment })
                    break
                }

                // 将标记前的文本添加到当前段
                if (nextTagIndex > 0) {
                    currentSegment.text += remainingText.substring(0, nextTagIndex)
                    textSegments.push({ ...currentSegment })
                    remainingText = remainingText.substring(nextTagIndex)
                }

                // 处理找到的标记
                if (nextTagType === 'color') {
                    currentSegment = {
                        ...currentSegment,
                        text: '',
                        color: `#${colorMatch[1]}`
                    }
                    remainingText = remainingText.substring(colorMatch[0].length)
                } else if (nextTagType === 'size') {
                    currentSegment = {
                        ...currentSegment,
                        text: '',
                        fontSize: parseInt(sizeMatch[1]) * scale
                    }
                    remainingText = remainingText.substring(sizeMatch[0].length)
                }
            }

            // 如果段落为空，添加一个空段落以保持行距
            if (textSegments.length === 0) {
                textSegments.push({
                    text: '',
                    color: defaultColor,
                    fontSize: defaultFontSize
                })
            }

            // 计算段落总宽度（用于居中和右对齐）
            let totalWidth = 0
            textSegments.forEach(segment => {
                ctx.font = `bold ${segment.fontSize}px \"PingFang SC\", \"Microsoft YaHei\", Arial, sans-serif`
                totalWidth += ctx.measureText(segment.text).width
            })

            // 根据对齐方式计算起始 X 坐标
            let startX = bubbleX + scaledPadding.left + scaledBorderWidth
            if (paragraphAlign === 'center') {
                startX = bubbleX + (scaledBubbleWidth - totalWidth) / 2 + scaledBorderWidth
            } else if (paragraphAlign === 'right') {
                startX =
                    bubbleX +
                    scaledBubbleWidth -
                    totalWidth -
                    scaledPadding.right +
                    scaledBorderWidth
            }

            // 找出段落中最大的字体大小，用于确定行高
            let maxFontSize = 0
            textSegments.forEach(segment => {
                maxFontSize = Math.max(maxFontSize, segment.fontSize)
            })

            // 绘制段落中的所有文本段
            let currentX = startX
            textSegments.forEach(segment => {
                if (!segment.text) return // 跳过空文本段

                ctx.font = `bold ${segment.fontSize}px \"PingFang SC\", \"Microsoft YaHei\", Arial, sans-serif`
                ctx.fillStyle = segment.color
                ctx.fillText(segment.text, currentX, currentY + maxFontSize * 0.7) // 0.7 是一个经验值，使文本垂直居中

                // 更新 X 坐标，为下一段文本做准备
                currentX += ctx.measureText(segment.text).width
            })

            // 更新 Y 坐标，为下一段落做准备
            currentY += maxFontSize + lineSpacing * scale
        })

        // 更新纹理
        texture.update()
    }

    /**
     *  // 示例气泡内容 (支持富文本格式)
                var content = "[#ffcc00][size=32][align=center]这是黄色32号[#00ccff][size=24]蓝色24号混排\n[#ff66cc][size=36][align=left][paragraphTop=30]这是粉色36号[#00ff00][size=20]绿色20号混排";
     */
    // 调用绘制函数，传入原始文本
    drawBubble(text)

    // --- 创建材质并应用纹理 ---
    const mat = new StandardMaterial(`bubbleMat_${text.substring(0, 5)}`, scene)
    mat.diffuseTexture = texture // 主要纹理
    mat.diffuseTexture.hasAlpha = true // 确认纹理有 Alpha 通道
    mat.emissiveColor = new Color3(1, 1, 1) // 自发光颜色设为白色，使纹理颜色不受光照影响
    mat.specularColor = new Color3(0, 0, 0) // 禁用镜面反射
    mat.backFaceCulling = false // 关闭背面剔除，使平面双面可见
    // 设置 Alpha 混合模式，PREMULTIPLIED_PORTERDUFF 通常能较好地处理预乘 Alpha 纹理的边缘
    mat.alphaMode = Engine.ALPHA_PREMULTIPLIED_PORTERDUFF

    plane.material = mat // 将材质赋给平面

    return {
        node: plane,
        options: {
            bubbleWidth,
            bubbleHeight,
            lineLength,
            lineSpacing,
            padding,
            lineWidth,
            lineColor, // 连线颜色
            dotOuterColor, // 圆点外圈颜色
            dotInnerColor, // 圆点内圈颜色
            bubbleBorderColor, // 气泡边框颜色
            bubbleBorderWidth, // 气泡边框宽度 (像素)
            bubbleCornerRadius, // 气泡圆角半径 (像素)
            bubbleBackgroundColor, // 气泡背景颜色
            contentColor, // 文本默认颜色
            dotRadius,
            bubbleAngle // 气泡平面绕 Z 轴旋转的角度 (弧度)
        },
        offsetY
    } // 返回创建的根节点
} // 结束 createBubbleNode 函数

/**
 * 将内容数据列表转换为气泡绘制函数可识别的富文本字符串
 * @param contentDataList 内容数据列表
 * @returns 格式化的富文本字符串
 */
export function convertContentDataToBubbleText(contentDataList: any[]): string {
    if (!contentDataList || contentDataList.length === 0) {
        return ''
    }

    // 构建富文本字符串
    const textParts: string[] = []
    contentDataList.forEach(item => {
        // 每个项目作为一个段落
        let paragraphText = ''

        // 添加段落顶部间距（如果不是第一段）
        if (item.paddingTop) {
            paragraphText += `[paragraphTop=${item.paddingTop}]`
        }

        // 添加对齐方式
        if (item.textAlign) {
            paragraphText += `[align=${item.textAlign}]`
        }

        // 添加文字大小
        if (item.fontSize) {
            paragraphText += `[size=${item.fontSize}]`
        }

        // 添加文字颜色（去掉#号）
        if (item.contentColor) {
            const colorCode = item.contentColor.startsWith('#')
                ? item.contentColor.substring(1)
                : item.contentColor
            paragraphText += `[#${colorCode}]`
        }

        // 添加内容文本
        if (item.dataType === 'text') {
            // 文本数据直接添加内容
            paragraphText += item.content || ''
        } else if (item.dataType === 'device' && item.deviceInfo) {
            // 设备数据：先添加描述
            paragraphText += item.content || ''

            // 如果有设备信息，添加空格（而不是换行）
            if (item.deviceInfo) {
                // 添加空格
                paragraphText += ' '

                // 设备值的样式
                if (item.deviceInfo.fontSize) {
                    paragraphText += `[size=${item.deviceInfo.fontSize}]`
                }

                if (item.deviceInfo.valueColor) {
                    const valueColorCode = item.deviceInfo.valueColor.startsWith('#')
                        ? item.deviceInfo.valueColor.substring(1)
                        : item.deviceInfo.valueColor
                    paragraphText += `[#${valueColorCode}]`
                }

                // 设备值占位符，实际使用时可能需要替换为真实数据
                paragraphText += getDeviceInstValue(item.deviceInfo.deviceId, item.deviceInfo.inst)

                // 添加单位
                if (item.deviceInfo.unit) {
                    paragraphText += ` ${item.deviceInfo.unit}`
                }
            }
        }

        // 将段落添加到文本部分
        textParts.push(paragraphText)
    })

    // 使用换行符连接所有段落
    return textParts.join('\n')
}

/**
 * 将平铺结构转换为树结构
 * @param items 平铺结构数据数组
 * @returns 转换后的树结构数组
 */
export function listToTree<T extends { sceneNodeData: { id: string; parentId?: string } }>(
    items: T[]
): T[] {
    // 创建一个映射表，用于快速查找节点
    const itemMap: Record<string, any> = {}

    // 首先将所有项添加到映射表中（创建浅拷贝以避免引用问题）
    items.forEach(item => {
        const id = item.sceneNodeData.id
        itemMap[id] = cloneDeep(item)

        // 确保每个节点都有一个空的 children 数组
        if (!itemMap[id].children) {
            itemMap[id].children = []
        }
    })

    // 构建树结构
    const rootItems: T[] = []

    // 遍历所有项，将它们添加到父节点的children数组中

    for (let i = 0; i < items.length; i++) {
        const item = items[i]
        const id = item.sceneNodeData.id
        const parentId = item.sceneNodeData.parentId
        // 如果有父ID且父节点存在
        if (parentId && itemMap[parentId]) {
            // 将当前节点添加到父节点的children中
            itemMap[parentId].children.push(itemMap[id])
            continue
        } else {
            // 没有父节点或父节点不存在，作为根节点
            rootItems.push(itemMap[id])
            continue
        }
    }

    return rootItems
}

/**
 * 在树结构中查找指定节点的父节点
 * @param treeData 树形结构数据
 * @param targetId 目标节点ID
 * @param idField 节点ID字段路径，默认为'id'
 * @param childrenField 子节点字段名，默认为'children'
 * @returns 找到的父节点，如果未找到或目标是根节点则返回null
 */
export function findParentNode<T>(
    treeData: T[],
    targetId: string,
    idField: string = 'id',
    childrenField: string = 'children'
): T | null {
    // 获取节点ID的函数，支持嵌套属性路径，如'sceneNodeData.id'
    const getId = (obj: any, path: string): string => {
        const keys = path.split('.')
        return keys.reduce((o, key) => (o && o[key] !== undefined ? o[key] : undefined), obj)
    }

    // 递归查找父节点
    function findParent(nodes: T[], id: string, parent: T | null = null): T | null {
        for (const node of nodes) {
            // 检查当前节点是否为目标节点
            const nodeId = getId(node, idField)
            if (nodeId === id) {
                return parent // 返回父节点
            }

            // 获取子节点数组
            const children = node[childrenField as keyof T] as T[] | undefined

            // 如果有子节点，递归查找
            if (children && children.length > 0) {
                // 在子节点中查找，将当前节点作为父节点传递
                const found = findParent(children, id, node)
                if (found) {
                    return found // 找到了父节点，返回结果
                }
            }
        }

        return null // 未找到父节点
    }

    // 从根节点开始查找
    return findParent(treeData, targetId)
}

/** -------------------------- GUI ------------------------------- */

/**
 * 解析颜色字符串 (Hex, rgb, rgba) 并返回一个完全透明的对应 RGBA 字符串
 */
/**
 * 解析颜色字符串 (Hex, rgb, rgba) 并返回一个完全透明的对应 RGBA 字符串
 * 用于清除 Canvas 背景，避免在半透明背景下出现混合问题
 * @param {string} colorString - 输入的颜色字符串
 * @returns {string} - "rgba(r, g, b, 0)" 格式的字符串
 */
function parseColorToRgba0(colorString) {
    try {
        // 尝试 BabylonJS 的解析器 (优先处理 Hex)
        const babylonColor = Color4.FromHexString(colorString)
        // 如果成功且 alpha 不为 0 (说明不是 #RRGGBBAA 格式的透明色)，则使用其 RGB
        if (babylonColor.a !== 0) {
            return `rgba(${Math.round(babylonColor.r * 255)}, ${Math.round(babylonColor.g * 255)}, ${Math.round(babylonColor.b * 255)}, 0)`
        }
    } catch (_e) {
        // BabylonJS 解析失败，继续尝试其他格式
    }

    // 尝试匹配 rgba(r, g, b, a) 或 rgb(r, g, b)
    const rgbaMatch = colorString.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*[\d.]+)?\)/)
    if (rgbaMatch) {
        return `rgba(${rgbaMatch[1]}, ${rgbaMatch[2]}, ${rgbaMatch[3]}, 0)`
    }

    // 尝试匹配 #RGB
    const rgbShortMatch = colorString.match(/^#([0-9a-fA-F])([0-9a-fA-F])([0-9a-fA-F])$/)
    if (rgbShortMatch) {
        const r = parseInt(rgbShortMatch[1] + rgbShortMatch[1], 16)
        const g = parseInt(rgbShortMatch[2] + rgbShortMatch[2], 16)
        const b = parseInt(rgbShortMatch[3] + rgbShortMatch[3], 16)
        return `rgba(${r}, ${g}, ${b}, 0)`
    }

    // 尝试匹配 #RRGGBB
    const rgbLongMatch = colorString.match(/^#([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/)
    if (rgbLongMatch) {
        const r = parseInt(rgbLongMatch[1], 16)
        const g = parseInt(rgbLongMatch[2], 16)
        const b = parseInt(rgbLongMatch[3], 16)
        return `rgba(${r}, ${g}, ${b}, 0)`
    }

    console.warn('无法解析颜色字符串，将使用透明黑色清除:', colorString)
    return 'rgba(0,0,0,0)'
}

/**
 * 在 DynamicTexture 上绘制富文本内容
 */
function drawRichTextOnTexture(texture, parsedRichTextData, options: any, scale = 3) {
    const context = texture.getContext()
    const canvas = context.canvas

    // 从 options 中解构参数，并提供默认值
    const {
        font = 'bold Arial', // <--- 默认值也更新一下，虽然会被覆盖
        defaultColor = 'white',
        defaultFontSize = 18 * scale, // 单独提取默认字体大小
        lineHeightFactor = 1.2, // 行高因子（基于字体大小）
        padding = { top: 0, bottom: 0, left: 0, right: 0 },
        bubbleBackgroundColor = 'rgba(0,0,0,0)'
    } = options

    // 提取基础字体样式（如 "bold Arial"）
    // 这个正则现在应该能正确处理 "bold Arial"
    const baseFontStyleFamily = font || 'bold Arial' // 直接使用font，如果为空则使用默认值

    // 添加调试日志
    console.log('基础字体样式:', baseFontStyleFamily)

    // 清空画布
    const clearColor = parseColorToRgba0(bubbleBackgroundColor)
    context.fillStyle = clearColor
    context.fillRect(0, 0, canvas.width, canvas.height)

    context.textBaseline = 'top'

    let y = padding.top

    for (const line of parsedRichTextData) {
        // 使用解析后的数据
        // 应用段落顶部间距
        y += line.paragraphTop

        const segments = line.segments
        if (segments.length === 0) {
            // 如果是空行，仍然增加基于默认字体大小的行高
            y += defaultFontSize * lineHeightFactor
            continue
        }

        // 计算行高和总宽度，需要考虑不同字体大小
        let maxFontSizeInLine = 0
        let totalWidth = 0
        for (const segment of segments) {
            const fontSize = segment.size || defaultFontSize
            if (fontSize > maxFontSizeInLine) {
                maxFontSizeInLine = fontSize
            }
            // 临时设置字体以测量宽度
            context.font = `${fontSize}px ${baseFontStyleFamily}`
            totalWidth += context.measureText(segment.text).width
        }
        const currentLineHeight = maxFontSizeInLine * lineHeightFactor // 基于行内最大字体计算行高

        let x // 计算起始 X 坐标基于对齐方式
        if (line.align === 'center') {
            x = (canvas.width - totalWidth) / 2
        } else if (line.align === 'right') {
            x = canvas.width - padding.right - totalWidth
        } else {
            // left align
            x = padding.left
        }

        // 绘制当前行的所有段
        let currentX = x // 使用新变量跟踪当前绘制位置
        for (const segment of segments) {
            const fontSize = segment.size || defaultFontSize // 获取段落或默认字号
            // 确保字体设置格式正确：字体大小px 字体样式
            context.font = `${fontSize}px ${baseFontStyleFamily}`
            console.log(
                `绘制段落: "${segment.text}", 字体大小: ${fontSize}px, 设置的字体: ${context.font}`
            )
            context.fillStyle = segment.color || defaultColor // 使用段颜色或默认颜色
            context.fillText(segment.text, currentX, y)
            currentX += context.measureText(segment.text).width // 移动 X 坐标
        }

        y += currentLineHeight // 移动 Y 坐标到下一行
    }

    texture.update() // 更新纹理
}

// 解析富文本，支持：[#RRGGBB], [size=NN], [align=xxx], [paragraphTop=NN]
function parseRichText(text, scale = 3) {
    const lines = text.split('\n')
    const parsedLines = []

    for (const rawLine of lines) {
        let currentLineText = rawLine
        let lineAlign = 'left' // 默认行对齐
        let lineParagraphTop = 0 // 默认段前距

        // 提取行级属性 (只在行首检查，简化处理)
        const alignMatch = currentLineText.match(/\[align=(left|center|right)\]/)
        if (alignMatch) {
            lineAlign = alignMatch[1]
            currentLineText = currentLineText.replace(alignMatch[0], '')
        }
        const paragraphTopMatch = currentLineText.match(/\[paragraphTop=(\d+)\]/)
        if (paragraphTopMatch) {
            lineParagraphTop = parseInt(paragraphTopMatch[1], 10) * scale
            currentLineText = currentLineText.replace(paragraphTopMatch[0], '')
        }

        const segments = []
        const currentProperties = {
            color: null, // 默认颜色
            size: null // 默认字体大小
            // 可以添加更多段落级属性，如 fontStyle, fontWeight 等
        }
        let remainingText = currentLineText
        const tagRegex = /\[([^\]]+)\]/g // 匹配任何 [...] 标签

        while (remainingText.length > 0) {
            const tagMatch = tagRegex.exec(remainingText)

            if (tagMatch) {
                const tagIndex = tagMatch.index
                const tagContent = tagMatch[1] // 标签内容，如 #FF0000, size=24
                const fullTag = tagMatch[0] // 完整标签，如 [#FF0000], [size=24]

                // 1. 处理标签前的文本
                if (tagIndex > 0) {
                    segments.push({
                        text: remainingText.substring(0, tagIndex),
                        ...currentProperties // 应用当前属性
                    })
                }

                // 2. 解析标签并更新属性
                const colorMatch = tagContent.match(/#([0-9a-fA-F]{6})$/)
                const sizeMatch = tagContent.match(/size=(\d+)$/)
                const endTagMatch = tagContent.match(/\/(?:size)?$/) // 匹配 [/] 或 [/size]

                // 可以添加更多标签解析
                if (colorMatch) {
                    currentProperties.color = `#${colorMatch[1]}`
                } else if (sizeMatch) {
                    currentProperties.size = parseInt(sizeMatch[1], 10) * scale // 乘以缩放因子
                } else if (endTagMatch) {
                    // 结束标签，重置相关属性
                    currentProperties.size = null
                    currentProperties.color = null
                }
                // else if (otherTagMatch) { ... }

                // 3. 更新剩余文本和下次匹配的起始位置
                remainingText = remainingText.substring(tagIndex + fullTag.length)
                tagRegex.lastIndex = 0 // 重置 regex 状态
            } else {
                // 没有更多标签了，剩余的都是文本
                if (remainingText.length > 0) {
                    segments.push({
                        text: remainingText,
                        ...currentProperties // 应用当前属性
                    })
                }
                remainingText = '' // 处理完毕
            }
        }

        // 添加解析后的行数据
        parsedLines.push({
            align: lineAlign,
            paragraphTop: lineParagraphTop,
            segments: segments
        })
    }

    return parsedLines
}

// 更新气泡的函数
export function updateGUIBubble(
    id: string,
    advancedTexture: AdvancedDynamicTexture,
    newOptions: LabelPlanConfig,
    newText: string,
    scene: Scene
) {
    const rect = advancedTexture.getControlByName(`rect_${id}`) as Rectangle
    const line = advancedTexture.getControlByName(`line_${id}`) as Line
    const dot = advancedTexture.getControlByName(`dot_${id}`) as Ellipse
    const richTextImage = advancedTexture.getControlByName(`richTextImage_${id}`) as Image
    if (!rect || !line || !dot || !richTextImage) return
    const {
        bubbleWidth = 150,
        bubbleHeight = 100,
        lineLength = 20,
        padding = { top: 10, bottom: 10, left: 10, right: 10 },
        lineWidth = 4,
        lineColor = '#fff', // 连线颜色
        dotOuterColor = '#fff', // 圆点外圈颜色
        dotInnerColor = '#4166ff', // 圆点内圈颜色
        bubbleBorderColor = '#fff', // 气泡边框颜色
        bubbleBorderWidth = 2, // 气泡边框宽度 (像素)
        bubbleCornerRadius = 12, // 气泡圆角半径 (像素)
        bubbleBackgroundColor = '#4166ff', // 气泡背景颜色
        contentColor = '#fff', // 文本默认颜色
        dotRadius = 15 // 圆点半径 (像素)
    } = newOptions
    // 解析新尺寸
    const scale = 3 // 保持与创建时一致

    // 1. 更新位置 (如果提供了新位置)
    // if (newPosition) {
    //     bubbleData.point.position = newPosition
    // }

    // 2. 更新气泡矩形 (rect)
    rect.width = `${bubbleWidth}px`
    rect.height = `${bubbleHeight}px`
    rect.cornerRadius = bubbleCornerRadius || rect.cornerRadius // 保留旧值或更新
    rect.color = bubbleBorderColor || rect.color
    rect.thickness = bubbleBorderWidth || rect.thickness
    rect.background = bubbleBackgroundColor || rect.background
    // 重新计算 linkOffsetY
    rect.linkOffsetY = -(dotRadius / 2 + lineLength + bubbleHeight / 2)

    // 创建动态纹理
    const textureWidth = bubbleWidth * scale
    const textureHeight = bubbleHeight * scale
    const dynamicTexture = new DynamicTexture(
        `text_${id}`,
        { width: textureWidth, height: textureHeight },
        scene,
        true
    )
    dynamicTexture.hasAlpha = true

    // 解析新的富文本
    const newParsedTextData = parseRichText(newText, scale)

    // 重新绘制文本
    drawRichTextOnTexture(
        dynamicTexture,
        newParsedTextData,
        {
            // 传入解析后的数据
            font: 'bold Arial', // <--- 修改这里：移除默认大小，只留样式和族
            defaultColor: contentColor,
            defaultFontSize: 50 * scale, // 确保传递了默认字体大小
            lineHeightFactor: 1.2, // 或从 options 获取
            padding: {
                top: padding.top * scale,
                bottom: padding.bottom * scale,
                left: padding.left * scale,
                right: padding.right * scale
            },
            bubbleBackgroundColor: rect.background
        },
        scale
    )

    // 更新 Image 控件的 source
    richTextImage.source = dynamicTexture.getContext().canvas.toDataURL('svg')
    richTextImage.isPointerBlocker = true
    dynamicTexture.dispose()

    // 4. 更新小圆点 (dot)
    dot.width = `${dotRadius}px`
    dot.height = `${dotRadius}px`
    dot.color = dotOuterColor || dot.color
    dot.background = dotInnerColor || dot.background

    // 5. 更新连线 (line)
    line.lineWidth = lineWidth || line.lineWidth
    line.color = lineColor || line.color
    // 重新计算线的偏移和终点
    line.linkOffsetY = -(dotRadius / 2)
    line.y2 = bubbleHeight / 2

    // 手动触发 advancedTexture 更新，确保所有更改都渲染
    advancedTexture.markAsDirty()
}

// 创建气泡的方法，修改参数和内部实现
export function createGUIBubbleLabel1(
    pointId: string,
    scene: Scene,
    advancedTexture: AdvancedDynamicTexture,
    position,
    text,
    options: LabelPlanConfig
) {
    const {
        bubbleWidth = 150,
        bubbleHeight = 100,
        lineLength = 20,
        padding = { top: 0, bottom: 0, left: 0, right: 0 },
        lineWidth = 4,
        lineColor = '#fff', // 连线颜色
        dotOuterColor = '#fff', // 圆点外圈颜色
        dotInnerColor = '#4166ff', // 圆点内圈颜色
        bubbleBorderColor = '#fff', // 气泡边框颜色
        bubbleBorderWidth = 2, // 气泡边框宽度 (像素)
        bubbleCornerRadius = 12, // 气泡圆角半径 (像素)
        bubbleBackgroundColor = '#4166ff', // 气泡背景颜色
        contentColor = '#fff', // 文本默认颜色
        dotRadius = 20 // 圆点半径 (像素)
    } = options
    const scale = 3

    // 创建一个空挂载点 TransformNode
    const point = new TransformNode('guiBubble', scene)
    point.position = position
    // 给点 创建一个id
    point.id = pointId

    // 创建气泡矩形
    const rect = new Rectangle(`rect_${pointId}`)
    rect.width = `${bubbleWidth}px`
    rect.height = `${bubbleHeight}px`
    rect.cornerRadius = bubbleCornerRadius
    // rect.isPointerBlocker = true
    rect.color = bubbleBorderColor
    rect.thickness = bubbleBorderWidth
    rect.background = bubbleBackgroundColor
    rect.hoverCursor = 'pointer'
    advancedTexture.addControl(rect)
    rect.linkWithMesh(point)
    rect.linkOffsetY = -(dotRadius / 2 + lineLength + bubbleHeight / 2) // 使用 lineLength

    // 创建动态纹理
    const textureWidth = bubbleWidth * scale
    const textureHeight = bubbleHeight * scale
    const dynamicTexture = new DynamicTexture(
        `text_${pointId}`,
        { width: textureWidth, height: textureHeight },
        scene,
        true
    )
    dynamicTexture.hasAlpha = true

    // 解析富文本
    const parsedTextData = parseRichText(text)

    // 初始绘制文本
    drawRichTextOnTexture(
        dynamicTexture,
        parsedTextData,
        {
            // 传入解析后的数据
            font: 'bold Arial', // <--- 修改这里：移除默认大小，只留样式和族
            defaultColor: contentColor,
            defaultFontSize: 50, // 确保传递了默认字体大小
            lineHeightFactor: 1.2, // 或从 options 获取
            padding: {
                top: (padding.top || 0) * scale,
                bottom: (padding.bottom || 0) * scale,
                left: (padding.left || 0) * scale,
                right: (padding.right || 0) * scale
            },
            bubbleBackgroundColor: rect.background
        },
        scale
    )

    // 创建 Image 控件
    const richTextImage = new Image(
        `richTextImage_${pointId}`,
        dynamicTexture.getContext().canvas.toDataURL('svg')
    )
    richTextImage.isPointerBlocker = true

    dynamicTexture.dispose()
    richTextImage.width = '100%'
    richTextImage.height = '100%'
    richTextImage.stretch = Image.STRETCH_NONE
    rect.addControl(richTextImage)

    // 创建小圆点
    const dot = new Ellipse(`dot_${pointId}`)
    dot.width = `${dotRadius}px`
    dot.height = `${dotRadius}px`
    dot.color = dotOuterColor
    dot.thickness = 4
    dot.background = dotInnerColor
    advancedTexture.addControl(dot)
    dot.linkWithMesh(point)

    // 创建连线
    const line = new Line(`line_${pointId}`)
    line.lineWidth = lineWidth
    line.color = lineColor
    advancedTexture.addControl(line)
    line.linkWithMesh(point)
    line.connectedControl = rect
    line.linkOffsetY = -(dotRadius / 2) // 线的起点在点的上边缘
    line.y2 = bubbleHeight / 2 // 线的终点正好在气泡的下边缘

    return {
        node: point,
        options: {
            bubbleWidth,
            bubbleHeight,
            lineLength,
            // lineSpacing,
            padding,
            lineWidth,
            lineColor, // 连线颜色
            dotOuterColor, // 圆点外圈颜色
            dotInnerColor, // 圆点内圈颜色
            bubbleBorderColor, // 气泡边框颜色
            bubbleBorderWidth, // 气泡边框宽度 (像素)
            bubbleCornerRadius, // 气泡圆角半径 (像素)
            bubbleBackgroundColor, // 气泡背景颜色
            contentColor, // 文本默认颜色
            dotRadius
            // bubbleAngle // 气泡平面绕 Z 轴旋转的角度 (弧度)
        }
    }
}

/**
 * 控制 GUI 气泡的显示和隐藏
 * @param id 气泡ID
 * @param isVisible 是否可见
 */
export function setGUIBubbleVisible(id, isVisible, advancedTexture: AdvancedDynamicTexture) {
    // 查找气泡容器
    const controls = advancedTexture.getDescendants()
    for (const control of controls) {
        if (control.name.includes(id)) {
            control.isVisible = isVisible
        }
    }
}
const { getDeviceListData } = useDeviceDataHook()
const { deviceData } = useDeviceData()

/**
 * 获取设备指令的实际值
 */
function getDeviceInstValue(deviceId: string, inst: string) {
    const deviceStatesData = getDeviceListData(deviceId)

    const instVal = deviceStatesData && deviceStatesData[inst] ? deviceStatesData[inst] : 'Value'

    if (deviceData.value) {
        const { deviceProfileData } = cloneDeep(deviceData.value)
        const { statesProfile } = deviceProfileData.has(deviceId)
            ? deviceProfileData.get(deviceId)
            : { statesProfile: null }

        if (statesProfile && statesProfile.has(inst)) {
            const profileInst = statesProfile ? statesProfile.get(inst) : null

            const template = profileInst.template
            if (template && isEnum(template)) {
                // 如果是枚举 那么找到其枚举值
                const enumI18n = profileInst.enumI18n
                const enumValueI18n = enumI18n[instVal]
                const locale = localStorage.getItem('fusquare:locale')
                const enumValue = enumValueI18n ? enumValueI18n[locale] : null
                return enumValue || instVal
            }
        }
    }
    return instVal
}

/**
 * 判断指令的值是否是枚举
 */
function isEnum(template: any) {
    return template.enum?.length > 0
}
