// 温控组件的样式类型
export type TempStyleType = {
    ring: {
        value: {
            color: string
            fontSize: number
        }
        unit: {
            color: string
            fontSize: number
        }
        scale: {
            color: string
        }
        scaleValue: {
            color: string
            fontSize: number
        }
        track: {
            color: string
        }
        progressBar: {
            color: string
        }
    }
    button: {
        background: {
            color: string
        }
        graphic: {
            color: string
        }
    }
}

// 使用辅助函数简化代码
export const TempColorPaths = [
    ['ring', 'value', 'color'],
    ['ring', 'unit', 'color'],
    ['ring', 'scale', 'color'],
    ['ring', 'scaleValue', 'color'],
    ['ring', 'track', 'color'],
    ['ring', 'progressBar', 'color'],
    ['button', 'background', 'color'],
    ['button', 'graphic', 'color']
]
// 温控组件默认样式
export const TemperatureControlDefaultStyle: TempStyleType = {
    ring: {
        value: {
            color: '#1B1D1F',
            fontSize: 26
        },
        unit: {
            color: '#1B1D1F',
            fontSize: 26
        },
        scale: {
            color: '#C3C3C3'
        },
        scaleValue: {
            color: '#C3C3C3',
            fontSize: 16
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
        graphic: {
            color: '#4166FF'
        }
    }
}

/** contrNum 组件默认配置 */

export type ContrNumStyleType = {
    style: {
        border: {
            color: string
            borderStyle: string
        }
    }
    content: {
        value: {
            color: string
        }
    }
    button: {
        background: {
            color: string
        }
        content: {
            color: string
        }
    }
    sendBtn: {
        background: {
            color: string
        }
        content: {
            color: string
        }
    }
}

// 组件默认样式
export const NumControlDefaultStyle: ContrNumStyleType = {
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

export const ContrNumColorPaths = [
    ['style', 'border', 'color'],
    ['content', 'value', 'color'],
    ['button', 'background', 'color'],
    ['button', 'content', 'color'],
    ['sendBtn', 'background', 'color'],
    ['sendBtn', 'content', 'color']
]

/** contrSlider1默认的样式数据 */
export type ContrSlider1StyleType = {
    style: {
        track: {
            trackColor: string
            progressBarColor: string
        }
    }
    content: {
        value: {
            textColor: string
            unitColor: string
        }
    }
}

// 组件默认样式
export const NumSliderDefaultStyle: ContrSlider1StyleType = {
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

export const ContrSlider1ColorPaths = [
    ['style', 'track', 'trackColor'],
    ['style', 'track', 'progressBarColor'],
    ['content', 'value', 'textColor'],
    ['content', 'value', 'unitColor']
]

/** 组件默认数据  level segmenter */

export type SegmentStyleType = {
    style: {
        background: {
            color: string
        }
        value: {
            color: string
        }
    }
    content: {
        value: {
            selectTextColor: string
            defaultTextColor: string
        }
    }
}

// 组件默认样式
export const SegmenterDefaultStyle: SegmentStyleType = {
    style: {
        background: {
            color: '#E7ECFF'
        },
        value: {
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
export const LevelDefaultStyle = {
    ...SegmenterDefaultStyle,
    content: {
        value: {
            selectTextColor: '#4166FF',
            defaultTextColor: '#1B1D1F'
        }
    }
}
export const SegmentColorPaths = [
    ['style', 'background', 'color'],
    ['style', 'value', 'color'],
    ['content', 'value', 'selectTextColor'],
    ['content', 'value', 'defaultTextColor']
]

/** sendComd 组件默认配置 */

export type SendComdStyleType = {
    style: {
        background: {
            color: string
        }
        graphic: {
            color: string
        }
    }
}

// 组件默认样式
export const SendComdDefaultStyle: SendComdStyleType = {
    style: {
        background: {
            color: '#4166FF'
        },
        graphic: {
            color: '#FFFFFF'
        }
    }
}

export const SendComdColorPaths = [
    ['style', 'background', 'color'],
    ['style', 'graphic', 'color']
]

/** 横向滑动条 组件默认样式 sliderControl */
export type SliderControlStyleType = {
    style: {
        track: {
            trackColor: string
            progressBarColor: string
        }
    }
}

// 组件默认样式
export const SliderDefaultStyle: SliderControlStyleType = {
    style: {
        track: {
            trackColor: '#E2E4F0',
            progressBarColor: '#4166FF'
        }
    }
}

export const SliderControlcolorPaths = [
    ['style', 'track', 'trackColor'],
    ['style', 'track', 'progressBarColor']
]

/** swichStringControl 组件默认样式数据 */

export type SwichStringStyleType = {
    style: {
        border: {
            color: string
        }
    }
    content: {
        value: {
            selectTextColor: string
            defaultTextColor: string
        }
    }
}

// 组件默认样式
export const SwitchStringDefaultStyle: SwichStringStyleType = {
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

export const SwichStringColorPaths = [
    ['style', 'border', 'color'],
    ['content', 'value', 'selectTextColor'],
    ['content', 'value', 'defaultTextColor']
]

/** switchBooleanControl 默认样式设置 */
export type SwitchBooleanStyleType = {
    style: {
        background?: {
            color: string
        }
        graphic: {
            color: string
        }
        closeBackground?: {
            color: string
        }
        closeGraphic: {
            color: string
        }
    }
}

export const SwitchBooleanDefaultStyle: SwitchBooleanStyleType = {
    style: {
        background: {
            color: '#4166FF'
        },
        graphic: {
            color: '#FFFFFF'
        },
        closeBackground: {
            color: '#C8CAD8'
        },
        closeGraphic: {
            color: '#FFFFFF'
        }
    }
}

export const SwitchBoolean3DefaultStyle = {
    style: {
        graphic: {
            color: '#4166FF'
        },
        closeGraphic: {
            color: '#C8CAD8'
        }
    }
}
export const SwitchBooleanColorPaths = [
    ['style', 'background', 'color'],
    ['style', 'graphic', 'color'],
    ['style', 'closeBackground', 'color'],
    ['style', 'closeGraphic', 'color']
]

/** status2 状态组件2的样式 */

export type StatusCompLevel = {
    style: {
        icon: {
            show: boolean
            size: number
            url: string
        }
        background: {
            fillStyle: 'monochrome' | 'gradient'
            color: string
            gradientColor: string
            isShadow: boolean
            shadowColor: string
            shadowBlur: number
            direction: string
        }
    }
    content: {
        name: {
            show: boolean
            color: string
            fontSize: number
        }
        value: {
            color: string
            fontSize: number
        }
        unit: {
            show: boolean
            color: string
            fontSize: number
        }
    }
}

// 组件默认样式
export const StatusCompLevelDefaultStyle: StatusCompLevel = {
    style: {
        icon: {
            show: true,
            size: 24,
            url: ''
        },
        background: {
            fillStyle: 'monochrome',
            color: '#F6F8FF',
            gradientColor: '#F6F8FF',
            direction: 'upToDown',
            isShadow: false,
            shadowColor: '#FFFFFF',
            shadowBlur: 10
        }
    },
    content: {
        name: {
            show: true,
            color: '#868B91',
            fontSize: 7
        },
        value: {
            color: '#1B1D1F',
            fontSize: 8
        },
        unit: {
            show: true,
            color: '#1B1D1F',
            fontSize: 8
        }
    }
}

export type StatusCompVertical = {
    style: {
        icon: {
            show: boolean
            size: number
            url: string
        }
        background: {
            fillStyle: 'monochrome' | 'gradient'
            color: string
            gradientColor: string
            isShadow: boolean
            shadowColor: string
            shadowBlur: number
            direction: string
        }
        alignPosition: {
            position: 'left' | 'center' | 'right'
        }
    }
    content: {
        name: {
            show: boolean
            color: string
            fontSize: number
        }
        value: {
            color: string
            fontSize: number
        }
        unit: {
            show: boolean
            color: string
            fontSize: number
        }
    }
}

// 组件默认样式
export const StatusCompVerticalDefaultStyle: StatusCompVertical = {
    style: {
        icon: {
            show: true,
            size: 30,
            url: ''
        },
        background: {
            fillStyle: 'monochrome',
            color: '#F6F8FF',
            gradientColor: '#F6F8FF',
            direction: 'upToDown',
            isShadow: false,
            shadowColor: '#FFFFFF',
            shadowBlur: 10
        },
        alignPosition: {
            position: 'center'
        }
    },
    content: {
        name: {
            show: true,
            color: '#868B91',
            fontSize: 10
        },
        value: {
            color: '#1B1D1F',
            fontSize: 12
        },
        unit: {
            show: true,
            color: '#1B1D1F',
            fontSize: 12
        }
    }
}

export const StatusCompLevelColorPaths = [
    ['style', 'background', 'color'],
    ['style', 'background', 'gradientColor'],
    ['style', 'background', 'shadowColor'],
    ['content', 'name', 'color'],
    ['content', 'value', 'color'],
    ['content', 'unit', 'color']
]

// 'upToDown' | 'leftToRight' | 'leftUpToRightDown' | 'rightUpToLeftDown'
export const gradientCoords = {
    upToDown: {
        x1: 0,
        y1: 0, // 起点
        x2: 0,
        y2: 1 // 终点
    },
    leftToRight: {
        x1: 0,
        y1: 0, // 起点
        x2: 1,
        y2: 0 // 终点
    },
    leftUpToRightDown: {
        x1: 0,
        y1: 0, // 起点
        x2: 1,
        y2: 1 // 终点
    },
    rightUpToLeftDown: {
        x1: 1,
        y1: 0, // 起点
        x2: 0,
        y2: 1 // 终点
    }
}

export const StatusCompVerticalColorPaths = [
    ['style', 'background', 'color'],
    ['style', 'background', 'gradientColor'],
    ['style', 'background', 'shadowColor'],
    ['content', 'name', 'color'],
    ['content', 'value', 'color'],
    ['content', 'unit', 'color']
]

/** 设备更新时间 status8 updateTime 组件默认数据 */

export type UpdateTimeStyleType = {
    content: {
        value: {
            color: string
            fontSize: number
        }
    }
}

// 组件默认样式
export const UpdateTimeDefaultStyle: UpdateTimeStyleType = {
    content: {
        value: {
            color: '#1B1D1F',
            fontSize: 10
        }
    }
}

export const UpdateTimeColorPaths = [['content', 'value', 'color']]
