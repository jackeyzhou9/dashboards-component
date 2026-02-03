import useTranslate from '@/hook/useTranslate'
// Stub StyleType
export type StyleType = any
import { fontSizeDefault, ValueColorDefault } from '@/defaultDefine'
import { cloneDeep } from 'lodash'
import { PropInte } from './commonConfig.vue'
const { $t } = useTranslate()
const TableBgColor = 'rgba(249, 248, 250, 1)'
export enum TypeName {
    // 文本
    Text = 'Text',
    // 按钮
    ButtonType = 'ButtonType',
    // 设备状态(显示进度条or显示文本)
    DeviceStatus = 'DeviceStatus',
    // 开关
    SwitchType = 'SwitchType',
    // 图片
    ImageType = 'ImageType',
    // 单选框
    RadioType = 'RadioType',
    // 进度条
    Progressbar = 'Progressbar'
}
type StyleTyle = {
    title: string
    displayMethod?: (obj: any) => boolean
    configList: StyleType[]
}
const commonFontSet = ({
    sizeKey,
    bolKey,
    colorKey
}: {
    sizeKey: string
    bolKey: string
    colorKey: string
}): StyleType[] => {
    return [
        {
            componentName: 'numberSize',
            key: sizeKey,
            config: {
                defaultValue: fontSizeDefault
            },
            dec: $t('textSize')
        },
        {
            componentName: 'bold',
            key: bolKey,
            config: {
                defaultValue: false
            },
            dec: $t('bold')
        },
        {
            componentName: 'commonColor',
            key: colorKey,
            config: {
                defaultValue: ValueColorDefault
            },
            dec: $t('textColor')
        }
    ]
}
const getTextSet = (): StyleTyle =>
    cloneDeep({
        title: 'text',
        configList: commonFontSet({
            sizeKey: 'textSize',
            bolKey: 'textBold',
            colorKey: 'textColor'
        })
    })
const getBgSet = (): StyleTyle =>
    cloneDeep({
        title: 'background',
        configList: [
            {
                componentName: 'commonColor',
                key: 'bgColor',
                config: {
                    defaultValue: TableBgColor
                },
                dec: $t('tableBackgroundColor')
            }
        ]
    })
const getValueSet = (): StyleTyle =>
    cloneDeep({
        title: 'value',
        configList: commonFontSet({
            sizeKey: 'valSize',
            bolKey: 'valBold',
            colorKey: 'valColor'
        })
    })
const getUnitSet = (): StyleTyle =>
    cloneDeep({
        title: 'unit',
        configList: commonFontSet({
            sizeKey: 'unitSize',
            bolKey: 'unitBold',
            colorKey: 'unitColor'
        })
    })
const useBase = () => {
    const SwitchTypeAttrList: PropInte = [
        {
            deciveSlot: true,
            controlInstructionType: 'boolean',
            statusInstructionType: 'boolean',
            value: ''
        },
        {
            label: $t('openText'),
            value: '',
            key: 'openText',
            type: 'input'
        },
        {
            label: $t('closedText'),
            value: '',
            key: 'closedText',
            type: 'input'
        }
    ]
    const SwitchTypeStyleList: StyleTyle[] = [
        getTextSet(),
        {
            title: 'onOff',
            configList: [
                {
                    componentName: 'commonColor',
                    key: 'enableBgColor',
                    config: {
                        defaultValue: '#4166FF'
                    },
                    dec: $t('enableBackgroundColor')
                },
                {
                    componentName: 'commonColor',
                    key: 'turnOffBgColor',
                    config: {
                        defaultValue: '#F6F8FF'
                    },
                    dec: $t('turnOffBackgroundColor')
                },
                {
                    componentName: 'commonColor',
                    key: 'graphicColor',
                    config: {
                        defaultValue: '#fff'
                    },
                    dec: $t('graphicColor')
                }
            ]
        },
        getBgSet()
    ]
    const ButtonTypeAttrList: PropInte = [
        {
            label: $t('controlType'),
            value: '',
            key: 'controlType',
            type: 'select',
            clearDevceSel: true,
            clearPanel: true,
            placeholder: $t('selectControlType'),
            options: [
                {
                    name: $t('panel'),
                    id: 'panel'
                },
                {
                    name: $t('device'),
                    id: 'device'
                }
            ]
        },
        {
            label: $t('buttonText'),
            value: '',
            key: 'buttonText',
            type: 'input'
        },
        {
            panelSlot: true,
            label: 'panelSlot',
            value: '',
            displayMethod: (list: any[]) => {
                return (
                    list.find((ele: { key: string }) => ele.key === 'controlType')?.value ===
                    'panel'
                )
            }
        },
        {
            deciveSlot: true,
            label: 'deciveSlot',
            value: '',
            controlInstructionType: 'boolean',
            statusInstructionType: 'boolean',
            displayMethod: (list: any[]) => {
                return (
                    list.find((ele: { key: string }) => ele.key === 'controlType')?.value ===
                    'device'
                )
            }
        },
        {
            label: $t('openText'),
            value: '',
            key: 'openText',
            type: 'input',
            displayMethod: (list: any[]) => {
                return (
                    list.find((ele: { key: string }) => ele.key === 'controlType')?.value ===
                    'device'
                )
            }
        },
        {
            label: $t('closedText'),
            value: '',
            key: 'closedText',
            type: 'input',
            displayMethod: (list: any[]) => {
                return (
                    list.find((ele: { key: string }) => ele.key === 'controlType')?.value ===
                    'device'
                )
            }
        }
    ]
    const ButtonTypeStyleList: StyleTyle[] = [
        getTextSet(),
        getBgSet(),
        {
            title: 'button',
            configList: [
                {
                    componentName: 'commonColor',
                    key: 'btnBgColor',
                    config: {
                        defaultValue: '#4166ff'
                    },
                    dec: $t('backgroundColor')
                },
                {
                    componentName: 'commonColor',
                    key: 'turnOnColor',
                    config: {
                        defaultValue: '#4166ff'
                    },
                    dec: $t('turnOnColor')
                },
                {
                    componentName: 'commonColor',
                    key: 'turnOffColor',
                    config: {
                        defaultValue: '#fff'
                    },
                    dec: $t('turnOffColor')
                }
            ]
        }
    ]
    const DeviceStatusAttrList: PropInte = [
        {
            label: $t('statusType'),
            value: 'text',
            key: 'statusType',
            type: 'select',
            clearDevceSel: true,
            placeholder: $t('selectStatusType'),
            options: [
                {
                    name: $t('text'),
                    id: 'text'
                },
                {
                    name: $t('percentage'),
                    id: 'percentage'
                }
            ]
        },

        {
            label: $t('name'),
            value: '',
            key: 'text',
            type: 'input'
        },
        {
            deciveSlot: true,
            statusInstructionType: (list: any[]) =>
                list.find((ele: { key: string }) => ele.key === 'statusType')?.value === 'text'
                    ? ['string', 'number']
                    : 'number',
            deviceSelecType: ['statusInstruction'],
            value: ''
        },
        {
            label: $t('minimumValue'),
            value: '0',
            key: 'minimumValue',
            type: 'input',
            displayMethod: (list: any[]) =>
                list.find((ele: { key: string }) => ele.key === 'statusType')?.value ===
                'percentage'
        },
        {
            label: $t('maximumValue'),
            value: '100',
            key: 'maximumValue',
            type: 'input',
            displayMethod: (list: any[]) => {
                return (
                    list.find((ele: { key: string }) => ele.key === 'statusType')?.value ===
                    'percentage'
                )
            }
        },
        {
            label: $t('unit'),
            value: '',
            key: 'unit',
            type: 'input'
        }
    ]
    const DeviceStatusStyleList: StyleTyle[] = [
        {
            title: 'percentage',
            displayMethod: obj => {
                return obj?.statusType === 'percentage'
            },
            configList: [
                {
                    componentName: 'commonColor',
                    key: 'trackColor',
                    config: {
                        defaultValue: '#4166ff'
                    },
                    dec: $t('trackColor')
                },
                {
                    componentName: 'commonColor',
                    key: 'progressBarColor',
                    config: {
                        defaultValue: '#E2E4F0'
                    },
                    dec: $t('progressBarColor')
                }
            ]
        },
        getTextSet(),
        getValueSet(),
        getUnitSet(),
        getBgSet()
    ]
    const ImageTypeAttrList: PropInte = [
        {
            label: $t('uploadImage'),
            value: '',
            key: 'url',
            type: 'img'
        },
        {
            label: $t('name'),
            value: '',
            key: 'text',
            type: 'input'
        },
        {
            label: $t('enableClick'),
            value: 'no',
            key: 'enableClick',
            type: 'radio',
            options: [
                {
                    name: $t('no'),
                    id: 'no'
                },
                {
                    name: $t('yes'),
                    id: 'yes'
                }
            ]
        },
        {
            panelSlot: true,
            value: '',
            displayMethod: (list: any[]) => {
                return (
                    list.find((ele: { key: string }) => ele.key === 'enableClick')?.value === 'yes'
                )
            }
        }
    ]
    const ImageTypeStyleList: StyleTyle[] = [getTextSet(), getBgSet()]
    const RadioTypeAttrList: PropInte = [
        {
            label: $t('name'),
            value: '',
            key: 'text',
            type: 'input'
        },
        {
            deciveSlot: true,
            controlInstructionType: 'string',
            statusInstructionType: 'string',
            value: ''
        }
    ]
    const RadioTypeStyleList: StyleTyle[] = [
        getTextSet(),
        getValueSet(),
        {
            title: 'selectedItems',
            configList: [
                {
                    componentName: 'commonColor',
                    key: 'selectColor',
                    config: {
                        defaultValue: '#4166ff'
                    },
                    dec: $t('selectColor')
                }
                // {
                //     componentName: 'commonColor',
                //     key: 'colorNotSelected',
                //     config: {
                //         defaultValue: '#E2E4F0'
                //     },
                //     dec: $t('colorNotSelected')
                // }
            ]
        },
        getBgSet()
    ]
    const TextAttrList: PropInte = [
        {
            label: '',
            value: '',
            key: 'text',
            type: 'input'
        }
    ]
    const TextStyleList: StyleTyle[] = [getTextSet(), getBgSet()]
    return {
        SwitchTypeAttrList,
        SwitchTypeStyleList,
        ButtonTypeAttrList,
        ButtonTypeStyleList,
        DeviceStatusAttrList,
        DeviceStatusStyleList,
        ImageTypeAttrList,
        ImageTypeStyleList,
        RadioTypeAttrList,
        RadioTypeStyleList,
        TextAttrList,
        TextStyleList
    }
}

export default useBase
