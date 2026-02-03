import { computed, reactive, ref, toRefs, watch } from 'vue'
import { defineStore } from 'pinia'
import { v4 as uuidv4 } from 'uuid'
import { ConfigType, TimeConfigType } from '../types'
import {
    PanelBaseInfoType,
    SizeInfoType
} from '../wc-vue-grid-style-sider/helpers/types'
import {
    BaseInfoType,
    GlobalConfigType,
    PanelConfigType
} from '../wc-vue-grid-style-sider/helpers/types'
import { useI18n } from '../adapters'
import { DirItemType } from '../adapters/edit-panel-helpers'
import { message, Modal } from 'ant-design-vue'
import { cloneDeep } from 'lodash'
import {
    eachTree,
    findAllParent,
    findNode,
    generatorDirTree
} from '../adapters/edit-panel-helpers'
import { resetObjectId } from './pastePanelresetId'
import { apiInstance } from '../adapters'

// 仪表盘类型
export interface DashboardsType {
    timeConfig: TimeConfigType | null
    gridLayoutDefaultStyle: GlobalConfigType | null
    panelConfigList: ConfigType[]
}
const DATA_VERSION = '0.0.1'
const language = {
    en: {
        panelTips: 'Do you want to delete this panel[$1]',
        folderTips: 'Do you want to delete this folder[$1] and its contents',
        panel: 'Panel [$1]'
    },
    'zh-cn': {
        panelTips: '是否删除此面板[$1]',
        folderTips: '是否删除此文件夹[$1]及其内容',
        panel: '面板 [$1]'
    },
    'zh-tw': {
        panelTips: '是否刪除此面板[$1]',
        folderTips: '是否刪除此文件夾[$1]及其內容',
        panel: '面板 [$1]'
    }
}

export const useDashboardsStore = defineStore('dashboardsStore', () => {
    const panelStyle = ref<Record<string, any>>({})
    const dashboardInfo = reactive({
        id: null as number | null,
        copyId: '',
        version: null,
        baseInfo: {
            name: '',
            describe: '',
            path: ''
        } as BaseInfoType,
        panelConfigList: [] as ConfigType[],
        dirList: [] as DirItemType[],
        globalConfig: null as GlobalConfigType | null,
        timeConfig: null as TimeConfigType | null,
        panelConfig: null as PanelConfigType | null,
        panelBaseInfo: null as PanelBaseInfoType | null,
        sizeInfo: null as SizeInfoType | null,
        timeConfigList: [] as {
            id: string
            dateRange: string[]
            last_update_time: number
            relatedPanel: { id: string; isDefault: boolean }[]
        }[],
        valueMap: {},
        oldValueMap: {} as Record<string, any>
    })
    const { t, locale } = useI18n()
    const currentPanelStyle = computed(() => {
        return {
            width: panelStyle.value.width,
            height: panelStyle.value.height,
            scale: panelStyle.value.scale
        }
    })
    const dirList = computed(() => dashboardInfo.dirList || [])
    const panelList = computed(() => dashboardInfo.panelConfigList || [])
    const allList = computed(() => [...panelList.value, ...dirList.value])
    const treeData = computed(() => {
        return generatorDirTree(allList.value)
    })
    let timer: any = null

    // 重置数据
    function reset() {
        dashboardInfo.id = null
        dashboardInfo.copyId = ''
        dashboardInfo.version = null
        dashboardInfo.baseInfo = {
            name: '',
            describe: '',
            path: ''
        }
        dashboardInfo.timeConfig = null
        dashboardInfo.sizeInfo = null
        dashboardInfo.globalConfig = null
        dashboardInfo.panelConfigList = []
        dashboardInfo.dirList = []
        dashboardInfo.timeConfigList = []
        dashboardInfo.panelConfig = null
        dashboardInfo.panelBaseInfo = null
        dashboardInfo.valueMap = {}
        dashboardInfo.oldValueMap = {}
    }
    // 自动刷新
    function autoRefresh() {
        clearTimeout(timer)
        if (!dashboardInfo.timeConfig || dashboardInfo?.timeConfig?.timeRefresh <= 0) return
        timer = setTimeout(() => {
            // 在首页、集成区域编辑、集成面板、控制器、数据视图、控制器编辑、数据视图编辑页面刷新
            if (
                [
                    'home',
                    'integrated-area-edit',
                    'IntegratedPanel',
                    'Controller',
                    'DataView',
                    'controller-area-edit',
                    'data-view-area-edit',
                    'workbench'
                ].some(ele => window.location.pathname.includes(ele))
            ) {
                const query = new CustomEvent('queryInspector', {
                    detail: { source: 'refresh-query' }
                })
                window.dispatchEvent(query)
                autoRefresh()
            }
        }, dashboardInfo.timeConfig.timeRefresh * 1000)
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
        let api: keyof typeof apiInstance.bp = 'getDashboard'
        if (useResource) {
            api = 'getResourceDashboard'
        }
        const isBack = `${dashboardInfo.id}` === `${dashboardId}`
        const res = await apiInstance.bp[api](
            dashboardId,
            { version },
            version ? { customOptions: { loading: false } } : {}
        )
        // 轮训不需要更新数据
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
        dashboardInfo.dirList =
            data.config?.dirList?.map(ele => {
                const item = dashboardInfo.dirList.find(v => v.id === ele.id)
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
        // 处理组件内部动了源数据的问题，后续再优化
        if (isBack && !version) {
            // 去掉已经删除
            panelConfigList = panelConfigList.filter(ele =>
                dashboardInfo.panelConfigList.some(item => item.id === ele.id)
            )
            // 将已经保存的组件还原
            panelConfigList.forEach((item: ConfigType) => {
                const oldItem = dashboardInfo.panelConfigList.find(ele => ele.id === item.id)
                // 未保存在接口中的。则是一个空组件
                if (!oldItem) return
                item.activeStyle = oldItem?.activeStyle
                item.grid = oldItem?.grid
                item.baseInfo = oldItem?.baseInfo
            })
            // 将空白组件还原
            let newPanelConfigList = dashboardInfo.panelConfigList.filter(v =>
                panelConfigList.every(ele => ele.id !== v.id)
            )
            // 未保存在接口中的。则是一个空组件
            newPanelConfigList =
                newPanelConfigList?.map(ele => ({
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
    function setOldValueMap() {
        dashboardInfo.oldValueMap = {
            sizeInfo: dashboardInfo.sizeInfo
        }
    }
    // 格式化数据
    function formatData(data: any) {
        if (!data) return data
        const dataConfig = data?.config
        // 如果版本不一致，需要做数据迁移
        if (dataConfig?.version && dataConfig?.version !== DATA_VERSION) {
            dataConfig.version = DATA_VERSION
            const globalConfig = dataConfig.gridLayoutDefaultStyle
            // const minW =
            dataConfig.sizeInfo = {
                width: NaN,
                height: NaN
            }
            // 不可滚动
            if (globalConfig?.disableScrollBars) {
                const w = globalConfig?.width || 16
                const h = globalConfig?.height || 9
                dataConfig.sizeInfo.height = (dataConfig.sizeInfo.width / w) * h
            }
            if (dataConfig.panelConfigList) {
                dataConfig.panelConfigList =
                    dataConfig.panelConfigList?.map((ele: ConfigType) => {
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
        // 如果宽高为NaN，则需要计算宽高
        if (isNaN(dataConfig.sizeInfo?.width) || isNaN(dataConfig.sizeInfo?.height)) {
            // 如果存在组件，则计算宽高
            if (dataConfig.panelConfigList?.length) {
                let maxW = 0
                let MaxH = 0
                for (let i = 0; i < dataConfig.panelConfigList.length; i++) {
                    const item = dataConfig.panelConfigList[i]
                    if (!item) continue
                    maxW = Math.max(maxW, (item.grid?.w || 0) + (item.grid?.x || 0))
                    MaxH = Math.max(MaxH, (item.grid?.h || 0) + (item.grid?.y || 0))
                }
                dataConfig.sizeInfo = {
                    width: maxW,
                    height: MaxH
                }
            } else {
                // 如果不存在组件，则设置默认宽高
                dataConfig.sizeInfo = {
                    width: 1920,
                    height: 800
                }
            }
        }
        return { ...data, config: dataConfig }
    }
    // 保存仪表盘
    async function saveDashboards() {
        // 去掉不存在的数据的无效的配置
        dashboardInfo.panelConfigList.forEach(ele => {
            const chartValueMap = {}
            // 自定义状态图片是否正在上传
            let statusLoading = false
            if (ele.ChartOptions?.chartValueMap) {
                ele.ChartOptions?.serieNames.forEach(childEle => {
                    if (Object.prototype.toString.call(childEle) === '[object Object]') {
                        chartValueMap[encodeURIComponent(childEle.id)] =
                            ele.ChartOptions?.chartValueMap[encodeURIComponent(childEle.id)]
                    } else {
                        chartValueMap[encodeURIComponent(childEle)] =
                            ele.ChartOptions?.chartValueMap[encodeURIComponent(childEle)]
                    }
                    if (
                        (ele.type === 'status_custom' &&
                            chartValueMap[encodeURIComponent(childEle)] &&
                            chartValueMap[encodeURIComponent(childEle)].statusIcon) ||
                        (ele.type === 'custom_chart' &&
                            chartValueMap[encodeURIComponent(childEle)] &&
                            chartValueMap[encodeURIComponent(childEle)].picture)
                    ) {
                        statusLoading =
                            ele.type === 'custom_chart'
                                ? chartValueMap[encodeURIComponent(childEle)].picture.includes(
                                      'blob'
                                  )
                                : chartValueMap[encodeURIComponent(childEle)].statusIcon.includes(
                                      'blob'
                                  )
                    }
                })
                ele.ChartOptions.chartValueMap = chartValueMap
            }
            if (
                (ele.type === 'canvas' && ele.CanvasOptions?.background?.isLoading) ||
                statusLoading
            ) {
                throw new Error(t('uploading'))
            }
        })
        const panelConfigList = cloneDeep(dashboardInfo.panelConfigList).map(ele => {
            ele.grid.status = null
            return ele
        })
        const dirList = cloneDeep(dashboardInfo.dirList).map(ele => {
            ele.status = null
            return ele
        })
        await apiInstance.bp.updateZoneDashboard(dashboardInfo.id, {
            name: dashboardInfo.baseInfo.name,
            description: dashboardInfo.baseInfo.describe,
            config: {
                version: DATA_VERSION,
                dirList,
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
        return apiInstance.bp.removeZoneDashboard(dashboardInfo.id)
    }
    // 添加新面板
    function addPanelConfig(gridInfo: any, parentId?: string) {
        if (!gridInfo) {
            message.error(t('unableToObtainLayoutInformation', true))
            return
        }
        const isTypeNone = dashboardInfo.panelConfigList.some(v => v.type === 'none')
        if (isTypeNone) {
            message.error(t('youCannotAddMultipleBlankComponents', true))
            return
        }
        const gridId = uuidv4()
        if (!dashboardInfo.panelConfigList) {
            dashboardInfo.panelConfigList = []
        }
        const panelList = dashboardInfo.panelConfigList.filter(ele =>
            parentId ? ele.parentId === parentId : !ele.parentId
        )
        const { panel } = language[locale.value] || language.en
        let order = -100
        if (parentId) {
            const allList = dashboardInfo.panelConfigList.filter(ele => ele.parentId === parentId)
            const dirIndex = dashboardInfo.dirList.findIndex(ele => ele.parentId === parentId)
            order = allList.length || dirIndex + 1
        }
        dashboardInfo.panelConfigList.push({
            id: gridId,
            type: 'none',
            parentId: parentId || null,
            order,
            grid: {
                ...gridInfo,
                id: gridId,
                z: Math.max(...dashboardInfo.panelConfigList.map(ele => ele.grid?.z || 0), 0) + 1
            },
            baseInfo: {
                name: panel.replace(/\[\$1\]/, `${panelList.length + 1}`),
                describe: ''
            }
        })
        const dirList = dashboardInfo.dirList.filter(ele => !ele.parentId)
        const allList = [...dashboardInfo.panelConfigList.filter(ele => !ele.parentId), ...dirList]
        // 排序
        allList.sort((a, b) => {
            return (a.order || 0) - (b.order || 0)
        })
        allList.forEach((v, i) => {
            v!.order = i + 1
        })
        return gridId
    }
    // 添加bim 面板
    function addBimPanelConfig(gridInfo: any, modelUrl: string, parentId?: string) {
        if (!gridInfo) {
            message.error(t('unableToObtainLayoutInformation', true))
            return
        }
        const isTypeNone = dashboardInfo.panelConfigList.some(v => v.type === 'none')
        if (isTypeNone) {
            message.error(t('youCannotAddMultipleBlankComponents', true))
            return
        }
        const gridId = uuidv4()
        if (!dashboardInfo.panelConfigList) {
            dashboardInfo.panelConfigList = []
        }
        const panelList = dashboardInfo.panelConfigList.filter(ele =>
            parentId ? ele.parentId === parentId : !ele.parentId
        )
        const { panel } = language[locale.value] || language.en
        dashboardInfo.panelConfigList.push({
            id: gridId,
            type: 'bim_plan',
            parentId: parentId || null,
            order: -100,
            BIMPlanOptions: {
                bimModelUrl: modelUrl,
                defaultPerspConfig: {
                    perspectiveData: null,
                    nodeList: [],
                    codeStr: {
                        enterCodeStr: '',
                        exitCodeStr: ''
                    }
                },
                perspectiveConfig: {
                    list: [],
                    group: []
                },
                eventListMap: {},
                statusListMap: {}
            },
            grid: {
                ...gridInfo,
                id: gridId,
                z: Math.max(...dashboardInfo.panelConfigList.map(ele => ele.grid?.z || 0), 0) + 1
            },
            baseInfo: {
                name: panel.replace(/\[\$1\]/, `${panelList.length + 1}`),
                describe: ''
            }
        })
        const dirList = dashboardInfo.dirList.filter(ele => !ele.parentId)
        const allList = [
            ...dashboardInfo.panelConfigList.filter(ele =>
                parentId ? ele.parentId === parentId : !ele.parentId
            ),
            ...dirList
        ]
        // 排序
        allList.sort((a, b) => {
            return (a.order || 0) - (b.order || 0)
        })
        allList.forEach((v, i) => {
            v!.order = i + 1
        })
    }
    // 获取Chart配置
    function getChartConfig(id: string): ConfigType | undefined {
        return dashboardInfo.panelConfigList.find(item => item.id === id)
    }
    // Chart配置
    function setChartConfig(conf: ConfigType) {
        const index: number = dashboardInfo.panelConfigList.findIndex(item => item.id === conf.id)
        dashboardInfo.panelConfigList[index] = conf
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
        dashboardInfo.panelConfigList[index]!.activeStyle = null
    }
    // 重置单个
    function reSetOne(key: string | number, val: any, selectId: string | number) {
        if (!selectId) return
        const index = dashboardInfo.panelConfigList.findIndex(ele => ele.id === selectId)
        dashboardInfo.panelConfigList[index][key] = val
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
        const panelList = dashboardInfo.panelConfigList.filter(ele => !ele.parentId)
        const allList = [...panelList, ...dashboardInfo.dirList.filter(ele => !ele.parentId)]
        // 排序
        allList.sort((a, b) => {
            return (a.order || 0) - (b.order || 0)
        })
        allList.forEach((v, i) => {
            v!.order = i + 1
        })
    }
    // 复制
    function onCopy(id: string) {
        if (!id) {
            message.error(t('idDoesNotExist', true))
            return
        }
        dashboardInfo.copyId = id
        message.success(t('copySuccessful', true))
    }
    // 粘贴
    function pastePanel(
        targetId: string,
        copyId: string,
        params?: { parentId?: string; text?: string }
    ) {
        const copyItem = dashboardInfo.panelConfigList.find(config => config.id === copyId)
        if (!copyItem) {
            message.error(t('copyAModuleFirst', true))
            return
        }
        const sourceItem = dashboardInfo.panelConfigList.find(config => config.id === targetId)
        // 从面板粘贴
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
            // 从目录粘贴
            dashboardInfo.panelConfigList.push({
                ...newItem,
                id: targetId,
                parentId: params?.parentId || null,
                order: newItem.order || 0,
                grid: {
                    ...(newItem?.grid as any),
                    id: targetId,
                    // y: (newItem?.grid?.y || 0) + 30
                    y: newItem?.grid?.y || 0
                },
                ControllerOptions: resetObjectId(newItem.ControllerOptions),
                ...(params?.text
                    ? { baseInfo: { ...(newItem?.baseInfo as any), name: `${params?.text}(副本)` } }
                    : null)
            })
        }
        saveDashboards()
        // 粘贴后清空复制的id
        dashboardInfo.copyId = ''
    }
    // 删除
    function remove(id: string) {
        if (!id) return
        return new Promise<void>((resolve, reject) => {
            const panelIndex = dashboardInfo.panelConfigList.findIndex(
                v => v.id === id || v.grid?.id === id
            )
            let msg = ''
            const { panelTips, folderTips } = language[locale.value] || language.en
            // 如果是面板
            if (panelIndex !== -1) {
                const item = dashboardInfo.panelConfigList[panelIndex]
                // 新增的空白组件，直接删除
                if (item?.type === 'none') {
                    dashboardInfo.panelConfigList.splice(panelIndex, 1)
                    resolve()
                    return
                }
                // msg = 'doYouWantToDeleteThisPanel'
                msg = panelTips.replace(
                    /\[\$1\]/,
                    item.baseInfo?.name ? `(${item.baseInfo?.name})` : ''
                )
            }
            // 否则是目录
            else {
                const dir = findNode(treeData.value, node => node.id === id)
                if (dir) {
                    // msg = 'doYouWantToDeleteThisFolderAndItsContents'
                    msg = folderTips.replace(/\[\$1\]/, dir.name ? `(${dir.name})` : '')
                }
            }
            if (!msg) {
                reject()
                return
            }
            Modal.confirm({
                title: t('warning', true),
                content: `${t(msg)}？`,
                okType: 'danger',
                centered: true,
                closable: true,
                wrapClassName: 'confirm-modal',
                onOk() {
                    // 删除面板
                    if (panelIndex !== -1) {
                        dashboardInfo.panelConfigList.splice(panelIndex, 1)
                        if (dashboardInfo.copyId === id) {
                            dashboardInfo.copyId = ''
                        }
                    }
                    // 删除目录
                    else {
                        const dir = findNode(treeData.value, node => node.id === id)
                        if (dir) {
                            eachTree(dir, child => {
                                if (!child?.id) return
                                if (child.id === dashboardInfo.copyId) {
                                    dashboardInfo.copyId = ''
                                }
                                if (child.isDir) {
                                    const index = dashboardInfo.dirList?.findIndex(
                                        v => v.id === child.id
                                    )
                                    if (index !== -1) {
                                        dashboardInfo.dirList?.splice(index, 1)
                                    }
                                } else {
                                    const index = dashboardInfo.panelConfigList?.findIndex(
                                        v => v.id === child.id
                                    )
                                    if (index !== -1) {
                                        dashboardInfo.panelConfigList?.splice(index, 1)
                                    }
                                }
                            })
                        }
                    }
                    resolve()
                },
                onCancel() {
                    reject()
                }
            })
        })
    }
    // 处理显示或隐藏面板列表
    function formatPanelList(targetIds: string[] = [], ignoreIds: string[] = []) {
        const _treeData = treeData.value || []
        let targetList = []
        for (let i = 0; i < targetIds.length; i++) {
            const currentId = targetIds[i]
            const current = findNode(_treeData, node => node.id === currentId)
            if (!current) continue
            if (current?.isDir) {
                eachTree(current, child => {
                    targetList.push(child.id)
                })
            } else {
                targetList.push(currentId)
            }
        }
        let ignoreList = []
        for (let i = 0; i < ignoreIds.length; i++) {
            const currentId = ignoreIds[i]
            const current = findNode(_treeData, node => node.id === currentId)
            if (!current) continue
            if (current?.isDir) {
                eachTree(current, child => {
                    ignoreList.push(child.id)
                })
            } else {
                ignoreList.push(currentId)
            }
        }
        targetList = Array.from(new Set(targetList))
        ignoreList = Array.from(new Set(ignoreList))
        return targetList.filter(v => !ignoreList.includes(v))
    }
    // 切换隐藏状态
    function toggleHide(
        currentIds: string | string[],
        ignorePanels: string | string[] = [],
        isHide = true
    ) {
        const ids = (Array.isArray(currentIds) ? currentIds : [currentIds]).filter(Boolean)
        const ignorePanelIds = (Array.isArray(ignorePanels) ? ignorePanels : [ignorePanels]).filter(
            Boolean
        )
        const _treeData = treeData.value || []
        for (let i = 0; i < ids.length; i++) {
            const currentId = ids[i]
            if (ignorePanelIds.includes(currentId)) continue
            const current = findNode(_treeData, node => node.id === currentId)
            if (!current) continue
            // 如果是显示，则需要将父级目录也显示
            if (!isHide) {
                const _parentIds = findAllParent(_treeData, current.parentId)
                const parentIds = [current.parentId, ..._parentIds]
                for (let j = 0; j < parentIds.length; j++) {
                    const parentId = parentIds[j]
                    const dirItem = dashboardInfo.dirList.find(v => v.id === parentId)
                    if (dirItem) {
                        dirItem.hide = isHide
                        dirItem.status = null
                    } else {
                        const panelItem = dashboardInfo.panelConfigList.find(v => v.id === parentId)
                        if (panelItem) {
                            panelItem.grid!.hide = isHide
                            panelItem.grid!.status = null
                        }
                    }
                }
            }
            // 切换隐藏状态
            if (current.isDir) {
                eachTree(current, child => {
                    if (!child?.id) return
                    if (ignorePanelIds.includes(child.id)) return
                    if (child.isDir) {
                        const item = dashboardInfo.dirList.find(v => v.id === child.id)
                        if (!item) return
                        item.hide = isHide
                        item.status = null
                    } else {
                        const item = dashboardInfo.panelConfigList.find(v => v.id === child.id)
                        if (!item) return
                        item.grid!.hide = isHide
                        item.grid!.status = null
                    }
                })
            } else {
                const item = dashboardInfo.panelConfigList.find(v => v.id === current.id)
                if (!item) continue
                item.grid!.hide = isHide
                item.grid!.status = null
            }
        }
    }
    // 切换隐藏状态
    function setPanelStatus(
        currentIds: string | string[],
        ignorePanels: string | string[] = [],
        status: 'hide' | 'show' = null
    ) {
        const ids = (Array.isArray(currentIds) ? currentIds : [currentIds]).filter(Boolean)
        const ignorePanelIds = (Array.isArray(ignorePanels) ? ignorePanels : [ignorePanels]).filter(
            Boolean
        )
        const _treeData = treeData.value || []
        for (let i = 0; i < ids.length; i++) {
            const currentId = ids[i]
            if (ignorePanelIds.includes(currentId)) continue
            const current = findNode(_treeData, node => node.id === currentId)
            if (!current) continue
            // 切换隐藏状态
            if (current.isDir) {
                eachTree(current, child => {
                    if (!child?.id) return
                    if (ignorePanelIds.includes(child.id)) return
                    if (child.isDir) {
                        const item = dashboardInfo.dirList.find(v => v.id === child.id)
                        if (!item) return
                        item.status = status
                    } else {
                        const item = dashboardInfo.panelConfigList.find(v => v.id === child.id)
                        if (!item) return
                        item.grid!.status = status
                    }
                })
            } else {
                const item = dashboardInfo.panelConfigList.find(v => v.id === current.id)
                if (!item) continue
                item.grid!.status = status
            }
        }
    }
    // 设置时间组件参数
    function setPanelTimeConfig(id: string, dateRange: string[]) {
        if (!id || !dateRange) return
        const index = dashboardInfo.timeConfigList.findIndex(v => v.id === id)
        const panel = dashboardInfo.panelConfigList.find(v => v.id === id)
        // 如果面板不存在，或者面板被隐藏，则删除相关配置
        if (!panel || (panel?.grid?.hide && panel?.grid?.status !== 'show')) {
            if (index !== -1) {
                dashboardInfo.timeConfigList.splice(index, 1)
            }
            return
        }
        const relatedPanel = panel.TimeComponentOptions?.relatedPanel || []
        if (index !== -1) {
            // 必须使用splice，否则会丢失响应式
            dashboardInfo.timeConfigList.splice(index, 1, {
                id,
                dateRange,
                relatedPanel,
                last_update_time: Date.now()
            })
            // dashboardInfo.timeConfigList[index].dateRange = dateRange
            // dashboardInfo.timeConfigList[index].relatedPanel = relatedPanel
        } else {
            dashboardInfo.timeConfigList.push({
                id,
                dateRange,
                relatedPanel,
                last_update_time: Date.now()
            })
        }
    }
    let pollieTimer: any = null
    // 轮训刷新
    function pollieRefresh(useResource?: boolean) {
        clearTimeout(pollieTimer)
        pollieTimer = setTimeout(async () => {
            await refreshDashboardsData(dashboardInfo.id, useResource, dashboardInfo.version)
            pollieRefresh(useResource)
        }, 3000)
    }
    // 取消轮训
    function cancelPollieRefresh() {
        clearTimeout(pollieTimer)
    }

    watch(
        () => dashboardInfo.timeConfig?.timeRefresh,
        () => {
            autoRefresh()
        }
    )

    return {
        ...toRefs(dashboardInfo),
        currentPanelStyle,
        dirList,
        panelList,
        allList,
        treeData,
        formatPanelList,
        toggleHide,
        setPanelStatus,
        setPanelStyle,
        reset,
        saveDashboards,
        deleteDashboard,
        addPanelConfig,
        addBimPanelConfig,
        getChartConfig,
        setChartConfig,
        refreshDashboardsData,
        restoreGlobal,
        restorePanel,
        reSetOne,
        addDir,
        onCopy,
        pastePanel,
        remove,
        findDir,
        findPanel,
        setPanelTimeConfig,
        pollieRefresh,
        cancelPollieRefresh
    }
})
