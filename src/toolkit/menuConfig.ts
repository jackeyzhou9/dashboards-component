import { workbenchNameBase } from '../router/workbenchRoutes'
import { MenuItem } from './types'
import { DashboardSubCategory, TaskCategory } from '@package/definition'

export const GetMenuConfig = (key): MenuItem[] => {
    return getNewMenu().find(ele => ele.key === key).children
}
export const getNewMenu = () => {
    const organize =
        localStorage.getItem('company') ||
        location.pathname.split('/').filter(item => item)[0] ||
        ''
    return [
        // 首页
        {
            title: '首页(工作台)',
            i18n: 'home',
            key: 'home',
            path: null,
            permissionKey: 'workbench',
            children: [
                // 首页
                {
                    title: '首页',
                    i18n: 'home',
                    key: 'home',
                    path: `/${organize}/home`,
                    iconClass: 'icon-erji-shouye',
                    children: [],
                    permissionKey: 'frontPage'
                },
                {
                    title: '数字孪生',
                    i18n: 'digitalTwin',
                    key: 'WorkbenchBIMPanel',
                    iconClass: 'icon-erji-shuziluansheng',
                    path: `/${organize}/workbench/BIMPanel`,
                    children: [],
                    permissionKey: 'digitalTwinResource'
                },
                {
                    title: '仪表盘',
                    i18n: 'grafanaPanel',
                    key: 'grafanaPanel',
                    iconClass: 'icon-erji-yibiaopan',
                    path: null,
                    children: [
                        {
                            title: '综合面板',
                            i18n: 'integratedPanel',
                            key: `${workbenchNameBase}${DashboardSubCategory.IntegratedPanel}`,
                            path: `/${organize}/workbench/chart/${DashboardSubCategory.IntegratedPanel}?category=${DashboardSubCategory.IntegratedPanel}`,
                            children: [],
                            permissionKey: 'integratedPanelResource'
                        },
                        {
                            title: '控制面板',
                            i18n: 'controlPanel',
                            key: `${workbenchNameBase}${DashboardSubCategory.Controller}`,
                            path: `/${organize}/workbench/chart/${DashboardSubCategory.Controller}?category=${DashboardSubCategory.Controller}`,
                            children: [],
                            permissionKey: 'controlPanelResource'
                        },
                        {
                            title: '数据面板',
                            i18n: 'dataPanel',
                            key: `${workbenchNameBase}${DashboardSubCategory.DataView}`,
                            path: `/${organize}/workbench/chart/${DashboardSubCategory.DataView}?category=${DashboardSubCategory.DataView}`,
                            children: [],
                            permissionKey: 'dataPanelResource'
                        },
                        {
                            title: '数据图表',
                            i18n: 'dataChart',
                            key: `${workbenchNameBase}${DashboardSubCategory.Grafana}`,
                            path: `/${organize}/workbench/chart/${DashboardSubCategory.Grafana}?category=${DashboardSubCategory.Grafana}`,
                            children: [],
                            permissionKey: 'grafanaResource'
                        },
                        {
                            title: '楼层平面图',
                            i18n: 'floorPlan',
                            key: `${workbenchNameBase}${DashboardSubCategory.IndoorMap}`,
                            path: `/${organize}/workbench/chart/${DashboardSubCategory.IndoorMap}?category=${DashboardSubCategory.IndoorMap}`,
                            children: [],
                            permissionKey: 'floorResource'
                        },
                        {
                            title: '地图',
                            i18n: 'map',
                            key: `${workbenchNameBase}${DashboardSubCategory.WorldMap}`,
                            path: `/${organize}/workbench/chart/${DashboardSubCategory.WorldMap}?category=${DashboardSubCategory.WorldMap}`,
                            children: [],
                            permissionKey: 'worldMapResource'
                        }
                    ],
                    permissionKey: 'resourceDashboard'
                },
                {
                    title: '任务管理',
                    i18n: 'workbenchTask',
                    key: 'workbenchTask',
                    path: null,
                    iconClass: 'icon-erji-renwuguanli',
                    children: [
                        {
                            title: '情景任务',
                            i18n: 'scenarioTask',
                            key: `${workbenchNameBase}${TaskCategory.Scene}`,
                            path: `/${organize}/workbench/task/${TaskCategory.Scene}?category=${TaskCategory.Scene}`,
                            children: [],
                            permissionKey: 'sceneTaskResource'
                        },
                        {
                            title: '定时任务',
                            i18n: 'scheduledTasks',
                            key: `${workbenchNameBase}${TaskCategory.Timed}`,
                            path: `/${organize}/workbench/task/${TaskCategory.Timed}?category=${TaskCategory.Timed}`,
                            children: [],
                            permissionKey: 'timedTaskResource'
                        },
                        {
                            title: '警告任务',
                            i18n: 'alertTask',
                            key: `${workbenchNameBase}${TaskCategory.Alarm}`,
                            path: `/${organize}/workbench/task/${TaskCategory.Alarm}?category=${TaskCategory.Alarm}`,
                            children: [],
                            permissionKey: 'alarmTaskResource'
                        },
                        {
                            title: '一键执行',
                            i18n: 'oneClickExecution',
                            key: `${workbenchNameBase}${TaskCategory.Perform}`,
                            path: `/${organize}/workbench/task/${TaskCategory.Perform}?category=${TaskCategory.Perform}`,
                            children: [],
                            permissionKey: 'performTaskResource'
                        }
                    ],
                    permissionKey: 'resourceTaskManagement'
                },
                {
                    title: '设备',
                    i18n: 'device',
                    key: 'workbenchDevice',
                    path: null,
                    iconClass: 'icon-erji-shebei',
                    children: [
                        {
                            title: '设备列表',
                            i18n: 'deviceList',
                            key: 'deviceList',
                            path: `/${organize}/workbench/device`,
                            children: [],
                            permissionKey: 'resourceDevice'
                        },
                        {
                            title: '设备数据',
                            i18n: 'deviceData',
                            key: `${workbenchNameBase}DeviceData`,
                            path: `/${organize}/workbench/device-data`,
                            children: [],
                            permissionKey: 'deviceData'
                        }
                    ],
                    permissionKey: 'resourceDeviceManagement'
                },
                // 暂时没有
                // {
                //     title: '数据中心',
                //     i18n: 'dataCenter',
                //     key: 'DataCenter',
                //     path: null,
                //     children: [],
                //     permissionKey: 'resourceDevice'
                // }
                {
                    title: '日历面板',
                    i18n: 'calendarPanel',
                    iconClass: 'icon-erji-rilikanban',
                    key: `${workbenchNameBase}CalendarPanel`,
                    path: `/${organize}/workbench/calendar-panel`,
                    children: [],
                    permissionKey: 'taskCalendar'
                }
            ]
        },
        // 区域
        {
            title: '区域',
            i18n: 'area',
            key: 'area',
            path: null,
            permissionKey: 'areaManagement',
            children: [
                // 暂时没有
                {
                    title: '所有区域',
                    i18n: 'allRegions',
                    key: 'allRegions',
                    path: `/${organize}/allRegions`,
                    iconClass: 'icon-erji-suoyouquyu',
                    children: [],
                    permissionKey: 'allArea'
                },
                {
                    title: '普通区域',
                    i18n: 'generalArea',
                    key: 'AreaList',
                    path: `/${organize}/area-list`,
                    iconClass: 'icon-erji-putongquyu',
                    children: [],
                    permissionKey: 'generalArea'
                },
                // 停车场管理
                {
                    title: '停车场',
                    i18n: 'parklot',
                    key: 'parklot',
                    path: null,
                    iconClass: 'icon-erji-tingchechang',
                    permissionKey: 'parklotManagement',
                    children: [
                        {
                            title: '停车场列表',
                            i18n: 'parklotList',
                            key: 'ParklotList',
                            path: `/${organize}/parklot-list`,
                            children: [],
                            permissionKey: 'parklotList'
                        },
                        {
                            title: '费用规则',
                            i18n: 'feeRules',
                            key: 'FeeRulesList',
                            path: `/${organize}/fee-rules-list`,
                            children: [],
                            permissionKey: 'feeRules'
                        },
                        {
                            title: '充值记录',
                            i18n: 'rechargeRecords',
                            key: 'RechargeRecords',
                            path: `/${organize}/recharge-records`,
                            children: [],
                            permissionKey: 'rechargeRecords'
                        },
                        {
                            title: '充电记录',
                            i18n: 'chargingRecords',
                            key: 'ChargingRecords',
                            path: `/${organize}/charging-records`,
                            children: [],
                            permissionKey: 'chargingRecords'
                        }
                    ]
                },
                // 教室
                {
                    title: '教室',
                    i18n: 'classRoom',
                    key: 'classRoom',
                    path: null,
                    iconClass: 'icon-erji-jiaoshi',
                    permissionKey: 'classRoomManagement',
                    children: [
                        {
                            title: '教室',
                            i18n: 'classRoomList',
                            key: 'ClassRoomList',
                            path: `/${organize}/classroom-list`,
                            children: [],
                            permissionKey: 'classRoom'
                        }
                        // 预约管理
                        // {
                        //     title: '预约管理',
                        //     i18n: '预约管理',
                        //     key: 'appointment',
                        //     path: null,
                        //     children: [],
                        //     permissionKey: 'appointment'
                        // }
                    ]
                },
                {
                    title: '区域配置',
                    i18n: 'regionConfiguration',
                    key: 'AreaConfig',
                    path: `/${organize}/area-type-list`,
                    iconClass: 'icon-erji-quyupeizhi',
                    children: [
                        {
                            title: '区域类别',
                            i18n: 'areaCategory',
                            key: 'AreaTypeList',
                            path: `/${organize}/area-type-list`,
                            children: [],
                            permissionKey: 'areaCategory'
                        }
                    ],
                    permissionKey: 'zoneConfig'
                }
            ]
        },
        // 数据图表
        {
            title: '图表',
            i18n: 'chart',
            key: 'chart',
            path: null,
            iconClass: 'icon-erji-tubiaopeizhi',
            permissionKey: 'dataChart',
            children: [
                {
                    title: '数字孪生',
                    i18n: 'digitalTwin',
                    key: 'bimPanel',
                    path: `/${organize}/dashboards/BimPanel`,
                    iconClass: 'icon-erji-shuziluansheng',
                    children: [],
                    permissionKey: 'bimPanel'
                },
                {
                    title: '综合面板',
                    i18n: 'integratedPanel',
                    key: 'integratedPanel',
                    path: `/${organize}/dashboards/IntegratedPanel`,
                    iconClass: 'icon-erji-zonghemianban',
                    children: [],
                    permissionKey: 'integratedPanel'
                },
                {
                    title: '控制面板',
                    i18n: 'controlPanel',
                    key: 'Controller',
                    path: `/${organize}/dashboards/Controller`,
                    iconClass: 'icon-erji-kongzhimianban',
                    children: [],
                    permissionKey: 'centerControlPanel'
                },
                {
                    title: '数据面板',
                    i18n: 'dataPanel',
                    key: 'dataPanel',
                    path: `/${organize}/dashboards/DataView`,
                    iconClass: 'icon-erji-shujumianban',
                    children: [],
                    permissionKey: 'dataPanel'
                },
                {
                    title: '数据图表',
                    i18n: 'dataChart',
                    key: 'DashboardsGrafana',
                    path: `/${organize}/dashboards-grafana`,
                    iconClass: 'icon-erji-shujutubiao',
                    children: [],
                    permissionKey: 'dashboard'
                },
                {
                    title: '楼层平面图',
                    i18n: 'floorPlan',
                    key: 'DashboardsFloorPlan',
                    path: `/${organize}/dashboards-floor-plan`,
                    iconClass: 'icon-pingmiantu',
                    children: [],
                    permissionKey: 'floorPlan'
                },
                {
                    title: '地图',
                    i18n: 'map',
                    key: 'DashboardsMap',
                    path: `/${organize}/dashboards-map`,
                    iconClass: 'icon-erjicaidan-ditu',
                    children: [],
                    permissionKey: 'map'
                },

                {
                    title: '图表配置',
                    i18n: 'chartConfiguration',
                    key: 'chartConfiguration',
                    path: `/${organize}/chart-label`,
                    iconClass: 'icon-erji-tubiaopeizhi',
                    children: [
                        {
                            title: '图表标签',
                            i18n: 'chartLabel',
                            key: 'ChartLabel',
                            path: `/${organize}/chart-label`,
                            children: [],
                            permissionKey: 'dataChartLabel'
                        }
                    ],
                    permissionKey: 'dashboardConfig'
                }
            ]
        },
        // 任务
        {
            title: '任务',
            i18n: 'task',
            key: 'task',
            path: null,
            permissionKey: 'taskManagement',
            children: [
                {
                    title: '情景任务',
                    i18n: 'scenarioTask',
                    key: 'ScenarioTaskList',
                    path: `/${organize}/scenario-task-list`,
                    iconClass: 'icon-erji-qingjingrenwu',
                    children: [],
                    permissionKey: 'scenarioTasks'
                },
                {
                    title: '定时任务',
                    i18n: 'timingTask',
                    key: 'TimingTaskList',
                    path: `/${organize}/timing-task-list`,
                    iconClass: 'icon-erji-dingshirenwu',
                    children: [],
                    permissionKey: 'scheduledTasks'
                },
                {
                    title: '一键执行',
                    i18n: 'oneClickExecution',
                    key: 'PerformTaskList',
                    path: `/${organize}/perform-task-list`,
                    iconClass: 'icon-a-erji-yijianzhihang',
                    children: [],
                    permissionKey: 'oneClickExecution'
                },
                {
                    title: '警报任务',
                    i18n: 'alertTask',
                    key: 'alertTask',
                    path: null,
                    iconClass: 'icon-erji-jingbaorenwu',
                    children: [
                        {
                            title: '任务列表',
                            i18n: 'alertTaskList',
                            key: 'AlertTaskList',
                            path: `/${organize}/alert-task-list`,
                            children: [],
                            permissionKey: 'alertTask'
                        },
                        {
                            title: '警告列表',
                            i18n: 'warningList',
                            key: 'WarningList',
                            path: `/${organize}/warning-list`,
                            children: [],
                            permissionKey: 'warningList'
                        }
                    ],
                    permissionKey: 'alertTaskManagement'
                },
                {
                    title: '任务配置',
                    i18n: 'taskConfiguration',
                    key: 'taskConfiguration',
                    path: null,
                    iconClass: 'icon-erji-renwupeizhi',
                    children: [
                        {
                            title: '通知配置',
                            i18n: 'notificationConfiguration',
                            key: 'TaskNotificationConfigList',
                            path: `/${organize}/task-notification-config-list`,
                            children: [],
                            permissionKey: 'notificationConfiguration'
                        },
                        {
                            title: '编码器',
                            i18n: 'encoder',
                            key: 'EncoderList',
                            path: `/${organize}/encoder-list`,
                            children: [],
                            permissionKey: 'encoder'
                        }
                    ],
                    permissionKey: 'taskConfig'
                }
            ]
        },
        // 数据中心
        {
            title: '数据中心',
            i18n: 'dataCenter',
            key: 'dataCenter',
            path: null,
            permissionKey: 'dataCenter',
            children: [
                {
                    title: '数据治理',
                    i18n: 'dataGovernance',
                    key: 'dataGovernance',
                    path: `/${organize}/data-governance`,
                    iconClass: 'icon-erji-shujuzhili',
                    children: [],
                    permissionKey: 'dataGovernance'
                },
                {
                    title: '外部数据源',
                    i18n: 'externalDataSource',
                    key: 'externalDataSource',
                    path: `/${organize}/external-data-source`,
                    iconClass: 'icon-erji-waibushujuyuan',
                    children: [],
                    permissionKey: 'externalDataSource'
                },
                {
                    title: '数据查询',
                    i18n: 'dataQuery',
                    key: 'dataQuery',
                    path: `/${organize}/data-query`,
                    iconClass: 'icon-erji-shujucaiji',
                    children: [],
                    permissionKey: 'dataCenterQuery'
                },
                // 碳排放
                {
                    title: '碳排放',
                    i18n: 'carbonEmission',
                    key: 'carbonEmission',
                    path: null,
                    iconClass: 'icon-a-erji-tanpaifang',
                    permissionKey: 'carbonEmission',
                    children: [
                        {
                            title: '碳排放因子结构',
                            i18n: 'carbonEmissionFactorStructure',
                            key: 'carbonEmissionFactorStructure',
                            path: `/${organize}/carbon-emission-factor-structure`,
                            children: [],
                            permissionKey: 'carbonEmissionFactorStructure'
                        },
                        {
                            title: '填报模版',
                            i18n: 'fillInTemplate',
                            key: 'carbonEmissionTemplate',
                            path: `/${organize}/carbon-emission-template`,
                            children: [],
                            permissionKey: 'carbonEmissionTemplate'
                        }
                    ]
                }
            ]
        },
        // 设备
        {
            title: '设备',
            i18n: 'device',
            key: 'device',
            path: null,
            permissionKey: 'deviceManagement',
            children: [
                {
                    title: '设备列表',
                    i18n: 'deviceList',
                    key: 'DeviceList',
                    path: `/${organize}/device-list`,
                    iconClass: 'icon-erji-shebeiliebiao',
                    children: [],
                    permissionKey: 'deviceList'
                },
                {
                    title: '设备报告',
                    i18n: 'equipmentReport',
                    key: 'DeviceReport',
                    path: `/${organize}/device-report`,
                    iconClass: 'icon-erji-shebeibaogao',
                    children: [],
                    permissionKey: 'deviceAiReport'
                },
                {
                    title: '设备数据',
                    i18n: 'deviceData',
                    key: 'DeviceData',
                    path: `/${organize}/device-data`,
                    iconClass: 'icon-erji-shebeishuju',
                    children: [],
                    permissionKey: 'deviceReport'
                },
                {
                    title: '预测性维护',
                    i18n: 'predictiveMaintenance',
                    key: 'PredictiveMaintenance',
                    path: `/${organize}/predictive-maintenance`,
                    iconClass: 'icon-erji-yucexingweihu',
                    children: [],
                    permissionKey: 'predictiveMaintenance'
                },
                {
                    title: '数据采集',
                    i18n: 'dataCollection',
                    key: 'DataCollection',
                    path: `/${organize}/data-collection`,
                    iconClass: 'icon-erji-shujucaiji',
                    children: [],
                    permissionKey: 'dataCollection'
                }
            ]
        },
        // 用户中心
        {
            title: '用户中心',
            i18n: 'userCenter',
            key: 'userCenter',
            path: null,
            permissionKey: 'organizationConfig',
            children: [
                // 公司管理
                {
                    title: '公司管理',
                    i18n: 'companyManagement',
                    key: 'companyManagement',
                    path: null,
                    iconClass: 'icon-erji-gongsiguanli',
                    permissionKey: 'companyManagement',
                    children: [
                        {
                            title: '部门管理',
                            i18n: 'departmentManagement',
                            key: 'DepartmentList',
                            path: `/${organize}/department-list`,
                            children: [],
                            permissionKey: 'departmentManagement'
                        },
                        {
                            title: '功能角色',
                            i18n: 'functionalRole',
                            key: 'FunctionalRoleList',
                            path: `/${organize}/functional-role-list`,
                            children: [],
                            permissionKey: 'functionalRole'
                        },
                        {
                            title: '资产角色',
                            i18n: 'dataRole',
                            key: 'DataRoleList',
                            path: `/${organize}/data-role-list`,
                            children: [],
                            permissionKey: 'dataRole'
                        },
                        {
                            title: '员工管理',
                            i18n: 'staffManagement',
                            key: 'UserManagement',
                            path: `/${organize}/user-management`,
                            children: [],
                            permissionKey: 'userManagement'
                        },
                        {
                            title: '公司配置',
                            i18n: 'companyConfig',
                            key: 'CompanyConfig',
                            path: `/${organize}/company-config`,
                            children: [],
                            permissionKey: 'companyConfig'
                        }
                    ]
                },
                // 客户管理
                {
                    title: '客户管理',
                    i18n: 'customerManagement',
                    key: 'customerManagement',
                    path: null,
                    iconClass: 'icon-erji-kehuguanli',
                    permissionKey: 'CustomerManagement',
                    children: [
                        {
                            title: '功能角色',
                            i18n: 'functionalRole',
                            key: 'CustomerFunctionalRoleList',
                            path: `/${organize}/customer-functional-role-list`,
                            children: [],
                            permissionKey: 'customerFunctionalRole'
                        },
                        {
                            title: '资产角色',
                            i18n: 'dataRole',
                            key: 'CustomerDataRoleList',
                            path: `/${organize}/customer-data-role-list`,
                            children: [],
                            permissionKey: 'customerDataRole'
                        },
                        {
                            title: '用户管理',
                            i18n: 'userManagement',
                            key: 'CustomerUserManagement',
                            path: `/${organize}/customer-user-management`,
                            children: [],
                            permissionKey: 'customerUserManagement'
                        }
                    ]
                },
                {
                    title: '消息发布',
                    i18n: 'messagePublication',
                    key: 'messageCenter',
                    iconClass: 'icon-erji-xiaoxifabu',
                    path: null,
                    permissionKey: 'announcementCenter',
                    children: [
                        {
                            title: '推送消息',
                            i18n: 'pushMessage',
                            key: 'pushMessage',
                            path: `/${organize}/push-message`,
                            children: [],
                            permissionKey: 'announcementTemplate'
                        },
                        {
                            title: '消息列表',
                            i18n: 'messageList',
                            key: 'messageList',
                            path: `/${organize}/message-list`,
                            children: [],
                            permissionKey: 'announcement'
                        }
                    ]
                }
            ]
        },
        // 资源管理
        {
            title: '资源管理',
            i18n: 'resourceManagement',
            key: 'resourceManagement',
            path: null,
            permissionKey: 'resourceManagement',
            children: [
                {
                    title: '数字孪生',
                    i18n: 'digitalTwin',
                    key: 'DigitalTwinResource',
                    path: `/${organize}/resource-management/digital-twin`,
                    iconClass: 'icon-erji-shuziluansheng',
                    children: [],
                    permissionKey: 'modelGroupManagement'
                }
            ]
        },
        // 系统配置
        {
            title: '系统管理',
            i18n: 'systemManagement',
            key: 'systemSetting',
            path: null,
            permissionKey: 'systemSettings',
            children: [
                {
                    title: '国际化',
                    i18n: 'globalization',
                    key: 'Globalization',
                    path: `/${organize}/globalization`,
                    iconClass: 'icon-erji-guojihua',
                    children: [],
                    permissionKey: 'globalization'
                },
                {
                    title: '功能配置',
                    i18n: 'functionalConfig',
                    key: 'FunctionalConfig',
                    path: `/${organize}/functionalConfig`,
                    iconClass: 'icon-erji-gongnengpeizhi',
                    children: [],
                    permissionKey: 'functionalConfig'
                }
            ]
        }
    ]
}
