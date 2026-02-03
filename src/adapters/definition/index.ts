/**
 * @package/definition 适配器
 */

// Dashboard 相关枚举
export enum DashboardCategory {
    DataChart = 'DataChart',
    ControlChart = 'ControlChart',
    Map = 'Map'
}

export enum DashboardSubCategory {
    Grafana = 'Grafana',
    DataView = 'DataView',
    Controller = 'Controller',
    Control = 'Control'
}

export enum PointCategory {
    Device = 0,
    Dashboard,
    Gateway,
    Form
}

// Zone 相关枚举
export enum ZoneNodeCategory {
    Node = 'Node',
    DefaultArea = 'DefaultArea',
    Room = 'Room',
    ClassRoom = 'ClassRoom',
    CarPark = 'CarPark',
    GenericArea = 'GenericArea'
}

// Task 相关枚举
export enum TaskCategory {
    Timed = 'Timed',
    Scene = 'Scene',
    Alarm = 'Alarm',
    Perform = 'Perform'
}

export default {
    DashboardCategory,
    DashboardSubCategory,
    PointCategory,
    ZoneNodeCategory,
    TaskCategory
}

