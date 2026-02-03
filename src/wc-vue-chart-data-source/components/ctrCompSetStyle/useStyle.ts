import { StyleType } from './styleComp/index.vue'
export type ListType = {
    title: string
    key: string
    childList: { title: string; configList: StyleType[]; key: string; width?: string }[]
}[]

const useStyle = ($t: (arg0: string) => any) => {
    const showList = [
        {
            label: $t('show'),
            value: true
        },
        {
            label: $t('hidden'),
            value: false
        }
    ]
    const directionList = [
        {
            label: $t('upAndDown'),
            value: 'upToDown'
        },
        {
            label: `${$t('leftOne')}${$t('rightOne')}`,
            value: 'leftToRight'
        },
        {
            label: `${$t('leftOne')}${$t('upper')}${$t('rightOne')}${$t('below')}`,
            value: 'leftUpToRightDown'
        },
        {
            label: `${$t('rightOne')}${$t('upper')}${$t('leftOne')}${$t('below')}`,
            value: 'rightUpToLeftDown'
        }
    ]
    const colorObjFunc = (key: string, dec: any): StyleType => ({
        componentName: 'commonColor',
        config: {},
        key,
        dec
    })
    const numObjFunc = (key: string, dec: any): StyleType => ({
        componentName: 'numberSize',
        config: {},
        key,
        dec
    })
    const selObjFunc = (key: string, options: { label: string; value: any }[]): StyleType => ({
        componentName: 'sel',
        config: {
            options
        },
        key
    })
    const segmentedObjFunc = (
        key: string,
        options: { label: string; value: any }[]
    ): StyleType => ({
        componentName: 'segmented',
        config: {
            options
        },
        key
    })
    const SegmenterList: ListType = [
        {
            title: 'styles',
            key: 'style',
            childList: [
                {
                    title: 'backgroundColor',
                    key: 'background',
                    configList: [colorObjFunc('color', $t('color'))]
                },
                {
                    title: 'valueBackground',
                    key: 'value',
                    configList: [colorObjFunc('color', $t('color'))]
                }
            ]
        },
        {
            title: 'content',
            key: 'content',
            childList: [
                {
                    title: 'value',
                    key: 'value',
                    configList: [
                        colorObjFunc('selectTextColor', `${$t('selectTextColor')}`),
                        colorObjFunc('defaultTextColor', `${$t('defaultTextColor')}`)
                    ]
                }
            ]
        }
    ]
    const SliderList: ListType = [
        {
            title: 'styles',
            key: 'style',
            childList: [
                {
                    title: 'track',
                    key: 'track',
                    configList: [
                        colorObjFunc('trackColor', `${$t('trackColor')}`),
                        colorObjFunc('progressBarColor', `${$t('progressBarColor')}`)
                    ]
                }
            ]
        }
    ]
    const NumControlList: ListType = [
        {
            title: 'styles',
            key: 'style',
            childList: [
                {
                    title: 'border',
                    key: 'border',
                    configList: [
                        colorObjFunc('color', $t('color')),
                        selObjFunc('borderStyle', [
                            {
                                label: $t('dashed'),
                                value: 'dashed'
                            },
                            {
                                label: $t('solid'),
                                value: 'solid'
                            }
                        ])
                    ]
                }
            ]
        },
        {
            title: 'content',
            key: 'content',
            childList: [
                {
                    title: 'value',
                    key: 'value',
                    configList: [colorObjFunc('color', `${$t('textColor')}`)]
                }
            ]
        },
        {
            title: 'button',
            key: 'button',
            childList: [
                {
                    title: 'background',
                    key: 'background',
                    configList: [colorObjFunc('color', `${$t('color')}`)]
                },
                {
                    title: 'content',
                    key: 'content',
                    configList: [colorObjFunc('color', `${$t('color')}`)]
                }
            ]
        },
        {
            title: 'executeKey',
            key: 'sendBtn',
            childList: [
                {
                    title: 'background',
                    key: 'background',
                    configList: [colorObjFunc('color', `${$t('color')}`)]
                },
                {
                    title: 'content',
                    key: 'content',
                    configList: [colorObjFunc('color', `${$t('color')}`)]
                }
            ]
        }
    ]
    const NumSliderList: ListType = [
        {
            title: 'styles',
            key: 'style',
            childList: [
                {
                    title: 'track',
                    key: 'track',
                    configList: [
                        colorObjFunc('trackColor', `${$t('trackColor')}`),
                        colorObjFunc('progressBarColor', `${$t('progressBarColor')}`)
                    ]
                }
            ]
        },
        {
            title: 'content',
            key: 'content',
            childList: [
                {
                    title: 'value',
                    key: 'value',
                    configList: [
                        colorObjFunc('textColor', `${$t('textColor')}`),
                        colorObjFunc('unitColor', `${$t('unitColor')}`)
                    ]
                }
            ]
        }
    ]
    const SwitchStringList: ListType = [
        {
            title: 'styles',
            key: 'style',
            childList: [
                {
                    title: 'border',
                    key: 'border',
                    configList: [colorObjFunc('color', `${$t('color')}`)]
                }
            ]
        },
        {
            title: 'content',
            key: 'content',
            childList: [
                {
                    title: 'value',
                    key: 'value',
                    configList: [
                        colorObjFunc('selectTextColor', `${$t('selectTextColor')}`),
                        colorObjFunc('defaultTextColor', `${$t('defaultTextColor')}`)
                    ]
                }
            ]
        }
    ]
    const SwitchBooleanList: ListType = [
        {
            title: 'styles',
            key: 'style',
            childList: [
                {
                    title: 'openBackground',
                    key: 'background',
                    configList: [colorObjFunc('color', `${$t('backgroundColor')}`)]
                },
                {
                    title: 'openGraphic',
                    key: 'graphic',
                    width: '70%',
                    configList: [colorObjFunc('color', `${$t('graphicColor')}`)]
                },
                {
                    title: 'closeBackground',
                    key: 'closeBackground',
                    configList: [colorObjFunc('color', `${$t('backgroundColor')}`)]
                },
                {
                    title: 'closeGraphic',
                    key: 'closeGraphic',
                    configList: [colorObjFunc('color', `${$t('graphicColor')}`)]
                }
            ]
        }
    ]
    const SwitchBoolean3List: ListType = [
        {
            title: 'styles',
            key: 'style',
            childList: [
                {
                    title: 'openGraphic',
                    key: 'graphic',
                    configList: [colorObjFunc('color', `${$t('graphicColor')}`)]
                },
                {
                    title: 'closeGraphic',
                    key: 'closeGraphic',
                    configList: [colorObjFunc('color', `${$t('graphicColor')}`)]
                }
            ]
        }
    ]
    const SendComdList: ListType = [
        {
            title: 'styles',
            key: 'style',
            childList: [
                {
                    title: 'background',
                    key: 'background',
                    configList: [colorObjFunc('color', `${$t('color')}`)]
                },
                {
                    title: 'graphic',
                    key: 'graphic',
                    configList: [colorObjFunc('color', `${$t('graphicColor')}`)]
                }
            ]
        }
    ]
    const TemperatureControlList: ListType = [
        {
            title: 'annulus',
            key: 'ring',
            childList: [
                {
                    title: 'value',
                    key: 'value',
                    width: '100%',
                    configList: [
                        colorObjFunc('color', `${$t('color')}`),
                        numObjFunc('fontSize', `${$t('textSize')}`)
                    ]
                },
                {
                    title: 'unit',
                    key: 'unit',
                    width: '100%',
                    configList: [
                        colorObjFunc('color', `${$t('color')}`),
                        numObjFunc('fontSize', `${$t('textSize')}`)
                    ]
                },
                {
                    title: 'scale',
                    key: 'scale',
                    configList: [colorObjFunc('color', `${$t('color')}`)]
                },
                {
                    title: 'scaleValue',
                    key: 'scaleValue',
                    configList: [
                        colorObjFunc('color', `${$t('color')}`),
                        numObjFunc('fontSize', `${$t('textSize')}`)
                    ]
                },
                {
                    title: 'externalDial',
                    key: 'track',
                    width: '100%',
                    configList: [colorObjFunc('color', `${$t('color')}`)]
                },
                {
                    title: 'progressBar',
                    key: 'progressBar',
                    width: '100%',
                    configList: [colorObjFunc('color', `${$t('color')}`)]
                }
            ]
        },
        {
            title: 'button',
            key: 'button',
            childList: [
                {
                    title: 'background',
                    key: 'background',
                    configList: [colorObjFunc('color', `${$t('color')}`)]
                },
                {
                    title: 'graphic',
                    key: 'graphic',
                    configList: [colorObjFunc('color', `${$t('color')}`)]
                }
            ]
        }
    ]
    const StatusCompLevelList: ListType = [
        {
            title: 'styles',
            key: 'style',
            childList: [
                {
                    title: 'icon',
                    width: '100%',
                    key: 'icon',
                    configList: [
                        segmentedObjFunc('show', showList),
                        {
                            ...numObjFunc('size', '尺寸大小'),
                            hidingMethod: (obj: { show: boolean }) => !obj.show
                        },
                        {
                            componentName: 'uploadCom',
                            config: {},
                            key: 'url',
                            hidingMethod: (obj: { show: boolean }) => !obj.show
                        }
                    ]
                },
                {
                    title: 'background',
                    key: 'background',
                    configList: [
                        selObjFunc('fillStyle', [
                            {
                                label: $t('monochrome'),
                                value: 'monochrome'
                            },
                            {
                                label: $t('gradient'),
                                value: 'gradient'
                            }
                        ]),
                        colorObjFunc('color', `${$t('color')}`),
                        {
                            ...colorObjFunc('gradientColor', `${$t('color')}`),
                            hidingMethod: (obj: { fillStyle: string }) =>
                                obj.fillStyle === 'monochrome'
                        },
                        {
                            ...selObjFunc('direction', directionList),
                            hidingMethod: (obj: { fillStyle: string }) =>
                                obj.fillStyle === 'monochrome'
                        },
                        {
                            componentName: 'checkBox',
                            config: {
                                label: $t('shadow')
                            },
                            key: 'isShadow'
                        },
                        {
                            ...colorObjFunc('shadowColor', `${$t('color')}`),
                            hidingMethod: (obj: { isShadow: boolean }) => !obj.isShadow
                        },
                        {
                            ...numObjFunc('shadowBlur', `${$t('shadowBlurLevel')}`),
                            hidingMethod: (obj: { isShadow: boolean }) => !obj.isShadow
                        }
                    ]
                }
            ]
        },
        {
            title: 'dataContent',
            key: 'content',
            childList: [
                {
                    title: 'name',
                    width: '100%',
                    key: 'name',
                    configList: [
                        segmentedObjFunc('show', showList),
                        {
                            ...colorObjFunc('color', `${$t('color')}`),
                            hidingMethod: (obj: { show: boolean }) => !obj.show
                        },
                        {
                            ...numObjFunc('fontSize', `${$t('textSize')}`),
                            hidingMethod: (obj: { show: boolean }) => !obj.show
                        }
                    ]
                },
                {
                    title: 'value',
                    key: 'value',
                    configList: [
                        colorObjFunc('color', `${$t('color')}`),
                        numObjFunc('fontSize', `${$t('textSize')}`)
                    ]
                },
                {
                    title: 'unit',
                    key: 'unit',
                    configList: [
                        segmentedObjFunc('show', showList),
                        {
                            ...colorObjFunc('color', `${$t('color')}`),
                            hidingMethod: (obj: { show: boolean }) => !obj.show
                        },
                        {
                            ...numObjFunc('fontSize', `${$t('textSize')}`),
                            hidingMethod: (obj: { show: boolean }) => !obj.show
                        }
                    ]
                }
            ]
        }
    ]
    const StatusCompVerticalList: ListType = [
        {
            title: 'styles',
            key: 'style',
            childList: [
                {
                    title: 'icon',
                    width: '100%',
                    key: 'icon',
                    configList: [
                        segmentedObjFunc('show', showList),
                        {
                            ...numObjFunc('size', '尺寸大小'),
                            hidingMethod: (obj: { show: boolean }) => !obj.show
                        },
                        {
                            componentName: 'uploadCom',
                            config: {},
                            key: 'url',
                            hidingMethod: (obj: { show: boolean }) => !obj.show
                        }
                    ]
                },
                {
                    title: 'background',
                    key: 'background',
                    configList: [
                        selObjFunc('fillStyle', [
                            {
                                label: $t('monochrome'),
                                value: 'monochrome'
                            },
                            {
                                label: $t('gradient'),
                                value: 'gradient'
                            }
                        ]),
                        colorObjFunc('color', `${$t('color')}`),
                        {
                            ...colorObjFunc('gradientColor', `${$t('color')}`),
                            hidingMethod: (obj: { fillStyle: string }) =>
                                obj.fillStyle === 'monochrome'
                        },
                        {
                            ...selObjFunc('direction', directionList),
                            hidingMethod: (obj: { fillStyle: string }) =>
                                obj.fillStyle === 'monochrome'
                        },
                        {
                            componentName: 'checkBox',
                            config: {
                                label: $t('shadow')
                            },
                            key: 'isShadow'
                        },
                        {
                            ...colorObjFunc('shadowColor', `${$t('color')}`),
                            hidingMethod: (obj: { isShadow: boolean }) => !obj.isShadow
                        },
                        {
                            ...numObjFunc('shadowBlur', `${$t('shadowBlurLevel')}`),
                            hidingMethod: (obj: { isShadow: boolean }) => !obj.isShadow
                        }
                    ]
                },
                {
                    title: 'alignPosition',
                    key: 'alignPosition',
                    width: '100%',
                    configList: [
                        segmentedObjFunc('position', [
                            {
                                label: $t('leftJustifying'),
                                value: 'left'
                            },
                            {
                                label: $t('horizontallyCentered'),
                                value: 'center'
                            },
                            {
                                label: $t('rightAlignment'),
                                value: 'right'
                            }
                        ])
                    ]
                }
            ]
        },
        {
            title: 'dataContent',
            key: 'content',
            childList: [
                {
                    title: 'name',
                    width: '100%',
                    key: 'name',
                    configList: [
                        segmentedObjFunc('show', showList),
                        {
                            ...colorObjFunc('color', `${$t('color')}`),
                            hidingMethod: (obj: { show: boolean }) => !obj.show
                        },
                        {
                            ...numObjFunc('fontSize', `${$t('textSize')}`),
                            hidingMethod: (obj: { show: boolean }) => !obj.show
                        }
                    ]
                },
                {
                    title: 'value',
                    key: 'value',
                    configList: [
                        colorObjFunc('color', `${$t('color')}`),
                        numObjFunc('fontSize', `${$t('textSize')}`)
                    ]
                },
                {
                    title: 'unit',
                    key: 'unit',
                    configList: [
                        segmentedObjFunc('show', showList),
                        {
                            ...colorObjFunc('color', `${$t('color')}`),
                            hidingMethod: (obj: { show: boolean }) => !obj.show
                        },
                        {
                            ...numObjFunc('fontSize', `${$t('textSize')}`),
                            hidingMethod: (obj: { show: boolean }) => !obj.show
                        }
                    ]
                }
            ]
        }
    ]
    const UpdateTimeList: ListType = [
        {
            title: 'content',
            key: 'content',
            childList: [
                {
                    title: 'value',
                    key: 'value',
                    configList: [
                        colorObjFunc('color', `${$t('textColor')}`),
                        numObjFunc('fontSize', `${$t('textSize')}`)
                    ]
                }
            ]
        }
    ]
    return {
        SegmenterList,
        LevelList: SegmenterList,
        SliderList,
        NumControlList,
        NumSliderList,
        SwitchStringList,
        SwitchBooleanList,
        SwitchBoolean3List,
        TemperatureControlList,
        StatusCompLevelList,
        StatusCompVerticalList,
        UpdateTimeList,
        SendComdList
    }
}

export default useStyle
