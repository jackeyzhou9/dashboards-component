import { DashboardCategory } from '@package/definition'
import { MpayAppPayMethod } from '@/adapters/package-shared'

export const LOCALE_LANGUAGE_KEY = 'fusquare:locale'
// 任务的小类
export const TASK_SUB_CATEGORY = {
    Timed: 'scheduledTasks',
    Scene: 'scenarioTasks',
    Alarm: 'alertTask',
    Perform: 'oneClickExecution'
}

// 设备的小类
export const DEVICE_SUB_CATEGORY = {
    Default: 'default'
}

// 图表的小类
export const DASHBOARD_SUB_CATEGORY = {
    [DashboardCategory.DataChart]: 'grafanaPanel',
    [DashboardCategory.ControlChart]: 'controlPanel',
    [DashboardCategory.Map]: 'map'
}

export const PayMethodI18N = {
    [MpayAppPayMethod.ALIPAY_CN]: 'alipay',
    [MpayAppPayMethod.ALIPAY_HK]: 'alipayHK',
    [MpayAppPayMethod.WECHAT_PAY]: 'wechat',
    [MpayAppPayMethod.VISA_OR_MASTERCARD]: 'visa'
}
