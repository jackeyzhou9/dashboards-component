import { NodeView } from '@antv/x6'

export class SimpleNodeView extends NodeView {
    // 定义节点的标记，包括一个矩形和一个文本
    protected renderMarkup() {
        return this.renderJSONMarkup([
            {
                tagName: 'rect',
                selector: 'body'
            },
            {
                tagName: 'text',
                selector: 'label'
            }
        ])
    }

    // 更新节点的外观和文本
    update() {
        const data = this.cell.getData()
        const label = data.name || ''

        const maxWidth = this.cell.size().width - 20
        const nodeName = this.truncateText(label, maxWidth)
        super.update({
            body: {
                refWidth: '100%', // 设置宽度为节点尺寸的100%
                refHeight: '100%', // 设置高度为节点尺寸的100%
                fill: '#FFFFFF', // 设置填充颜色为淡蓝色
                stroke: '#4166FF', // 设置边框颜色为蓝色'
                rx: 10, // 设置水平圆角半径
                ry: 10, // 设置垂直圆角半径,
                style: {
                    overflow: 'hidden' // 设置溢出隐藏
                }
            },
            label: {
                width: 10,
                refWidth: '20%',
                refX: '50%', // 将文本水平居中
                refY: '35%', // 将文本垂直居中
                textAnchor: 'middle', // 设置文本锚点为中间
                dominantBaseline: 'middle', // 设置基线为中间
                text: nodeName, // 设置文本内容
                fill: '#000000', // 设置文本颜色为黑色
                fontSize: 14, // 设置字体大小
                fontFamily: 'Arial, sans-serif' // 设置字体
            }
        })
    }

    private truncateText(text: string, maxWidth: number): string {
        const svgNS = 'http://www.w3.org/2000/svg'
        const svg = document.createElementNS(svgNS, 'svg')
        const textElement = document.createElementNS(svgNS, 'text')

        textElement.setAttribute('font-size', '14')
        textElement.setAttribute('font-family', 'Arial, sans-serif')
        svg.appendChild(textElement)
        document.body.appendChild(svg)

        // 获取实际宽度
        const getActualWidth = () => {
            const bbox = textElement.getBBox()
            return bbox.width
        }

        // 初始化宽度
        textElement.textContent = text
        let actualWidth = getActualWidth()

        if (actualWidth <= maxWidth) {
            document.body.removeChild(svg)
            return text
        }

        let truncatedText = text
        // 动态裁剪文本
        while (truncatedText.length > 0) {
            truncatedText = truncatedText.slice(0, -1)
            textElement.textContent = `${truncatedText}...`

            // 确保 DOM 更新完成后再计算宽度
            actualWidth = getActualWidth()

            if (actualWidth <= maxWidth) {
                document.body.removeChild(svg)
                return `${truncatedText}...`
            }
        }

        document.body.removeChild(svg)
        return truncatedText
    }
}
