import { computed, reactive, ref, toRefs } from 'vue'
import { defineStore } from 'pinia'
import { v4 as uuidv4 } from 'uuid'
import { cloneDeep } from 'lodash-es'
import type {
    DashboardApi,
    DashboardOptions,
    DashboardState,
    ConfigType,
    DirItemType,
    TimeConfigType,
    GlobalConfigType,
    SizeInfoType,
    BaseInfoType,
    PanelBaseInfoType,
    PanelConfigType,
    I18nInterface
} from '../types'
import { DATA_VERSION, DASHBOARD_LANGUAGE } from '../constants'

// 全局配置存储
let dashboardOptions: DashboardOptions | null = null
let _locale = ref('en')

/**
 * 初始化 Dashboard 配置
 * 在应用启动时调用一次
 */
export function initDashboard(options: DashboardOptions) {
    dashboardOptions = options
    if (options.i18n?.locale) {
        _locale = options.i18n.locale
    }
}

/**
 * 获取 API 实例
 */
export function getApi(): DashboardApi {
    if (!dashboardOptions?.api) {
        throw new Error('Dashboard API not initialized. Call initDashboard() first.')
    }
    return dashboardOptions.api
}

/**
 * 获取认证信息
 */
export function getAuthInfo() {
    if (!dashboardOptions?.getAuthInfo) {
        return { token: '', company: '', locale: 'en' }
    }
    return dashboardOptions.getAuthInfo()
}

/**
 * 内置的国际化函数
 */
export function useDashboardI18n(): I18nInterface {
    if (dashboardOptions?.i18n) {
        return dashboardOptions.i18n
    }

    const t = (key: string): string => {
        const lang = DASHBOARD_LANGUAGE[_locale.value as keyof typeof DASHBOARD_LANGUAGE] 
            || DASHBOARD_LANGUAGE.en
        return (lang as any)[key] || key
    }

    const tt = (key: string) => () => t(key)

    return { t, tt, locale: _locale }
}

// ========================
// 工具函数
// ========================

/** 生成目录树 */
function generatorDirTree(list: (ConfigType | DirItemType)[]): (ConfigType | DirItemType)[] {
    const map = new Map<string, ConfigType | DirItemType>()
    const roots: (ConfigType | DirItemType)[] = []

    list.forEach(item => {
        map.set(item.id!, { ...item, children: [] })
    })

    list.forEach(item => {
        const node = map.get(item.id!)!
        if (item.parentId && map.has(item.parentId)) {
            const parent = map.get(item.parentId)!
            ;(parent as any).children = (parent as any).children || []
            ;(parent as any).children.push(node)
        } else {
            roots.push(node)
        }
    })

    return roots
}

/** 遍历树 */
function eachTree(
    node: ConfigType | DirItemType,
    callback: (node: ConfigType | DirItemType) => void
) {
    callback(node)
    const children = (node as any).children
    if (children?.length) {
        children.forEach((child: ConfigType | DirItemType) => eachTree(child, callback))
    }
}

/** 查找节点 */
function findNode(
    tree: (ConfigType | DirItemType)[],
    predicate: (node: ConfigType | DirItemType) => boolean
): ConfigType | DirItemType | null {
    for (const node of tree) {
        if (predicate(node)) return node
        const children = (node as any).children
        if (children?.length) {
            const found = findNode(children, predicate)
            if (found) return found
        }
    }
    return null
}

/** 查找所有父级 */
function findAllParent(
    tree: (ConfigType | DirItemType)[],
    parentId: string | null
): string[] {
    if (!parentId) return []
    const parent = findNode(tree, node => node.id === parentId)
    if (!parent) return []
    return [parent.id!, ...findAllParent(tree, (parent as any).parentId)]
}

/** 重置对象 ID */
function resetObjectId(obj: any): any {
    if (!obj) return obj
    return cloneDeep(obj)
}

// ========================
// Dashboard Store
// ========================

/**
 * Dashboard Store
 * 管理仪表盘状态
 */
export const useDashboardStore = defineStore('dashboard', () => {
    const panelStyle = ref<Record<string, any>>({})
    
    const dashboardInfo = reactive<DashboardState>({
        id: null,
        copyId: '',
        version: null,
        baseInfo: {
            name: '',
            describe: '',
            path: ''
        },
        panelConfigList: [],
        dirList: [],
        globalConfig: null,
        timeConfig: null,
        panelConfig: null,
        panelBaseInfo: null,
        sizeInfo: null,
        valueMap: {},
        oldValueMap: {}
    })

    const timeConfigList = ref<{
        id: string
        dateRange: string[]
        last_update_time: number
        relatedPanel: { id: string; isDefault: boolean }[]
    }[]>([])

    const { t, locale } = useDashboardI18n()
    let timer: any = null

    // Computed
    const currentPanelStyle = computed(() => ({
        width: panelStyle.value.width,
        height: panelStyle.value.height,
        scale: panelStyle.value.scale
    }))

    const dirList = computed(() => dashboardInfo.dirList || [])
    const panelList = computed(() => dashboardInfo.panelConfigList || [])
    const allList = computed(() => [...panelList.value, ...dirList.value])
    const treeData = computed(() => generatorDirTree(allList.value))

    // 重置数据
    function reset() {
        dashboardInfo.id = null
        dashboardInfo.copyId = ''
        dashboardInfo.version = null
        dashboardInfo.baseInfo = { name: '', describe: '', path: '' }
        dashboardInfo.timeConfig = null
        dashboardInfo.sizeInfo = null
        dashboardInfo.globalConfig = null
        dashboardInfo.panelConfigList = []
        dashboardInfo.dirList = []
        dashboardInfo.panelConfig = null
        dashboardInfo.panelBaseInfo = null
        dashboardInfo.valueMap = {}
        dashboardInfo.oldValueMap = {}
        timeConfigList.value = []
    }

    // 自动刷新
    function autoRefresh() {
        clearTimeout(timer)
        if (!dashboardInfo.timeConfig || dashboardInfo?.timeConfig?.timeRefresh <= 0) return
        timer = setTimeout(() => {
            const query = new CustomEvent('queryInspector', {
                detail: { source: 'refresh-query' }
            })
            window.dispatchEvent(query)
            autoRefresh()
        }, dashboardInfo.timeConfig.timeRefresh * 1000)
    }

    // 轮询刷新
    function pollieRefresh() {
        autoRefresh()
    }

    // 取消轮询刷新
    function cancelPollieRefresh() {
        clearTimeout(timer)
    }

    // 格式化数据
    function formatData(data: any) {
        if (!data) return data
        const dataConfig = data?.config

        if (dataConfig?.version && dataConfig?.version !== DATA_VERSION) {
            dataConfig.version = DATA_VERSION
            dataConfig.sizeInfo = { width: NaN, height: NaN }

            if (dataConfig.panelConfigList) {
                dataConfig.panelConfigList = dataConfig.panelConfigList?.map((ele: ConfigType) => {
                    if (ele.grid) {
                        ele.grid = {
                            ...ele.grid,
                            x: (ele.grid?.x || 0) * 10,
                            y: (ele.grid?.y || 0) * 10,
                            w: (ele.grid?.w || 1) * 10,
                            h: (ele.grid?.h || 1) * 10,
                            z: ele.grid?.z || 1
                        }
                    }
                    return ele
                }) || []
            }
        }

        if (isNaN(dataConfig?.sizeInfo?.width) || isNaN(dataConfig?.sizeInfo?.height)) {
            if (dataConfig?.panelConfigList?.length) {
                let maxW = 0
                let MaxH = 0
                for (let i = 0; i < dataConfig.panelConfigList.length; i++) {
                    const item = dataConfig.panelConfigList[i]
                    if (!item) continue
                    maxW = Math.max(maxW, (item.grid?.w || 0) + (item.grid?.x || 0))
                    MaxH = Math.max(MaxH, (item.grid?.h || 0) + (item.grid?.y || 0))
                }
                dataConfig.sizeInfo = { width: maxW, height: MaxH }
            } else {
                dataConfig.sizeInfo = { width: 1920, height: 800 }
            }
        }

        return { ...data, config: dataConfig }
    }

    // 设置旧值映射
    function setOldValueMap() {
        dashboardInfo.oldValueMap = {
            sizeInfo: dashboardInfo.sizeInfo
        }
    }

    // 刷新仪表盘数据
    async function refreshDashboardsData(
        dashboardId: any,
        useResource?: boolean,
        version?: number
    ) {
        if (!dashboardId) return
        if (`${dashboardInfo.id}` !== `${dashboardId}`) {
            reset()
        }

        const api = getApi()
        const isBack = `${dashboardInfo.id}` === `${dashboardId}`

        let res: any
        if (useResource && api.getResourceDashboard) {
            res = await api.getResourceDashboard(
                dashboardId,
                { version },
                version ? { customOptions: { loading: false } } : {}
            )
        } else {
            res = await api.getDashboard(
                dashboardId,
                { version },
                version ? { customOptions: { loading: false } } : {}
            )
        }

        if (version && !res.data) return
        const data = formatData(res.data)
        if (!data) return null

        dashboardInfo.id = data.id
        dashboardInfo.version = data.version
        dashboardInfo.baseInfo = {
            name: data.name || '',
            describe: data.description || '',
            path: data.path || ''
        }
        dashboardInfo.valueMap = data.valueMap || null
        dashboardInfo.dirList = data.config?.dirList?.map((ele: DirItemType) => {
            const item = dashboardInfo.dirList.find((v: DirItemType) => v.id === ele.id)
            if (item) {
                ele.status = item.status
                ele.hide = item.hide
            }
            return ele
        }) || []
        dashboardInfo.timeConfig = data.config?.timeConfig || dashboardInfo.timeConfig || null
        dashboardInfo.globalConfig = data.config?.gridLayoutDefaultStyle || null

        let panelConfigList = data.config?.panelConfigList || []
        let sizeInfo = data.config?.sizeInfo || null

        if (isBack && !version) {
            panelConfigList = panelConfigList.filter((ele: ConfigType) =>
                dashboardInfo.panelConfigList.some((item: ConfigType) => item.id === ele.id)
            )
            panelConfigList.forEach((item: ConfigType) => {
                const oldItem = dashboardInfo.panelConfigList.find((ele: ConfigType) => ele.id === item.id)
                if (!oldItem) return
                item.activeStyle = oldItem?.activeStyle
                item.grid = oldItem?.grid
                item.baseInfo = oldItem?.baseInfo
            })
            let newPanelConfigList = dashboardInfo.panelConfigList.filter((v: ConfigType) =>
                panelConfigList.every((ele: ConfigType) => ele.id !== v.id)
            )
            newPanelConfigList = newPanelConfigList?.map((ele: ConfigType) => ({
                type: 'none',
                id: ele.id,
                grid: ele.grid,
                baseInfo: ele.baseInfo
            })) || []
            panelConfigList = panelConfigList.concat(newPanelConfigList)
            sizeInfo = dashboardInfo.sizeInfo || sizeInfo
        }

        dashboardInfo.panelConfigList = panelConfigList || []
        dashboardInfo.sizeInfo = sizeInfo || null
        setOldValueMap()
    }

    // 保存仪表盘
    async function saveDashboards() {
        const api = getApi()
        
        dashboardInfo.panelConfigList.forEach((ele: ConfigType) => {
            const chartValueMap: any = {}
            if (ele.ChartOptions?.chartValueMap) {
                ele.ChartOptions?.serieNames?.forEach((childEle: any) => {
                    if (Object.prototype.toString.call(childEle) === '[object Object]') {
                        chartValueMap[encodeURIComponent(childEle.id)] =
                            ele.ChartOptions?.chartValueMap[encodeURIComponent(childEle.id)]
                    } else {
                        chartValueMap[encodeURIComponent(childEle)] =
                            ele.ChartOptions?.chartValueMap[encodeURIComponent(childEle)]
                    }
                })
                ele.ChartOptions.chartValueMap = chartValueMap
            }
        })

        const panelConfigList = cloneDeep(dashboardInfo.panelConfigList).map((ele: ConfigType) => {
            if (ele.grid) ele.grid.status = undefined
            return ele
        })
        const _dirList = cloneDeep(dashboardInfo.dirList).map((ele: DirItemType) => {
            ele.status = null
            return ele
        })

        await api.updateDashboard(dashboardInfo.id!, {
            name: dashboardInfo.baseInfo.name,
            description: dashboardInfo.baseInfo.describe,
            config: {
                version: DATA_VERSION,
                dirList: _dirList,
                timeConfig: dashboardInfo.timeConfig,
                gridLayoutDefaultStyle: dashboardInfo.globalConfig,
                sizeInfo: dashboardInfo.sizeInfo,
                panelConfigList
            }
        })
        setOldValueMap()
    }

    // 删除仪表盘
    async function deleteDashboard() {
        if (!dashboardInfo.id) return
        const api = getApi()
        return api.deleteDashboard(dashboardInfo.id)
    }

    // 添加新面板
    function addPanelConfig(gridInfo: any, parentId?: string) {
        if (!gridInfo) {
            console.error(t('unableToObtainLayoutInformation'))
            return
        }
        const isTypeNone = dashboardInfo.panelConfigList.some((v: ConfigType) => v.type === 'none')
        if (isTypeNone) {
            console.error(t('youCannotAddMultipleBlankComponents'))
            return
        }

        const gridId = uuidv4()
        if (!dashboardInfo.panelConfigList) {
            dashboardInfo.panelConfigList = []
        }

        const _panelList = dashboardInfo.panelConfigList.filter((ele: ConfigType) =>
            parentId ? ele.parentId === parentId : !ele.parentId
        )

        const lang = DASHBOARD_LANGUAGE[locale?.value as keyof typeof DASHBOARD_LANGUAGE] 
            || DASHBOARD_LANGUAGE.en
        const panelName = lang.panel

        let order = -100
        if (parentId) {
            const allItems = dashboardInfo.panelConfigList.filter((ele: ConfigType) => ele.parentId === parentId)
            const dirIndex = dashboardInfo.dirList.findIndex((ele: DirItemType) => (ele as any).parentId === parentId)
            order = allItems.length || dirIndex + 1
        }

        dashboardInfo.panelConfigList.push({
            id: gridId,
            type: 'none',
            parentId: parentId || null,
            order,
            grid: {
                ...gridInfo,
                id: gridId,
                z: Math.max(...dashboardInfo.panelConfigList.map((ele: ConfigType) => ele.grid?.z || 0), 0) + 1
            },
            baseInfo: {
                name: panelName.replace(/\[\$1\]/, `${_panelList.length + 1}`),
                describe: ''
            }
        })

        const _dirList = dashboardInfo.dirList.filter(ele => !ele.parentId)
        const _allList = [...dashboardInfo.panelConfigList.filter(ele => !ele.parentId), ..._dirList]
        _allList.sort((a, b) => ((a.order || 0) - (b.order || 0)))
        _allList.forEach((v, i) => { v.order = i + 1 })

        return gridId
    }

    // 获取Chart配置
    function getChartConfig(id: string): ConfigType | undefined {
        return dashboardInfo.panelConfigList.find(item => item.id === id)
    }

    // 设置Chart配置
    function setChartConfig(conf: ConfigType) {
        const index = dashboardInfo.panelConfigList.findIndex(item => item.id === conf.id)
        if (index !== -1) {
            dashboardInfo.panelConfigList[index] = conf
        }
    }

    // 设置面板样式
    function setPanelStyle(style: any) {
        panelStyle.value = style || {}
    }

    // 还原全局配置
    function restoreGlobal() {
        dashboardInfo.globalConfig = null
    }

    // 还原面板
    function restorePanel(selectId: string | number) {
        if (!selectId) return
        const index = dashboardInfo.panelConfigList.findIndex(ele => ele.id === selectId)
        if (index !== -1) {
            dashboardInfo.panelConfigList[index].activeStyle = null
        }
    }

    // 查找目录
    function findDir(id: string) {
        return dashboardInfo.dirList.find(ele => ele.id === id)
    }

    // 查找面板
    function findPanel(id: string) {
        return dashboardInfo.panelConfigList.find(ele => ele.id === id)
    }

    // 添加目录
    function addDir(name: string) {
        dashboardInfo.dirList.unshift({
            id: `${uuidv4()}`,
            parentId: null,
            name,
            order: -100,
            isDir: true,
            hide: false
        })

        const _panelList = dashboardInfo.panelConfigList.filter(ele => !ele.parentId)
        const _allList = [..._panelList, ...dashboardInfo.dirList.filter(ele => !ele.parentId)]
        _allList.sort((a, b) => ((a.order || 0) - (b.order || 0)))
        _allList.forEach((v, i) => { v.order = i + 1 })
    }

    // 复制
    function onCopy(id: string) {
        if (!id) {
            console.error(t('idDoesNotExist'))
            return
        }
        dashboardInfo.copyId = id
        console.info(t('copySuccessful'))
    }

    // 粘贴
    function pastePanel(
        targetId: string,
        copyId: string,
        params?: { parentId?: string; text?: string }
    ) {
        const copyItem = dashboardInfo.panelConfigList.find(config => config.id === copyId)
        if (!copyItem) {
            console.error(t('copyAModuleFirst'))
            return
        }

        const sourceItem = dashboardInfo.panelConfigList.find(config => config.id === targetId)
        
        if (sourceItem) {
            const newItem = cloneDeep(copyItem)
            Object.assign(sourceItem, {
                ...newItem,
                id: targetId,
                parentId: params?.parentId || null,
                order: sourceItem.order,
                grid: {
                    ...(sourceItem?.grid as any),
                    w: newItem?.grid?.w || sourceItem.grid?.w || 1,
                    h: newItem?.grid?.h || sourceItem.grid?.h || 1
                },
                ControllerOptions: resetObjectId(newItem.ControllerOptions),
                ...(params?.text
                    ? {
                        baseInfo: {
                            ...(sourceItem?.baseInfo as any),
                            name: `${params?.text}(副本)`
                        }
                    }
                    : null)
            })
        } else {
            const newItem = cloneDeep(copyItem)
            dashboardInfo.panelConfigList.push({
                ...newItem,
                id: targetId,
                parentId: params?.parentId || null,
                order: newItem.order || 0,
                grid: {
                    ...(newItem?.grid as any),
                    id: targetId,
                    y: newItem?.grid?.y || 0
                },
                ControllerOptions: resetObjectId(newItem.ControllerOptions),
                ...(params?.text
                    ? { baseInfo: { ...(newItem?.baseInfo as any), name: `${params?.text}(副本)` } }
                    : null)
            })
        }
        
        saveDashboards()
        dashboardInfo.copyId = ''
    }

    // 删除
    function remove(id: string) {
        if (!id) return Promise.reject()
        
        return new Promise<void>((resolve, reject) => {
            const panelIndex = dashboardInfo.panelConfigList.findIndex(
                v => v.id === id || v.grid?.id === id
            )

            if (panelIndex !== -1) {
                const item = dashboardInfo.panelConfigList[panelIndex]
                if (item?.type === 'none') {
                    dashboardInfo.panelConfigList.splice(panelIndex, 1)
                    resolve()
                    return
                }
                dashboardInfo.panelConfigList.splice(panelIndex, 1)
                if (dashboardInfo.copyId === id) {
                    dashboardInfo.copyId = ''
                }
                resolve()
            } else {
                const dir = findNode(treeData.value, node => node.id === id)
                if (dir) {
                    eachTree(dir, child => {
                        if (!child?.id) return
                        if (child.id === dashboardInfo.copyId) {
                            dashboardInfo.copyId = ''
                        }
                        if ((child as DirItemType).isDir) {
                            const index = dashboardInfo.dirList?.findIndex(v => v.id === child.id)
                            if (index !== -1) {
                                dashboardInfo.dirList?.splice(index, 1)
                            }
                        } else {
                            const index = dashboardInfo.panelConfigList?.findIndex(v => v.id === child.id)
                            if (index !== -1) {
                                dashboardInfo.panelConfigList?.splice(index, 1)
                            }
                        }
                    })
                    resolve()
                } else {
                    reject()
                }
            }
        })
    }

    // 切换隐藏状态
    function toggleHide(
        currentIds: string | string[],
        ignorePanels: string | string[] = [],
        isHide = true
    ) {
        const ids = (Array.isArray(currentIds) ? currentIds : [currentIds]).filter(Boolean)
        const ignorePanelIds = (Array.isArray(ignorePanels) ? ignorePanels : [ignorePanels]).filter(Boolean)
        const _treeData = treeData.value || []

        for (let i = 0; i < ids.length; i++) {
            const currentId = ids[i]
            if (ignorePanelIds.includes(currentId)) continue
            const current = findNode(_treeData, node => node.id === currentId)
            if (!current) continue

            if (!isHide) {
                const _parentIds = findAllParent(_treeData, (current as any).parentId)
                const parentIds = [(current as any).parentId, ..._parentIds]
                for (let j = 0; j < parentIds.length; j++) {
                    const parentId = parentIds[j]
                    const dirItem = dashboardInfo.dirList.find(v => v.id === parentId)
                    if (dirItem) {
                        dirItem.hide = isHide
                        dirItem.status = null
                    } else {
                        const panelItem = dashboardInfo.panelConfigList.find((v: ConfigType) => v.id === parentId)
                        if (panelItem && panelItem.grid) {
                            panelItem.grid.hide = isHide
                            panelItem.grid.status = undefined
                        }
                    }
                }
            }

            if ((current as DirItemType).isDir) {
                eachTree(current, child => {
                    if (!child?.id || ignorePanelIds.includes(child.id)) return
                    if ((child as DirItemType).isDir) {
                        const item = dashboardInfo.dirList.find(v => v.id === child.id)
                        if (item) {
                            item.hide = isHide
                            item.status = null
                        }
                    } else {
                        const item = dashboardInfo.panelConfigList.find(v => v.id === child.id)
                        if (item && item.grid) {
                            item.grid.hide = isHide
                            item.grid.status = undefined
                        }
                    }
                })
            } else {
                const item = dashboardInfo.panelConfigList.find(v => v.id === current.id)
                if (item && item.grid) {
                    item.grid.hide = isHide
                    item.grid.status = undefined
                }
            }
        }

    }

    // 设置面板状态
    function setPanelStatus(id: string, status: any) {
        if (!id) return
        const panel = findPanel(id)
        if (panel && panel.grid) {
            panel.grid.status = status
        }
        const dir = findDir(id)
        if (dir) {
            dir.status = status
        }
    }

    // 格式化面板列表
    function formatPanelList(list: any[]) {
        if (!list) return []
        return list.map(item => {
             // Basic formatting implementation based on context
             return item
        })
    }

    // 设置时间配置
    function setPanelTimeConfig(config: TimeConfigType) {
        dashboardInfo.timeConfig = config
    }


    return {
        // State
        ...toRefs(dashboardInfo),
        panelStyle,
        timeConfigList,
        
        // Computed
        currentPanelStyle,
        dirList,
        panelList,
        allList,
        treeData,

        // Getters as computed
        panelConfigList: computed(() => dashboardInfo.panelConfigList),
        globalConfig: computed(() => dashboardInfo.globalConfig),
        timeConfig: computed(() => dashboardInfo.timeConfig),
        sizeInfo: computed(() => dashboardInfo.sizeInfo),
        baseInfo: computed(() => dashboardInfo.baseInfo),
        valueMap: computed(() => dashboardInfo.valueMap),
        copyId: computed(() => dashboardInfo.copyId),

        // Actions
        reset,
        refreshDashboardsData,
        saveDashboards,
        deleteDashboard,
        addPanelConfig,
        getChartConfig,
        setChartConfig,
        setPanelStyle,
        restoreGlobal,
        restorePanel,
        findDir,
        findPanel,
        addDir,
        onCopy,
        pastePanel,
        remove,
        toggleHide,
        pollieRefresh,
        cancelPollieRefresh,
        setPanelStatus,
        formatPanelList,
        setPanelTimeConfig
    }
})

/**
 * 创建 Dashboard Store 工厂函数
 * 用于在独立环境中创建 store
 */
export function createDashboardStore(options: DashboardOptions) {
    initDashboard(options)
    return useDashboardStore
}
