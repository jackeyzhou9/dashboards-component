// 设置boolean 类型的 开关控件
import { Group, Path } from 'fabric'
import {
    SwitchBooleanDefaultStyle,
    SwitchBoolean3DefaultStyle,
    SwitchBooleanColorPaths,
    SwitchBooleanStyleType
} from '@/defaultCompData'
import { clearObjectById, cusDebounce, scaleObject, setReadonlyObject } from '../lib/util'
import { translateColor } from '../lib/colorFilter'
// 组件默认样式
const defaultStyle: { [key: string]: any } = {
    SwitchBoolean1: SwitchBooleanDefaultStyle,
    SwitchBoolean2: SwitchBooleanDefaultStyle,
    SwitchBoolean3: SwitchBoolean3DefaultStyle
}

const switchSvgPath = {
    SwitchBoolean1: [
        {
            color: 'background',
            path: 'M5.27257131,30.7274287 C9.81960937,35.2746723 16.4471965,37.050636 22.6587189,35.3863137 C28.8702414,33.7219915 33.7219915,28.8702414 35.3863137,22.6587189 C37.050636,16.4471965 35.2746723,9.81960937 30.7274287,5.27257131 C26.1803906,0.725327671 19.5528035,-1.050636 13.3412811,0.613686256 C7.12975861,2.27800851 2.27800851,7.12975861 0.613686256,13.3412811 C-1.050636,19.5528035 0.725327671,26.1803906 5.27257131,30.7274287 L5.27257131,30.7274287 Z'
        },
        {
            color: 'graphic',
            path: 'M17.0358803,10.3545588 C17.0358803,9.83863426 17.4547734,9.4197754 17.9705608,9.4197754 C18.4863482,9.4197754 18.9067832,9.83866855 18.9067832,10.3545588 L18.9067832,16.2386608 C18.9067832,16.7545853 18.4863483,17.1734441 17.9705608,17.1734441 C17.4547734,17.1734441 17.0358803,16.754551 17.0358803,16.2386608 L17.0358803,10.3545588 L17.0358803,10.3545588 Z'
        },
        {
            color: 'graphic',
            path: 'M23.8878974,24.0648632 C20.6231281,27.3296325 15.3102502,27.3296325 12.044453,24.0638353 C8.77968365,20.799066 8.77968365,15.4861881 12.044453,12.221453 C12.4017764,11.8641296 12.9816005,11.8641296 13.3389239,12.221453 C13.6962474,12.5787764 13.6962474,13.1586005 13.3389239,13.5159239 C10.7879107,16.0670743 10.7879107,20.2182141 13.3389239,22.7693644 C15.8899372,25.3203776 20.0422762,25.3214055 22.5932895,22.7703922 C25.1444398,20.2192419 25.1444398,16.0658751 22.5932895,13.5148618 C22.235966,13.1575383 22.235966,12.5777143 22.5932895,12.2203909 C22.95075,11.8630674 23.530437,11.8630674 23.8878974,12.2203909 C27.1535576,15.4861881 27.1535576,20.799066 23.8878974,24.0648632 Z'
        }
    ],
    SwitchBoolean2: [
        {
            color: 'background',
            path: 'M9.75,0.020475 C4.3875,0.020475 0,4.371575 0,9.689225 C0,15.006875 4.3875,19.357975 9.75,19.357975 L22.1,19.357975 C27.4625,19.357975 31.85,15.006875 31.85,9.689225 C31.85,4.371575 27.4625,0.020475 22.1,0.020475 L9.75,0.020475 Z'
        },
        {
            color: 'graphic',
            path: 'M22.2625,17.983225 C17.74175,17.983225 14.0764,14.269775 14.0764,9.6889 C14.0764,5.108025 17.74175,1.3949 22.2625,1.3949 C26.78325,1.3949 30.4486,5.10835 30.4486,9.689225 C30.4486,14.2701 26.78325,17.983225 22.2625,17.983225 Z'
        }
    ],
    SwitchBoolean3: [
        {
            color: 'graphic',
            path: 'M10.714507,1.80607835 C10.714507,1.11817902 11.2730312,0.559700536 11.9607478,0.559700536 C12.6484643,0.559700536 13.2090443,1.11822473 13.2090443,1.80607835 L13.2090443,9.65154768 C13.2090443,10.339447 12.6484644,10.8979255 11.9607478,10.8979255 C11.2730312,10.8979255 10.714507,10.3394013 10.714507,9.65154768 L10.714507,1.80607835 L10.714507,1.80607835 Z'
        },
        {
            color: 'graphic',
            path: 'M19.8505299,20.0864842 C15.4975041,24.43951 8.41366696,24.43951 4.05927067,20.0851138 C-0.293755134,15.7320879 -0.293755134,8.6482508 4.05927067,4.29527067 C4.53570192,3.81883942 5.30880063,3.81883942 5.78523192,4.29527067 C6.26166321,4.77170192 6.26166317,5.54480063 5.78523192,6.02123192 C2.38388089,9.42276567 2.38388089,14.9576188 5.78523192,18.3591525 C9.18658295,21.7605035 14.723035,21.761874 18.124386,18.360523 C21.5259197,14.9589892 21.5259197,9.42116674 18.124386,6.01981571 C17.6479547,5.54338446 17.6479547,4.77028576 18.124386,4.29385451 C18.601,3.81742326 19.3739159,3.81742326 19.8505299,4.29385451 C24.2047435,8.6482508 24.2047435,15.7320879 19.8505299,20.0864842 Z'
        }
    ]
}

const colorKeyMap = {
    background: 'closeBackground',
    graphic: 'closeGraphic'
}
export const switchBooleanControl = async (element: any, self: any, instruct) => {
    scaleObject(element, self.zoom)
    // 是否是群控
    const groupControl = instruct.groupControl
    const valueMap = self.valueMap
    // 初始值
    let initValue = false

    if (groupControl) {
        // 若是群控则拿到 上一次控制的值,若拿不到则取最小值
        initValue = valueMap[element.id] || false
    } else {
        // 若不是群控则取最小值
        initValue = false
    }

    // 经过颜色过滤器处理后的样式
    const newStyleObj: SwitchBooleanStyleType = translateColor(
        element.filter,
        element.style,
        defaultStyle[element.name],
        SwitchBooleanColorPaths
    )

    const paths = switchSvgPath[element.name]

    // const offObj = element.name === 'SwitchBoolean3' ? offStyleObj3 : offstyleObj

    const pathObjArr: any[] = []
    paths.forEach((obj, index) => {
        // 场景保持on的样式
        const pathObj = new Path(obj.path, {
            fill: newStyleObj.style[obj.color].color,
            originX: 'center',
            originY: 'center',
            id: `${element.id}${obj.color}_path_${index}`,
            colorType: `${obj.color}`
        })
        if (!initValue) {
            pathObj.fill = newStyleObj.style[colorKeyMap[obj.color]]?.color
        }
        if (instruct.selectiveType === 'scene') {
            pathObj.fill = newStyleObj.style[obj.color].color
        }
        pathObjArr.push(pathObj)
    })

    // 绘制之前先清除之前的组
    clearObjectById(self.canvas, `${element.id}_group`)

    // 将圆形和箭头组合成一个组
    const group = new Group([...pathObjArr], {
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
        id: `${element.id}_group`,
        value: initValue
    })
    group.on('mousedown', _event => {
        group.set({
            value: !group['value']
        })
        group.getObjects().forEach(obj => {
            if (group['value']) {
                obj.set({
                    fill: newStyleObj.style[obj['colorType']].color,
                    left: -obj.left
                })
            } else {
                obj.set({
                    fill: newStyleObj.style[colorKeyMap[obj['colorType']]].color,
                    left: -obj.left
                })
            }
        })

        debouncedSendInstruct(self, group['value'], element.id)
    })

    // 将 groupSend 添加到主组
    setReadonlyObject(group)
    self.canvas.add(group)
}

// 创建防抖处理的 sendInstruct 方法
const debouncedSendInstruct = cusDebounce((self: any, value: any, id: string) => {
    self.sendInstruct(value, id)
}, 500)

export const updateBooleanSwitch = (self, ele, value) => {
    scaleObject(ele, self.zoom)
    // 经过颜色过滤器处理后的样式
    const newStyleObj: SwitchBooleanStyleType = translateColor(
        ele.filter,
        ele.style,
        defaultStyle[ele.name],
        SwitchBooleanColorPaths
    )
    const group = self.canvas.getObjects().find(obj => obj.id === `${ele.id}_group`)
    if (group) {
        group.getObjects().forEach(obj => {
            if (value) {
                obj.set({
                    fill: newStyleObj.style[obj['colorType']].color
                })
            } else {
                obj.set({
                    fill: newStyleObj.style[colorKeyMap[obj['colorType']]].color
                })
            }

            if ((value && obj.left > 0) || (!value && obj.left < 0)) {
                obj.set({
                    left: obj.left
                })
            } else {
                obj.set({
                    left: -obj.left
                })
            }
        })
        if (group.value !== value) {
            group.set({
                value
            })
        }
    }
}
