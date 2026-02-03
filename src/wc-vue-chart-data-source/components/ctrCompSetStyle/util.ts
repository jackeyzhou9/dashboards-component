import {
    tempStyleType,
    segmenterStyleType,
    sliderStyleType,
    numStyleType,
    switchStrStyleType
} from '@/types'

/**
 *  获取基础样式配置
 */
export function getDefaultStyle(name: string) {
    let defaultStyle:
        | tempStyleType
        | segmenterStyleType
        | sliderStyleType
        | numStyleType
        | switchStrStyleType
        | undefined
    if (name === 'TemperatureControl') {
        defaultStyle = {
            color: {
                value: '#1B1D1F',
                scaleValue: '#C3C3C3',
                scale: '#C3C3C3',
                track: '#F5F5F8',
                progressBar: '#4166FF',
                btnBackground: '#F6F8FF',
                btnText: '#4166FF'
            },
            fontSize: {
                value: 30,
                scaleValue: 15
            }
        }
    } else if (name === 'Segmenter' || name === 'Level') {
        defaultStyle = {
            color: {
                background: '#E7ECFF', // 背景色
                slider: '#4166FF', // 滑块颜色
                sliderText: '#FFFFFF',
                text: '#1B1D1F' // 文字颜色
            }
        }
    } else if (name === 'Slider' || name === 'NumSlider1') {
        defaultStyle = {
            color: {
                background: '#E2E4F0', // 背景
                progressBar: '#4166FF', // 进度条
                text: '#F2F2F2',
                unit: '#F2F2F2'
            }
        }
    } else if (name === 'NumControl') {
        defaultStyle = {
            color: {
                border: '#F2F2F2',
                value: '#1B1D1F',
                btnBackground: '#F6F8FF',
                btnText: '#4166FF',
                sendBackground: '#4166FF',
                sendText: '#FFFFFF'
            },
            borderStyle: 'dashed'
        }
    } else if (name === 'SwitchString') {
        defaultStyle = {
            color: {
                border: '#F2F2F2',
                text: '#F2F2F2',
                selcetText: '#4166FF'
            }
        }
    }
    return defaultStyle
}
