// 图表配置项

import { DagreLayoutOptions } from '@antv/layout'

export const defaultConfig = {
    background: {
        color: '#fff'
    },
    autoResize: true,
    translating: {
        restrict: true
    },
    panning: {
        enabled: true,
        eventTypes: ['leftMouseDown']
    }, // 画布平移
    mousewheel: {
        enabled: true,
        modifiers: ['ctrl']
    },
    scaling: {
        min: 0.01, // 默认值为 0.01
        max: 10 // 默认值为 16
    },
    interacting: {
        nodeMovable: false // 禁止移动节点
    },
    virtual: false
}

export const dargreLayoutCfg: DagreLayoutOptions = {
    type: 'dagre', // 布局类型: 层次布局
    begin: [10, 30], // 布局左上角对齐位置
    rankdir: 'LR', // 布局的方向: 横向 左 -> 右  'TB' | 'BT' | 'LR' | 'RL' 布局的方向。T：top（上）；B：bottom（下）；L：left（左）；R：right（右）
    align: undefined, // 节点对齐方式: 'UL' | 'UR' | 'DL' | 'DR' | undefined 节点对齐方式。U：upper（上）；D：down（下）；L：left（左）；R：right（右）；undefined (居中)
    nodesep: 10, // 节点间距（px）列
    ranksep: 40 // 层间距（px）行
}

/**
 * 节点默认属性
 */
export const nodeDefaultAttrs = {
    body: {
        stroke: '#4166FF',
        strokeWidth: 1,
        fill: '#fff',
        rx: 10,
        ry: 10,
        cursor: 'pointer'
    },
    label: {
        cursor: 'pointer'
    }
}

/**
 * 节点默认属性
 */
export const dataRoleNodeDefaultAttrs = {
    body: {
        stroke: '#4166FF',
        strokeWidth: 1,
        fill: '#fff',
        rx: 10,
        ry: 10,
        cursor: 'pointer'
    },
    label: {
        cursor: 'pointer'
    }
}

/**
 * Department Node default style
 */
export const departmentNodeDefaultAttrs = {
    body: {
        stroke: '#4166FF',
        strokeWidth: 1,
        fill: '#fff',
        rx: 10,
        ry: 10,
        cursor: 'pointer'
    },
    label: {
        cursor: 'pointer'
    }
}

export const edgeDefaultConfig = {
    attrs: {
        line: {
            stroke: '#4166FF',
            strokeWidth: 1,
            targetMarker: {
                name: 'circle',
                r: 2
            }
        }
    },
    connector: 'rounded',
    router: 'manhattan'
}

// 自定义节点 默认样式
export const customNodeDefaultStyle = {
    background: '#fff',
    padding: '20px 20px',
    'border-radius': '10px',
    border: '1px solid #4166FF',
    'text-align': 'center',
    color: '#1B1D1F'
}

// 自定义节点 默认样式
export const customDataRoleNodeDefaultStyle = {
    background: '#E7ECFF',
    padding: '20px 20px',
    'border-radius': '23px',
    'text-align': 'center',
    color: '#1B1D1F'
}

// 选中节点的样式
export const selectedNodeStyle = {
    background: '#E7ECFF',
    color: '#4166FF',
    border: '1px solid transparent'
}

// 选中节点的样式
export const selectedDataRoleNodeStyle = {
    background: '#4166FF',
    color: '#FFFFFF'
}

// 选中部门节点的样式
export const selectedDepartmentNodeStyle = {
    background: '#E7ECFF',
    color: '#4166FF',
    border: '1px solid transparent',
    'z-index': 999
}

// 选中区域结构节点的样式
export const selectedAreaNodeStyle = {
    background: '#E7ECFF',
    color: '#4166FF',
    border: '1px solid transparent',
    'z-index': 999
}
