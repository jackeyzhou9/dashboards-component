import { jsPDF } from 'jspdf'
import { v4 as uuidv4 } from 'uuid'
import { useDashboardI18n } from './useDashboardStore'

/** PDF导出选项接口 */
interface PDFExportOptions {
    filename?: string
    image?: {
        type?: 'jpeg' | 'png'
        quality?: number
        scale?: number
    }
    pdf?: {
        unit?: 'pt' | 'mm' | 'cm' | 'in'
        format?: string | number[]
        orientation?: 'portrait' | 'landscape'
        margin?: number
        compress?: boolean
    }
}

/**
 * 导出功能 Hook
 * 支持导出为 PDF 和图片
 */
export function useExport() {
    const { t } = useDashboardI18n()

    /** 检测是否为 Windows 系统 */
    function isWindows(): boolean {
        return /Win/.test(navigator.platform)
    }

    /** 获取元素的有效背景色 */
    function getBgColor(element: HTMLElement): string {
        let el: HTMLElement | null = element
        while (el) {
            const bg = window.getComputedStyle(el).backgroundColor
            if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
                return bg
            }
            el = el.parentElement
        }
        return '#ffffff'
    }

    /** 批量设置样式属性 */
    function setBatchStyles(element: HTMLElement, styles: Record<string, string>) {
        const styleString = Object.entries(styles)
            .map(([key, value]) => `${key.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${value}`)
            .join('; ')
        element.style.cssText += `; ${styleString}`
    }

    /** 检测是否为 WebGL/3D canvas */
    function isWebGLCanvas(canvas: HTMLCanvasElement): boolean {
        try {
            const context =
                canvas.getContext('webgl') ||
                canvas.getContext('webgl2') ||
                canvas.getContext('experimental-webgl')
            return !!context
        } catch {
            return false
        }
    }

    /** 处理 3D Canvas 截图 */
    async function capture3DCanvas(canvas: HTMLCanvasElement): Promise<string> {
        return new Promise((resolve, reject) => {
            try {
                const gl = canvas.getContext('webgl') || canvas.getContext('webgl2')
                if (gl) {
                    try {
                        ;(gl as WebGLRenderingContext).finish()
                        requestAnimationFrame(() => {
                            try {
                                resolve(canvas.toDataURL('image/png'))
                            } catch (error) {
                                reject(error)
                            }
                        })
                    } catch (webglError) {
                        reject(webglError)
                    }
                } else {
                    try {
                        resolve(canvas.toDataURL('image/png'))
                    } catch (error) {
                        reject(error)
                    }
                }
            } catch (error) {
                reject(error)
            }
        })
    }

    /** 预处理所有 Canvas 元素 */
    async function preprocessAllCanvasElements(container: HTMLElement): Promise<{
        replacedElements: HTMLElement[]
        processedCanvases: Set<HTMLCanvasElement>
        taintedCanvases: Set<HTMLCanvasElement>
    }> {
        const canvasElements = container.querySelectorAll('canvas')
        const replacedElements: HTMLElement[] = []
        const processedCanvases = new Set<HTMLCanvasElement>()
        const taintedCanvases = new Set<HTMLCanvasElement>()

        for (const canvas of Array.from(canvasElements)) {
            try {
                let dataUrl: string

                if (isWebGLCanvas(canvas)) {
                    dataUrl = await capture3DCanvas(canvas)
                } else {
                    dataUrl = canvas.toDataURL('image/png')
                }

                const img = document.createElement('img')
                img.src = dataUrl

                const computedStyle = window.getComputedStyle(canvas)
                const styleProps = {
                    width: computedStyle.width,
                    height: computedStyle.height,
                    position: computedStyle.position,
                    top: computedStyle.top,
                    left: computedStyle.left,
                    transform: computedStyle.transform,
                    'transform-origin': computedStyle.transformOrigin,
                    'user-select': 'none',
                    'pointer-events': 'none'
                }

                setBatchStyles(img, styleProps)
                img.draggable = false

                if (canvas.parentNode) {
                    canvas.parentNode.insertBefore(img, canvas)
                    canvas.style.display = 'none'
                    replacedElements.push(canvas)
                    processedCanvases.add(canvas)
                }
            } catch (error: any) {
                console.warn(`Canvas处理失败:`, error.message)
                taintedCanvases.add(canvas)
            }
        }

        return { replacedElements, processedCanvases, taintedCanvases }
    }

    /** 恢复原始 Canvas 元素 */
    function restoreCanvasElements(replacedElements: HTMLElement[]) {
        replacedElements.forEach(canvas => {
            canvas.style.display = ''
            const prevSibling = canvas.previousElementSibling
            if (prevSibling && prevSibling.tagName === 'IMG') {
                prevSibling.remove()
            }
        })
    }

    /** 添加临时样式修复 */
    function addExportStyles(container: HTMLElement, backgroundColor?: string): HTMLStyleElement {
        const styleElement = document.createElement('style')
        styleElement.id = 'export-fix-styles'

        const containerId = `export-container-${Date.now()}`
        const originalId = container.id
        container.id = containerId

        styleElement.innerHTML = `
            #${containerId} *::-webkit-scrollbar {
                display: none !important;
            }
            #${containerId} * {
                scrollbar-width: none !important;
                -ms-overflow-style: none !important;
            }
            #${containerId} {
                ${backgroundColor ? `background-color: ${backgroundColor} !important;` : ''}
            }
        `

        document.head.appendChild(styleElement)
        styleElement.setAttribute('data-original-id', originalId || '')
        styleElement.setAttribute('data-container-id', containerId)

        return styleElement
    }

    /** 移除临时样式 */
    function removeExportStyles(styleElement: HTMLStyleElement, container: HTMLElement) {
        const originalId = styleElement.getAttribute('data-original-id')
        if (originalId) {
            container.id = originalId
        } else {
            container.removeAttribute('id')
        }
        styleElement.remove()
    }

    /** 生成图片数据 (简化版，不依赖 snapdom) */
    async function generateImageData(
        dom: HTMLElement,
        options?: {
            type?: 'png' | 'jpeg'
            quality?: number
            scale?: number
        }
    ): Promise<string> {
        let replacedCanvasElements: HTMLElement[] = []
        let styleElement: HTMLStyleElement | null = null

        try {
            const canvasResult = await preprocessAllCanvasElements(dom)
            replacedCanvasElements = canvasResult.replacedElements

            const backgroundColor = getBgColor(dom)
            styleElement = addExportStyles(dom, backgroundColor)

            const waitTime = isWindows() ? 100 : 50
            await new Promise(resolve => setTimeout(resolve, waitTime))

            // 使用 html2canvas 或其他库 (这里简化处理)
            // 实际使用时需要引入 @zumer/snapdom 或 html2canvas
            const canvas = document.createElement('canvas')
            const scale = options?.scale || 1
            canvas.width = dom.scrollWidth * scale
            canvas.height = dom.scrollHeight * scale
            
            const ctx = canvas.getContext('2d')!
            ctx.fillStyle = backgroundColor
            ctx.fillRect(0, 0, canvas.width, canvas.height)

            // 注意：完整实现需要使用 snapdom 或 html2canvas
            // 这里返回空白画布作为占位
            const dataUrl = canvas.toDataURL(
                options?.type === 'jpeg' ? 'image/jpeg' : 'image/png',
                options?.quality
            )

            return dataUrl
        } finally {
            if (styleElement) {
                removeExportStyles(styleElement, dom)
            }
            restoreCanvasElements(replacedCanvasElements)
        }
    }

    /** 导出图片 */
    async function exportImage(dom: HTMLElement, name: string) {
        try {
            const dataUrl = await generateImageData(dom, {
                scale: 2,
                quality: 1
            })

            const link = document.createElement('a')
            link.href = dataUrl
            link.download = `${name || uuidv4()}.png`
            link.click()
            link.remove()
        } catch (error: any) {
            console.error('导出图片失败:', error.message)
            throw error
        }
    }

    /** 图片转 PDF */
    function imageDataToPDF(
        imageDataUrl: string,
        filename: string,
        imageWidth: number,
        imageHeight: number,
        options?: PDFExportOptions
    ) {
        return new Promise<void>((resolve, reject) => {
            try {
                const img = new Image()
                img.onload = () => {
                    try {
                        const aspectRatio = imageWidth / imageHeight
                        const orientation = aspectRatio > 1.3 ? 'landscape' : 'portrait'

                        let format: string | number[] = 'a4'
                        if (imageWidth > 2000 || imageHeight > 2000) format = 'a3'
                        if (imageWidth > 3000 || imageHeight > 3000) format = 'a2'

                        const pdf = new jsPDF({
                            orientation: options?.pdf?.orientation || orientation,
                            unit: options?.pdf?.unit || 'mm',
                            format: options?.pdf?.format || format,
                            compress: options?.pdf?.compress !== false
                        })

                        const pageWidth = pdf.internal.pageSize.getWidth()
                        const pageHeight = pdf.internal.pageSize.getHeight()
                        const margin = options?.pdf?.margin || 10

                        const availableWidth = pageWidth - margin * 2
                        const availableHeight = pageHeight - margin * 2

                        const scale = Math.min(
                            availableWidth / (imageWidth * 0.264583),
                            availableHeight / (imageHeight * 0.264583)
                        )

                        const pdfWidth = imageWidth * 0.264583 * scale
                        const pdfHeight = imageHeight * 0.264583 * scale

                        const x = (pageWidth - pdfWidth) / 2
                        const y = 0

                        pdf.addImage(
                            imageDataUrl,
                            options?.image?.type === 'jpeg' ? 'JPEG' : 'PNG',
                            x,
                            y,
                            pdfWidth,
                            pdfHeight
                        )

                        pdf.save(`${filename}.pdf`)
                        resolve()
                    } catch (error: any) {
                        reject(error)
                    }
                }
                img.onerror = (error: any) => reject(new Error(`图片加载失败: ${error.message}`))
                img.src = imageDataUrl
            } catch (error) {
                reject(error)
            }
        })
    }

    /** 导出 PDF */
    async function exportPDF(dom: HTMLElement, name: string, options?: PDFExportOptions) {
        try {
            const imageDataUrl = await generateImageData(dom, {
                type: options?.image?.type || 'png',
                quality: options?.image?.quality || 0.95,
                scale: options?.image?.scale || 1.5
            })

            const contentWidth = dom.scrollWidth || dom.offsetWidth
            const contentHeight = dom.scrollHeight || dom.offsetHeight
            
            await imageDataToPDF(
                imageDataUrl,
                options?.filename || name || uuidv4(),
                contentWidth * (options?.image?.scale || 1.5),
                contentHeight * (options?.image?.scale || 1.5),
                options
            )
        } catch (error: any) {
            console.error('导出 PDF 失败:', error.message)
            throw error
        }
    }

    /** 导出图片 - 带确认弹窗 (需要传入 Modal) */
    function exportImageWithConfirm(
        dom: HTMLElement, 
        name: string,
        confirmFn: (options: { title: string; content: string; onOk: () => Promise<void> }) => void
    ) {
        return new Promise(resolve => {
            confirmFn({
                title: t('tips'),
                content: `确定要导出图片吗?`,
                async onOk() {
                    try {
                        await exportImage(dom, name)
                        resolve('ok')
                    } catch (error: any) {
                        console.error('图片导出失败:', error.message)
                        resolve('error')
                    }
                }
            })
        })
    }

    /** 导出 PDF - 带确认弹窗 (需要传入 Modal) */
    function exportPDFWithConfirm(
        dom: HTMLElement, 
        name: string,
        confirmFn: (options: { title: string; content: string; onOk: () => Promise<void> }) => void,
        options?: PDFExportOptions
    ) {
        return new Promise(resolve => {
            confirmFn({
                title: t('tips'),
                content: `确定要导出PDF吗?`,
                async onOk() {
                    try {
                        await exportPDF(dom, name, options)
                        resolve('ok')
                    } catch (error: any) {
                        console.error('PDF导出失败:', error.message)
                        resolve('error')
                    }
                }
            })
        })
    }

    return {
        exportImage,
        exportImageWithConfirm,
        exportPDF,
        exportPDFWithConfirm,
        generateImageData
    }
}
