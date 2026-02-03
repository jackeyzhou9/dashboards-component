
import { TabDirection, TabStyleEnum } from './tab-component-types'

export const getDefaultTabItem = () => ({
    id: Date.now().toString(),
    title: 'Tab',
    showIcon: false,
    selectedIcon: '',
    unselectedIcon: ''
})

export const getDefaultModel = () => ({
    tabStyle: TabStyleEnum.Line,
    direction: TabDirection.Horizontal,
    autoLayout: true,
    tabCount: 5,
    isAdaptive: false,
    isFull: false,
    width: 300,
    height: 40,
    horizontalAlign: 'left',
    verticalAlign: 'center',
    textAlign: 'center',
    textWidth: 100,
    textWidthAuto: true,
    textSize: 14,
    textSelectedColor: '#4166FF',
    textSelectedBold: false,
    textColor: '#1B1D1F',
    textBold: false,
    iconSize: 16,
    iconPosition: 'left',
    lineTabConfig: {
        lineWidth: 2,
        lineColor: '#4166FF'
    },
    groupTabConfig: {
        borderWidth: 1,
        borderSelectedColor: '#4166FF',
        borderColor: '#E2E4F0',
        bgSelectedColor: '#E7ECFF',
        bgColor: '#FFFFFF',
        borderRadius: 4,
        fullBorderRadius: false
    },
    segmentedTabConfig: {
        borderRadius: 4,
        fullBorderRadius: false,
        bgSelectedColor: '#FFFFFF',
        bgColor: '#F2F3F5'
    }
})
