/**
 * 发送命令控制组件
 */
import { ElMessage } from 'element-plus'
import { cusDebounce, scaleObject, setReadonlyObject } from '../lib/util'
import useTranslate from '@/hook/useTranslate'
import { Group, Path } from 'fabric'
import {
    SendComdColorPaths,
    SendComdDefaultStyle,
    SendComdStyleType
} from '@/defaultCompData'
import { translateColor } from '../lib/colorFilter'

const { $t } = useTranslate()

export const sendComdControl = async (element: any, self: any, _instruct) => {
    scaleObject(element, self.zoom)
    // 经过颜色过滤器处理后的样式
    const newStyleObj: SendComdStyleType = translateColor(
        element.filter,
        element.style,
        SendComdDefaultStyle,
        SendComdColorPaths
    )
    // 蓝色圆形背景路径

    const circlePath =
        'M5.27257131,30.7274287 C9.81960937,35.2746723 16.4471965,37.050636 22.6587189,35.3863137 C28.8702414,33.7219915 33.7219915,28.8702414 35.3863137,22.6587189 C37.050636,16.4471965 35.2746723,9.81960937 30.7274287,5.27257131 C26.1803906,0.725327671 19.5528035,-1.050636 13.3412811,0.613686256 C7.12975861,2.27800851 2.27800851,7.12975861 0.613686256,13.3412811 C-1.050636,19.5528035 0.725327671,26.1803906 5.27257131,30.7274287 L5.27257131,30.7274287 Z'
    const arcPath1 =
        'M18,8 C12.4771525,8 8,12.4771525 8,18 C8,23.5228475 12.4771525,28 18,28 C18.2510385,28 18.4545455,27.7964931 18.4545455,27.5454545 C18.4545455,27.294416 18.2510385,27.0909091 18,27.0909091 C12.9792295,27.0909091 8.90909091,23.0207705 8.90909091,18 C8.90909091,12.9792295 12.9792295,8.90909091 18,8.90909091 C23.0207705,8.90909091 27.0909091,12.9792295 27.0909091,18 C27.0909091,18.2510385 27.294416,18.4545455 27.5454545,18.4545455 C27.7964931,18.4545455 28,18.2510385 28,18 C28,12.4771525 23.5228475,8 18,8 Z'

    const arcPath2 =
        'M18,10.7272727 C13.9833836,10.7272727 10.7272727,13.9833836 10.7272727,18 C10.7272727,22.0166164 13.9833836,25.2727273 18,25.2727273 C18.2510385,25.2727273 18.4545455,25.0692203 18.4545455,24.8181818 C18.4545455,24.5671433 18.2510385,24.3636364 18,24.3636364 C14.4854607,24.3636364 11.6363636,21.5145393 11.6363636,18 C11.6363636,14.4854607 14.4854607,11.6363636 18,11.6363636 C21.5145393,11.6363636 24.3636364,14.4854607 24.3636364,18 C24.3636364,18.2510385 24.5671433,18.4545455 24.8181818,18.4545455 C25.0692203,18.4545455 25.2727273,18.2510385 25.2727273,18 C25.2727273,13.9833836 22.0166164,10.7272727 18,10.7272727 Z'

    // 白色箭头路径
    const arrowPath =
        'M20.4995409,27.8951572 L20.5443973,28.0085912 C20.8953297,28.7687213 21.9987881,28.8150449 22.3954913,28.0377843 L24.319,24.251 L28.0330004,22.3979061 C28.8520573,21.9798975 28.762442,20.7886358 27.8951572,20.4995409 L18.7574538,17.4536398 C17.9516524,17.1850393 17.1850393,17.9516524 17.4536398,18.7574538 L20.4995409,27.8951572 Z M18.699,18.699 L27.128,21.508 L23.4293347,23.3547595 L21.509,27.132 L18.699,18.699 Z'

    // 蓝色圆形
    const circle = new Path(circlePath, {
        fill: newStyleObj.style.background.color,
        originX: 'center',
        originY: 'center'
    })

    const arc1 = new Path(arcPath1, {
        fill: newStyleObj.style.graphic.color,
        originX: 'center',
        originY: 'center'
    })
    const arc2 = new Path(arcPath2, {
        fill: newStyleObj.style.graphic.color,
        originX: 'center',
        originY: 'center'
    })

    // 白色箭头
    const arrow = new Path(arrowPath, {
        fill: newStyleObj.style.graphic.color,
        originX: 'center',
        originY: 'center'
    })

    // 将圆形和箭头组合成一个组
    const group = new Group([circle, arc1, arc2, arrow], {
        originX: 'center',
        originY: 'center',
        left: element.left, // 初始相对位置
        top: element.top,
        scaleX: element.scaleX,
        scaleY: element.scaleY,
        hoverCursor: 'pointer',
        moveCursor: 'default'
    })
    group.set({
        id: `${element.id}`
    })

    group.on('mousedown', event => {
        const { target } = event
        target!.set({
            opacity: 0.8
        })
        self.canvas.requestRenderAll()
        debouncedSendInstruct(self, target.value, element.id)
    })
    group.on('mouseup', event => {
        const { target } = event
        target!.set({
            opacity: 1
        })
        self.canvas.requestRenderAll()
    })

    setReadonlyObject(group)
    // 将 groupSend 添加到主组
    self.canvas.add(group)
}

// 创建防抖处理的 sendInstruct 方法
const debouncedSendInstruct = cusDebounce((self: any, value: any, id: string) => {
    self.sendInstruct(value, id).then(status => {
        if (status) {
            // 成功
            ElMessage({
                message: $t('executionSucceeded'),
                type: 'success'
            })
        } else {
            // 失败
            ElMessage({
                message: $t('executionFailed'),
                type: 'error'
            })
        }
    })
}, 500)
