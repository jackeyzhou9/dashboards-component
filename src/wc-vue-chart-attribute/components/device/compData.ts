import { CompDataType, ObjectSourceType } from '@/types'

// 组件数据
const icon_switch1_on_url = `/icon/plugin/control_boolean_switch/switch1_on.svg`
const icon_switch2_on_url = `/icon/plugin/control_boolean_switch/switch2_on.svg`
const icon_switch3_on_url = `/icon/plugin/control_boolean_switch/switch3_on.svg`

const icon_switch1_off_url = `/icon/plugin/control_boolean_switch/switch1_off.svg`
const icon_switch2_off_url = `/icon/plugin/control_boolean_switch/switch2_off.svg`
const icon_switch3_off_url = `/icon/plugin/control_boolean_switch/switch3_off.svg`

const icon_status_1_url = `/icon/plugin/control_status/icon-status-1.svg`
const icon_status_2_url = `/icon/plugin/control_status/icon-status-2.svg`
const icon_status_8_url = `/icon/plugin/control_status/icon-status-8.svg`

const icon_temp_add_url = `/icon/plugin/control_temperature/icon_temp_add.svg`
const icon_temp_sub_url = `/icon/plugin/control_temperature/icon_temp_sub.svg`
// number temperature
const icon_temperature_control_url = `/icon/plugin/control_temperature/icon-temperature-control.svg`
// gears
const icon_gears_number_url = `/icon/plugin/gears/gears_number.svg`
const icon_slider_number_url = `/icon/plugin/gears/slider_number.svg`
const icon_level_number_url = `/icon/plugin/gears/level_number.svg`
// switch
const icon_switch_string_url = `/icon/plugin/switch/string_switch.svg`
const icon_ctr_btn1 = '/icon/plugin/ctr_button/ctr_btn1.svg'
// num_contr
const icon_num_contr_url = `/icon/plugin/control_number_input/icon_contr_num.svg`
const icon_num_slider_url = `/icon/plugin/control_slider_h/control_slider_h.svg`

export const COMP_DATA_CONTROL: CompDataType[] = [
    {
        label: 'numberType',
        list: [
            {
                id: 'TemperatureControl',
                name: 'TemperatureControl',
                url: icon_temperature_control_url,
                path: '',
                type: 'number',
                component: 'Canvas',
                category: 'controller',
                options: {
                    add: icon_temp_add_url,
                    sub: icon_temp_sub_url
                }
            },
            {
                id: 'segmenter_number',
                name: 'Segmenter',
                url: icon_gears_number_url,
                path: '',
                component: 'Segmenter',
                type: 'number',
                category: 'controller',
                options: {}
            },
            {
                id: 'slider_number',
                name: 'Slider',
                url: icon_slider_number_url,
                path: '',
                type: 'number',
                component: 'Slider',
                category: 'controller'
            },
            {
                id: 'level_number',
                name: 'Level',
                url: icon_level_number_url,
                path: '',
                category: 'controller',
                type: 'number'
            },
            {
                id: 'num_control',
                name: 'NumControl',
                url: icon_num_contr_url,
                path: '',
                category: 'controller',
                type: 'number'
            },
            {
                id: 'num_slider1',
                name: 'NumSlider1',
                url: icon_num_slider_url,
                path: '',
                category: 'controller',
                type: 'number'
            }
        ]
    },
    {
        label: 'stringType',
        list: [
            {
                id: 'segmenter',
                name: 'Segmenter',
                url: icon_gears_number_url,
                path: '',
                category: 'controller',
                type: 'string'
            },
            {
                id: 'level_string',
                name: 'Level',
                url: icon_level_number_url,
                path: '',
                type: 'string',
                category: 'controller'
            },
            {
                id: 'switch_string',
                name: 'SwitchString',
                url: icon_switch_string_url,
                path: '',
                type: 'string',
                category: 'controller'
            }
        ]
    },
    {
        label: 'booleanType',
        list: [
            {
                id: 'switch_boolean_1',
                name: 'SwitchBoolean1',
                url: icon_switch1_on_url,
                path: '',
                type: 'boolean',
                category: 'controller',
                options: {
                    on: icon_switch1_on_url,
                    off: icon_switch1_off_url
                }
            },
            {
                id: 'switch_boolean_2',
                name: 'SwitchBoolean2',
                url: icon_switch2_on_url,
                path: '',
                type: 'boolean',
                category: 'controller',
                options: {
                    on: icon_switch2_on_url,
                    off: icon_switch2_off_url
                }
            },
            {
                id: 'switch_boolean_3',
                name: 'SwitchBoolean3',
                url: icon_switch3_on_url,
                path: '',
                type: 'boolean',
                category: 'controller',
                options: {
                    on: icon_switch3_on_url,
                    off: icon_switch3_off_url
                }
            }
        ]
    },
    {
        label: 'button',
        list: [
            {
                id: 'btn_ctr',
                name: 'SendComd',
                url: icon_ctr_btn1,
                path: '',
                type: 'button',
                category: 'controller'
            }
        ]
    }
]

export const COMP_DATA_STATUS: ObjectSourceType[] = [
    {
        id: 'status1',
        name: 'StatusCompLevel',
        url: icon_status_1_url,
        path: '',
        category: 'status',
        type: ''
    },
    {
        id: 'status2',
        name: 'StatusCompVertical',
        url: icon_status_2_url,
        path: '',
        category: 'status',
        type: ''
    },
    {
        id: 'status8',
        name: 'UpdateTime',
        url: icon_status_8_url,
        path: '',
        type: '',
        category: 'status_update_time'
    }
]
