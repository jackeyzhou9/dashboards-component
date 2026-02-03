import {
    CheckBox,
    createGroup,
    createImage,
    createText,
    IText,
    Radio
} from '@visactor/vtable/es/vrender'
import { nextTick } from 'vue'
import { controlDevice } from '@/lib/api'
import { useDashboardStore as useDashboardsStore } from '@/composables/useDashboardStore'
import { debounce, isEqual } from 'lodash-es'
function isNumber(value) {
    return /^\d+(\.\d+)?$/.test(value)
}
const getAlignItems = num => (num < 40 ? 'center' : 'flex-end')
const usetableContent = (tableInstance, { Subscribe, Unsubscribe, requestHeader, edit }) => {
    const returnBold = isBold => {
        return {
            fontWeight: isBold ? 700 : 0
        }
    }
    const dashboardsStore = useDashboardsStore()
    const timeIdObj = {}
    const myControlDevice = (...args) => {
        try {
            controlDevice.apply(controlDevice, args)
        } catch (err) {
            console.log(err)
        }
    }
    const subscribeCommon = async ({ key, config, callback, col }) => {
        if (config.deviceId && (config.statusInstructionId || config.controlInstructionId)) {
            clearTimeout(timeIdObj[key])
            Unsubscribe(key)
            timeIdObj[key] = setTimeout(() => {
                Subscribe(
                    config.deviceId,
                    key,
                    debounce(async msg => {
                        console.log(msg, 'msg')
                        // 国际化
                        if (
                            config?.internationalization?.enumI18n &&
                            msg?.status[config.statusInstructionId] &&
                            typeof msg?.status[config.statusInstructionId] === 'string'
                        ) {
                            const languageStr = localStorage.getItem('fusquare:locale') || 'en'
                            msg.status[config.statusInstructionId] =
                                config?.internationalization?.enumI18n[
                                    msg?.status[config.statusInstructionId]
                                ]?.[languageStr] ?? msg.status[config.statusInstructionId]
                        }
                        // 将0变成字符串
                        if (
                            Object.prototype.toString.call(
                                msg.status[config.statusInstructionId]
                            ) === '[object Number]'
                        ) {
                            msg.status[config.statusInstructionId] =
                                `${msg.status[config.statusInstructionId]}`
                        }
                        await callback(msg)
                        // 为了实现刷新效果  (刚开始减一点宽度是为了刚绑定的时候没办法时候更新)
                        !edit && tableInstance.value?.selectCell(col)
                    }, 500)
                )
            }, 200)
        }
    }
    // 获取设备当前状态
    const getStatusInstruction = (msg, config) => msg?.status?.[config?.statusInstructionId]
    let changePanelList = []
    let isEqualChangePanel = false
    // 控制面板开关
    const controlPanel = config => {
        isEqualChangePanel = true
        if (!isEqual([...config.hidePanelList, ...config.showPanelList], changePanelList)) {
            isEqualChangePanel = false
            // 为了将点击全局的事件调整到前面加了settimeout
            setTimeout(() => {
                changePanelList = [...config.hidePanelList, ...config.showPanelList]
                dashboardsStore.setPanelStatus(config.hidePanelList, [], 'hide')
                dashboardsStore.setPanelStatus(config.showPanelList, [], 'show')
            }, 0)
        }
    }
    // 暂未使用
    const generateCheckBox = ({ height, width }) => {
        const container = createGroup({
            height,
            width,
            display: 'flex',
            alignItems: 'center'
        })
        const checkboxGroup = createGroup({
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'nowrap',
            boundsPadding: [5, 0, 5, 10],
            justifyContent: 'center',
            alignItems: 'center'
        })
        container.appendChild(checkboxGroup)
        const checkboxText = createText({
            text: 'operate: ',
            fontSize: 12,
            fill: 'black',
            boundsPadding: [0, 10, 0, 0]
        })
        checkboxGroup.appendChild(checkboxText)
        const checkbox1 = new CheckBox({
            text: {
                text: 'like',
                fontSize: 12
            },
            checked: true,
            spaceBetweenTextAndIcon: 2,
            boundsPadding: [0, 10, 0, 0]
        })
        checkbox1.render()
        checkboxGroup.appendChild(checkbox1)

        const checkbox2 = new CheckBox({
            text: {
                text: 'collect',
                fontSize: 12
            },
            spaceBetweenTextAndIcon: 2
            // boundsPadding: [10, 0, 0, 10]
        })
        checkbox2.render()
        checkboxGroup.appendChild(checkbox2)
        return container
    }
    const generateRadio = ({ height, width, table, col }, config, { key }) => {
        let widthSum = 0
        // 大概计算宽度
        config?.enumList &&
            config.enumList?.forEach(element => {
                const radioText = createText({
                    text: element,
                    fontSize: config.valSize
                })
                widthSum += radioText.clipedWidth
            })
        let radioText
        if (config.text) {
            radioText = createText({
                text: config.text ?? '',
                fill: config.textColor,
                fontSize: config.textSize,
                boundsPadding: [0, 10, 0, 16],
                ...returnBold(config.textBold)
            })
            widthSum += radioText.clipedWidth
        }
        const container = createGroup({
            height,
            width: widthSum > width ? widthSum : width,
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'nowrap',
            alignItems: 'center',
            fill: config.bgColor,
            boundsPadding: [5, 0, 5, 10]
        })
        radioText && container.appendChild(radioText)
        const radioList = []

        config?.enumList &&
            config.enumList?.forEach(element => {
                const radioBox = new Radio({
                    text: {
                        text: element,
                        fill: config.valColor,
                        fontSize: config.valSize,
                        ...returnBold(config.valBold)
                    },
                    checked: false,
                    spaceBetweenTextAndIcon: 10,
                    boundsPadding: [0, 10, 0, 0],
                    circle: {
                        checkedFill: config.selectColor,
                        checkedStroke: config.selectColor,
                        fill: config.valColor
                    }
                })

                radioBox.render()
                container.appendChild(radioBox)
                radioBox.addEventListener('radio_checked', () => {
                    if (!config.controlInstructionId) {
                        console.log('暂无控制指令配置')
                        return
                    }
                    radioList.forEach(ele => {
                        ele.radioBox.setAttribute('checked', false)
                        ele.radioBox._text.attribute.fill = config.valColor
                    })
                    radioBox.setAttribute('checked', true)
                    radioBox._text.attribute.fill = config.selectColor
                    myControlDevice(
                        { value: element, cmd: config.controlInstructionId },
                        config.deviceId,
                        requestHeader
                    )
                    table.scenegraph.updateNextFrame()
                })
                radioList.push({
                    key: element,
                    radioBox
                })
            })

        subscribeCommon({
            key,
            config,
            col,
            callback: async msg => {
                await nextTick()
                const radioBoxObj = radioList?.find(
                    ele => ele.key === getStatusInstruction(msg, config)
                )?.radioBox
                if (radioBoxObj) {
                    radioList.forEach(ele => {
                        ele.radioBox.setAttribute('checked', false)
                        ele.radioBox._text.attribute.fill = config.valColor
                    })
                    radioBoxObj.setAttribute('checked', true)
                    radioBoxObj._text.attribute.fill = config.selectColor
                }
            }
        })
        return container
    }
    const generateImg = ({ height, width }, config) => {
        const container = createGroup({
            height,
            width,
            display: 'flex',
            alignItems: 'center',
            fill: config.bgColor
        })

        const grupBox = createGroup({
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'nowrap',
            boundsPadding: [5, 0, 5, 0],
            justifyContent: 'center',
            alignItems: getAlignItems(config.textSize)
        })
        container.appendChild(grupBox)
        const textBox = createText({
            text: config.text,
            fill: config.textColor,
            fontSize: config.textSize,
            boundsPadding: [0, 10, 0, 16],
            ...returnBold(config.textBold)
        })
        config.text && grupBox.appendChild(textBox)
        if (!config.url || !config.imgSize?.width || !config.imgSize?.height) {
            return container
        }
        const proportion = config.imgSize.width / config.imgSize.height
        const icon0 = createImage({
            width: +(proportion * (height - 5)).toFixed(2),
            height: height - 5,
            image: config.url,
            boundsPadding: [0, 16, 0, config.text ? 0 : 16]
        })
        grupBox.appendChild(icon0)
        config?.enableClick === 'yes' &&
            grupBox.addEventListener('click', _ => {
                controlPanel(config)
            })
        return container
    }
    const generateButton = ({ height, width, col }, config, { key }) => {
        const container = createGroup({
            height,
            width,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            fill: config.bgColor
        })
        const GetButtonText = text => {
            const textContent = createText({
                text,
                fontSize: config.textSize,
                fill: config.textColor,
                ...returnBold(config.textBold)
            })
            const textWidth = Math.ceil(textContent.clipedWidth ?? 0)
            return {
                textContent,
                textWidth: textWidth + 15 > width ? width : textWidth + 15
            }
        }
        const { textWidth, textContent } = GetButtonText(config.buttonText || '')
        const buttonContent = createGroup({
            height: config.textSize + 10,
            width: textWidth,
            display: 'flex',
            justifyContent: 'center',
            alignItems: getAlignItems(config.textSize),
            boundsPadding: [4, 16],
            cornerRadius: 8,
            fill: config.btnBgColor
        })
        config.buttonText && buttonContent.appendChild(textContent)
        // turnOffColor 关闭颜色  turnOnColor 打开颜色
        let flag = undefined
        buttonContent.addEventListener('click', async _ => {
            switch (config.controlType) {
                case 'device': {
                    if (!config?.statusInstructionId) {
                        break
                    }
                    if (!config.controlInstructionId) {
                        console.log('暂无控制指令配置')
                        return
                    }
                    myControlDevice(
                        { value: !flag, cmd: config.controlInstructionId },
                        config.deviceId,
                        requestHeader
                    )
                    flag = !flag
                    changeBtnStatus()
                    break
                }
                case 'panel': {
                    controlPanel(config)
                    break
                }
            }
        })
        const changeBtnStatus = () => {
            const { textWidth, textContent } = GetButtonText(
                ((flag ? config.openText : config.closedText) || config.buttonText) ?? ''
            )
            // 清空元素，以便文本正常显示
            buttonContent.removeAllChild()
            buttonContent.setAttribute('fill', flag ? config.turnOnColor : config.turnOffColor)
            buttonContent.setAttribute('width', textWidth)
            buttonContent.appendChild(textContent)
        }
        container.appendChild(buttonContent)
        switch (config.controlType) {
            case 'device':
                subscribeCommon({
                    key,
                    config,
                    col,
                    callback: msg => {
                        if (getStatusInstruction(msg, config) !== flag) {
                            flag = getStatusInstruction(msg, config)
                            changeBtnStatus()
                        }
                    }
                })
                break
        }

        return container
    }
    const generateProgressbar = ({ height, width, col }, config, { key }) => {
        const container = createGroup({
            height,
            width,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            boundsPadding: [0, 16],
            fill: config.bgColor
        })
        const progressbarDec = createText({
            text: config.text,
            fontSize: config.textSize,
            fill: config.textColor,
            boundsPadding: [0, 0, 0, 16]
        })
        const progressbarText = createText({
            text: '--',
            fontSize: config.valSize,
            fill: config.valColor,
            boundsPadding: [0, 0, 0, 16],
            ...returnBold(config.valBold)
        })
        const progressbarTextUnit = createText({
            text: config.unit || ' ',
            fontSize: config.unitSize,
            fill: config.unitColor,
            boundsPadding: [0, 16, 0, 0],
            ...returnBold(config.unitBold)
        })
        const progressbarTextUnitWidth = () => Math.ceil(progressbarTextUnit.clipedWidth ?? 0) + 16
        const progressbarTextWidth = () => Math.ceil(progressbarText.clipedWidth ?? 0)
        const progressbarDecWidth = () =>
            config.text ? Math.ceil(progressbarDec.clipedWidth ?? 0) + 16 : 0
        const barWidth = () => {
            const w =
                container.attribute.width -
                progressbarTextWidth() -
                progressbarDecWidth() -
                progressbarTextUnitWidth() -
                35
            return w > 0 ? w : 0
        }
        const progressbarContent = createGroup({
            height: 6,
            width: barWidth(),
            display: 'flex',
            alignItems: 'center',
            boundsPadding: [0, 0, 0, config.text ? 5 : 16],
            cornerRadius: 2,
            fill: config.progressBarColor
        })
        config.text && container.appendChild(progressbarDec)
        container.appendChild(progressbarContent)
        container.appendChild(progressbarText)
        container.appendChild(progressbarTextUnit)
        subscribeCommon({
            key,
            config,
            col,
            callback: msg => {
                const deviceVal = getStatusInstruction(msg, config) ?? 0
                progressbarText.setAttribute('text', `${deviceVal ?? ''}`, true)
                // 进度条
                progressbarContent.setAttribute('width', barWidth(), true)
                // 当前进度
                if (
                    isNumber(+config.maximumValue) &&
                    isNumber(+config.maximumValue) &&
                    config.maximumValue - config.minimumValue > 0 &&
                    barWidth() > 0
                ) {
                    const proportion =
                        (deviceVal - config.minimumValue) /
                        (config.maximumValue - config.minimumValue)
                    progressbarContent.removeAllChild()
                    const barWidthNum = Math.floor(barWidth() * (proportion > 0 ? proportion : 0))
                    const progressbar = createGroup({
                        height: 4,
                        width: barWidthNum > barWidth() ? barWidth() : barWidthNum,
                        cornerRadius: 2,
                        fill: config.trackColor
                    })
                    progressbarContent.appendChild(progressbar)
                }
            }
        })
        return container
    }
    const generateSwitch = ({ height, width, col }, config, { key }) => {
        const container = createGroup({
            height,
            width,
            display: 'flex',
            alignItems: 'center',
            fill: config.bgColor
        })
        const switchText = createText({
            text: '',
            fontSize: config.textSize,
            fill: config.textColor,
            boundsPadding: [0, 16, 0, 0],
            ...returnBold(config.textBold)
        })
        const switchContent = createGroup({
            height: 18,
            width: 32,
            display: 'flex',
            alignItems: 'center',
            cornerRadius: 15,
            boundsPadding: [0, 5, 0, 16],
            fill: '#4166FF'
        })
        const circleSwitch = createGroup({
            height: 14,
            width: 14,
            cornerRadius: 15,
            fill: config.graphicColor
        })
        let isSwitch = false
        const changeSwitch = () => {
            circleSwitch.setAttribute('boundsPadding', isSwitch ? [0, 0, 0, 16] : [0, 0, 0, 2])
            switchContent.setAttribute(
                'fill',
                isSwitch ? config.enableBgColor : config.turnOffBgColor
            )
            switchText.setAttribute('text', isSwitch ? config.openText : config.closedText)
        }
        changeSwitch()
        config?.statusInstructionId &&
            switchContent.addEventListener('click', _ => {
                if (!config.controlInstructionId) {
                    console.log('暂无控制指令配置')
                    return
                }
                myControlDevice(
                    { value: !isSwitch, cmd: config.controlInstructionId },
                    config.deviceId,
                    requestHeader
                )
                isSwitch = !isSwitch
                changeSwitch()
            })
        switchContent.appendChild(circleSwitch)
        container.appendChild(switchContent)
        container.appendChild(switchText)
        subscribeCommon({
            key,
            config,
            col,
            callback: msg => {
                if (getStatusInstruction(msg, config) !== isSwitch) {
                    isSwitch = getStatusInstruction(msg, config)
                    changeSwitch()
                }
            }
        })
        return container
    }
    const generateText = ({ height, width, col }, config, { key }) => {
        const container = createGroup({
            height,
            width,
            display: 'flex',
            justifyContent: 'center',
            // // 超过40之后就没办法对齐，只能通过flex-end才能对齐
            alignItems: getAlignItems(config.textSize),
            fill: config.bgColor
        })
        const setTextContent = (msg?) => {
            const isDevice =
                config.deviceId && (config.statusInstructionId || config.controlInstructionId)
            const textBox = createText({
                text: config.text ?? ' ',
                fontSize: config.textSize,
                fill: config.textColor,
                boundsPadding: [0, config.unit || isDevice ? 0 : 16, 0, 16],
                ...returnBold(config.textBold)
            })
            config.text && container.appendChild(textBox)
            let valBox: IText
            if (isDevice) {
                valBox = createText({
                    text: msg ?? '--',
                    fontSize: config.valSize,
                    fill: config.valColor,
                    boundsPadding: [0, config.unit ? 2 : 16, 0, config.text ? 2 : 16],
                    ...returnBold(config.valBold)
                })
                container.appendChild(valBox)
            }
            const unitBox = createText({
                text: config.unit || ' ',
                fontSize: config.unitSize,
                fill: config.unitColor,
                boundsPadding: [0, 16, 0, 2],
                ...returnBold(config.unitBold)
            })
            config.unit && container.appendChild(unitBox)
            // 解决样式问题，当内容超出大小时会出现问题
            let contentWidth = 0
            container.children.forEach(element => {
                contentWidth += element?.clipedWidth || 0
            })
            if (contentWidth > width && config.textSize >= 40) {
                container.setAttribute('alignItems', 'center')
            }
        }
        setTextContent()
        subscribeCommon({
            key,
            config,
            col,
            callback: msg => {
                container.removeAllChild()
                setTextContent(
                    getStatusInstruction(msg, config) ? `${getStatusInstruction(msg, config)}` : ''
                )
            }
        })

        return container
    }
    return {
        generateCheckBox,
        generateRadio,
        generateImg,
        generateProgressbar,
        generateButton,
        generateSwitch,
        generateText,
        restorePanel: () => {
            if (isEqualChangePanel) {
                isEqualChangePanel = false
                return
            }
            const showlist = []
            const hideList = []
            changePanelList.forEach(element => {
                const obj = dashboardsStore.panelConfigList.find(ele => ele.id === element)
                if (obj?.grid?.hide) {
                    hideList.push(element)
                } else {
                    showlist.push(element)
                }
            })
            changePanelList = []
            hideList.length && dashboardsStore.setPanelStatus(hideList, [], 'hide')
            showlist.length && dashboardsStore.setPanelStatus(showlist, [], 'show')
        }
    }
}
export default usetableContent
