import { ObjectSourceNameType } from './types'
export function getDefaultStyleData(compName: ObjectSourceNameType) {
    if (compName === 'TemperatureControl') {
        return {
            ring: {
                value: {
                    color: '#1B1D1F',
                    fontSize: 30
                },
                unit: {
                    color: '#1B1D1F',
                    fontSize: 30
                },
                scale: {
                    color: '#1B1D1F'
                },
                scaleValue: {
                    color: '#C3C3C3',
                    fontSize: 30
                },
                track: {
                    color: '#F5F5F8'
                },
                progressBar: {
                    color: '#4166FF'
                }
            },
            button: {
                background: {
                    color: '#F6F8FF'
                },
                text: {
                    color: '#4166FF'
                }
            }
        }
    } else if (compName === 'Segmenter' || compName === 'Level') {
        return {
            style: {
                background: {
                    color: '#F5F5F8'
                },
                selectBackground: {
                    color: '#4166FF'
                }
            },
            content: {
                value: {
                    selectTextColor: '#FFFFFF',
                    defaultTextColor: '#1B1D1F'
                }
            }
        }
    } else if (compName === 'Slider') {
        return {
            style: {
                track: {
                    trackColor: '#E2E4F0',
                    progressBarColor: '#4166FF'
                }
            }
        }
    } else if (compName === 'NumControl') {
        return {
            style: {
                border: {
                    color: '#F2F2F2',
                    borderStyle: 'dashed'
                }
            },
            content: {
                value: {
                    color: '#1B1D1F'
                }
            },
            button: {
                background: {
                    color: '#F6F8FF'
                },
                content: {
                    color: '#4166FF'
                }
            },
            sendBtn: {
                background: {
                    color: '#4166FF'
                },
                content: {
                    color: '#FFFFFF'
                }
            }
        }
    } else if (compName === 'NumSlider1') {
        return {
            style: {
                track: {
                    trackColor: '#F2F2F2',
                    progressBarColor: '#4166FF'
                }
            },
            content: {
                value: {
                    textColor: '#F2F2F2',
                    unitColor: '#F2F2F2'
                }
            }
        }
    } else if (compName === 'SwitchString') {
        return {
            style: {
                border: {
                    color: '#E2E4F0'
                }
            },
            content: {
                value: {
                    selectTextColor: '#4166FF',
                    defaultTextColor: '#868B91'
                }
            }
        }
    } else if (
        compName === 'SwitchBoolean1' ||
        compName === 'SwitchBoolean2' ||
        compName === 'SwitchBoolean3' ||
        compName === 'SendComd'
    ) {
        return {
            style: {
                background: {
                    color: '#4166FF'
                },
                graphic: {
                    color: '#FFFFFF'
                }
            }
        }
    } else if (
        compName === 'Status1' ||
        compName === 'Status2' ||
        compName === 'Status3' ||
        compName === 'Status4' ||
        compName === 'Status5' ||
        compName === 'Status6' ||
        compName === 'Status7'
    ) {
        return {
            style: {
                icon: {
                    show: true,
                    size: 30,
                    url: ''
                },
                background: {
                    fillStyle: 'monochrome',
                    color: '#F6F8FF',
                    isShadow: true,
                    shadowColor: '#FFFFFF',
                    shadowBlur: 10
                }
            },
            content: {
                name: {
                    show: true,
                    color: '#868B91',
                    fontSize: 30
                },
                value: {
                    show: true,
                    color: '#868B91',
                    fontSize: 30
                },
                unit: {
                    show: true,
                    color: '#868B91',
                    fontSize: 30
                }
            },
            alignPosition: {
                position: 'left'
            }
        }
    }
}

// style 组件的组件类型
export type ElComponentType =
    | 'segmented'
    | 'colorPicker'
    | 'inputNumber'
    | 'select'
    | 'checkbox'
    | 'upload'

// style 组件的组件内部数据类型
export type ElCompData = {
    type: ElComponentType
    value: any
    property: string
    description: string
    options?: Array<{
        label: string
        value: string
    }>
}

// style 组件的整体数据类型
export type StyleCompGraphicType = {
    groupLabel: string
    groupData: {
        [compMembersName: string]: ElCompData[]
    }
}

export type StyleCompGraphicTypeGroup = Array<StyleCompGraphicType>

export type GraphType = Record<ReturnType<keyof typeof getDefaultStyleData>, any>

export type DEFAULT_FN = ReturnType<typeof getDefaultStyleData>

type AllKeys<T> = T extends T ? keyof T : never
// 定义 FN 的键类型
export type DEFAULT_Key = AllKeys<DEFAULT_FN>

type DeepPartial<T> = {
    [P in keyof T]?: T[P] extends Record<string, any> ? DeepPartial<T[P]> : T[P]
}
export type STYLE_TYPE = DeepPartial<DEFAULT_FN>
