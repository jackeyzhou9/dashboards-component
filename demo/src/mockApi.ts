import type { DashboardApi } from '@com-project/dashboard'

// 模拟仪表盘数据
const mockDashboards: Record<string, any> = {
    '1': {
        id: 1,
        name: '示例仪表盘',
        description: '这是一个演示仪表盘',
        version: 1,
        config: {
            version: 1,
            sizeInfo: { width: 1920, height: 1080 },
            gridLayoutDefaultStyle: {
                backgroundColor: '#f5f5f5',
                borderColor: '#e8e8e8',
                borderRadius: 8,
                borderStyle: 'solid',
                borderWidth: 1,
                contentColor: '#ffffff',
                titleColor: '#1b1d1f',
                titleBarColor: '#fafafa'
            },
            panelConfigList: [
                {
                    id: 'panel-1',
                    type: 'chart',
                    order: 1,
                    grid: {
                        id: 'panel-1',
                        x: 0,
                        y: 0,
                        w: 600,
                        h: 400,
                        z: 1
                    },
                    baseInfo: {
                        name: '销售数据分析',
                        describe: '月度销售趋势'
                    },
                    activeStyle: null
                },
                {
                    id: 'panel-2',
                    type: 'chart',
                    order: 2,
                    grid: {
                        id: 'panel-2',
                        x: 620,
                        y: 0,
                        w: 600,
                        h: 400,
                        z: 2
                    },
                    baseInfo: {
                        name: '用户活跃度',
                        describe: '日活跃用户统计'
                    },
                    activeStyle: null
                },
                {
                    id: 'panel-3',
                    type: 'chart',
                    order: 3,
                    grid: {
                        id: 'panel-3',
                        x: 0,
                        y: 420,
                        w: 400,
                        h: 300,
                        z: 3
                    },
                    baseInfo: {
                        name: '订单统计',
                        describe: '订单分布图'
                    },
                    activeStyle: null
                },
                {
                    id: 'panel-4',
                    type: 'chart',
                    order: 4,
                    grid: {
                        id: 'panel-4',
                        x: 420,
                        y: 420,
                        w: 400,
                        h: 300,
                        z: 4
                    },
                    baseInfo: {
                        name: '收入趋势',
                        describe: '季度收入对比'
                    },
                    activeStyle: null
                },
                {
                    id: 'panel-5',
                    type: 'chart',
                    order: 5,
                    grid: {
                        id: 'panel-5',
                        x: 840,
                        y: 420,
                        w: 400,
                        h: 300,
                        z: 5
                    },
                    baseInfo: {
                        name: '市场份额',
                        describe: '区域市场分布'
                    },
                    activeStyle: null
                }
            ],
            dirList: [],
            timeConfig: null
        }
    }
}

/**
 * 模拟 API 实现
 */
export const mockApi: DashboardApi = {
    async listDashboard(params) {
        console.log('📊 [Mock API] listDashboard called with:', params)
        await delay(300)
        return {
            data: {
                list: Object.values(mockDashboards).map(d => ({
                    id: d.id,
                    name: d.name,
                    description: d.description
                }))
            }
        }
    },

    async getDashboard(id, params) {
        console.log('📊 [Mock API] getDashboard called with:', id, params)
        await delay(500)
        const dashboard = mockDashboards[String(id)]
        if (!dashboard) {
            throw new Error(`Dashboard ${id} not found`)
        }
        return { data: dashboard }
    },

    async updateDashboard(id, data) {
        console.log('📊 [Mock API] updateDashboard called with:', id, data)
        await delay(200)
        if (mockDashboards[String(id)]) {
            mockDashboards[String(id)] = {
                ...mockDashboards[String(id)],
                ...data,
                config: {
                    ...mockDashboards[String(id)].config,
                    ...data.config
                }
            }
        }
    },

    async deleteDashboard(id) {
        console.log('📊 [Mock API] deleteDashboard called with:', id)
        await delay(200)
        delete mockDashboards[String(id)]
    }
}

function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
}
