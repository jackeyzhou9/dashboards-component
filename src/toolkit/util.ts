import { edgeDefaultConfig } from './graphConfig'
import dayjs from 'dayjs'
import { ZoneNodeCategory } from '@package/definition'
import moment from 'moment'
import { CusNode, CusTreeNode } from './types'
import { decryptString, encodeString } from '@/adapters/package-shared'

// /**
//     encodeString：加密，decryptString：解密
// */
// const ivUArry = new Uint8Array([
//     73, 143, 0, 135, 152, 158, 218, 144, 6, 29, 251, 9, 234, 74, 104, 213
// ])
// const keyUArry = new Uint8Array([
//     105, 247, 245, 178, 27, 234, 179, 145, 51, 15, 132, 163, 139, 223, 94, 182, 14, 221, 170, 210,
//     224, 157, 32, 125, 202, 103, 205, 90, 153, 157, 158, 110
// ])
// const getKey = async (type: 'encrypt' | 'decrypt') => {
//     return await window.crypto.subtle.importKey('raw', keyUArry.buffer, { name: 'AES-CBC' }, true, [
//         type
//     ])
// }
// // 加密String
// export const encodeString = async (msg: string) => {
//     const message: Uint8Array = new TextEncoder().encode(msg)
//     const key = await getKey('encrypt')
//     const arrayBuffer = await crypto.subtle.encrypt({ name: 'AES-CBC', iv: ivUArry }, key, message)

//     const uint8Array: any = new Uint8Array(arrayBuffer)
//     const base64String = btoa(String.fromCharCode.apply(null, uint8Array))
//     return base64String
// }
// // 解密成String
// export const decryptString = async (base64String: string) => {
//     const binaryString = atob(base64String)
//     const arrayBuffer = new Uint8Array(binaryString.length)
//     for (let i = 0; i < binaryString.length; i++) {
//         arrayBuffer[i] = binaryString.charCodeAt(i)
//     }
//     const key = await getKey('decrypt')
//     const data: any = await crypto.subtle.decrypt(
//         { name: 'AES-CBC', iv: ivUArry },
//         key,
//         arrayBuffer
//     )
//     return new TextDecoder().decode(data)
// }

/**
 * 提取所有对应的边
 * @param list 所有节点的列表
 */
export const extractAllEdge = (list: any[]) => {
    const edges: any[] = []
    list.forEach(item => {
        if (item.parentId) {
            edges.push({
                source: `${item.parentId}`,
                target: `${item.id}`,
                ...edgeDefaultConfig
            })
        }
    })

    return edges
}

/**
 * 转换成级联选择器需要的数据
 * @param nodeList 节点列表
 * @param category 类型高亮
 */
export const convert2Cascader = (
    nodeList: any[],
    category?: ZoneNodeCategory | ZoneNodeCategory[],
    callback?: (node: any) => void
) => {
    nodeList.forEach(node => {
        node['value'] = node.id
        if (
            (Array.isArray(category) && category.includes(node.category.category)) ||
            (category && node.category.category === category)
        ) {
            node['label'] = `• ${node.name}`
        } else {
            node['label'] = node.name
        }
        callback && callback(node)
        if (node.children && node.children.length) {
            convert2Cascader(node.children, category, callback)
        }
    })
}

/**
 * 转换成级联选择器需要的数据
 */
export const convert2CascaderResource = (nodeList: any[]) => {
    nodeList.forEach(node => {
        node['value'] = node.areaId
        node['label'] = node.name
        node['fullPath'] = node.path === '/' ? `${node.name}` : `${node.path} / ${node.name}`
        if (node.children && node.children.length) {
            convert2CascaderResource(node.children)
        }
    })
}

// 查找所有上级方法
export const treeFindPath = (tree: any, func: Function, path: any[] = []): any[] => {
    if (!tree) return []
    for (const data of tree) {
        // 这里按照你的需求来存放最后返回的内容吧
        path.push(data.id)
        if (func(data)) return path
        if (data.children) {
            const findChildren = treeFindPath(data.children, func, path)
            if (findChildren.length) return findChildren
        }
        path.pop()
    }
    return []
}

// 查找所有上级方法 --- 资产用
export const treeFindPathResource = (tree: any, func: Function, path: any[] = []): any[] => {
    if (!tree) return []
    for (const data of tree) {
        // 这里按照你的需求来存放最后返回的内容吧
        path.push(data.areaId)
        if (func(data)) return path
        if (data.children) {
            const findChildren = treeFindPathResource(data.children, func, path)
            if (findChildren.length) return findChildren
        }
        path.pop()
    }
    return []
}

// 查找所有上级方法
export const treeFindPathName = (tree: any, func: Function, path: any[] = []): any[] => {
    if (!tree) return []
    for (const data of tree) {
        path.push(data.name)
        if (func(data)) {
            return path
        }
        if (data.children) {
            const findChildren = treeFindPathName(data.children, func, path)
            if (findChildren.length) return findChildren
        }
        path.pop()
    }
    return []
}

export const filterTree = treeData => {
    return treeData.filter(node => {
        // 判断节点是否符合条件
        if (node.category.category === ZoneNodeCategory.DefaultArea) {
            return false // 移除当前节点及其所有子节点
        } else {
            node.children = filterTree(node.children) // 如果有子节点则递归调用该函数
            return true // 保留当前节点及其所有子节点
        }
    })
}

// 格式化时间
export const formatDate = (date: any, fmt: string) => {
    return dayjs(date).format(fmt)
}

export const filterFun = (inputValue, option) => {
    return option.label.toLowerCase().includes(inputValue.toLowerCase())
}

// 导出充电记录Excel
export const exportExcelRecords = async (
    url: string,
    queryParams: any,
    header: any[],
    fileName: string = 'csv',
    assemblyDataCallback: (part: any) => any
) => {
    const excelData: string[] = []
    const company = localStorage.getItem('company')
    // 存储的用户信息
    const userInfoStr = localStorage.getItem('user_info')
    let token = ''
    if (userInfoStr) {
        const userInfo = { ...JSON.parse(await decryptString(userInfoStr)) }
        token = userInfo.token
    }
    const requestOptions: any = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            organization: company,
            Authorization: `Bearer ${token}`,
            'Accept-Language': localStorage.getItem('fusquare:locale') || 'en'
        }
    }
    const queryList: string[] = []
    Object.keys(queryParams).forEach(key => {
        queryList.push(`${key}=${queryParams[key]}`)
    })
    const queryUrl = queryList.join('&')
    const response: any = await fetch(
        `${import.meta.env.SAAS_SERVER_URL}/api/v1/${url}${queryUrl}`,
        requestOptions
    )
    let buffer = ''
    await response.body
        .pipeThrough(new TextDecoderStream())
        .pipeThrough(
            new TransformStream({
                transform(chunk, _controller) {
                    buffer = buffer + chunk
                },
                flush(controller) {
                    const parts = JSON.parse(buffer)
                    const { data } = parts
                    const head = header.map(item => item.label)
                    controller.enqueue(head.join(','))
                    data.forEach((part: any, _index: number) => {
                        const table = assemblyDataCallback(part)
                        const row: string[] = []
                        for (let i = 0; i < header.length; i++) {
                            row.push(table[header[i].key])
                        }
                        controller.enqueue(row.join(','))
                    })
                }
            })
        )
        .pipeTo(
            new WritableStream({
                write(chunk) {
                    excelData.push(chunk)
                }
            })
        )
    const text = new TextEncoder().encode(`\ufeff${excelData.join('\n')}`) // 转成 utf8-bom
    const blob = new Blob([text], { type: 'text/csv' })
    const link = URL.createObjectURL(blob)
    const time = moment().format('YYYYMMDDHHmmss')
    const filename = `${fileName}_${time}.csv`
    const a = document.createElement('a')
    a.href = link
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
}

// 防抖函数
export function debounce<T extends Function>(func: T, wait = 500, immediate = false) {
    let timer: ReturnType<typeof setTimeout> | null = null
    return function (...args: any[]) {
        const callback = typeof func === 'function' ? func : ((() => {}) as unknown as T)
        // 清除定时器
        if (timer !== null) clearTimeout(timer)
        // 立即执行，此类情况一般用不到
        if (immediate) {
            const callNow = !timer
            timer = setTimeout(function () {
                timer = null
            }, wait)
            if (callNow) {
                callback(...args)
            }
        } else {
            // 设置定时器，当最后一次操作后，timeout不会再被清除，所以在延时wait毫秒后执行func回调方法
            timer = setTimeout(function () {
                callback(...args)
            }, wait)
        }
    }
}
/**
 * 判断是否为  undefined or null
 * @param value
 * @returns
 */
export function isNullOrUndefinedOrEmpty(value: any): value is null | undefined {
    return value === null || value === undefined || value === ''
}

/**
 * 定位到某个节点并选中
 * @param nodeId 节点ID
 * @param graph 画布对象
 */
export function locateNode(graph: any, node: any) {
    // 假设你已经有一个 graph 实例，并且知道节点的 ID
    // const nodeId = '195' // 你想定位的节点 ID
    // const node = graph.getCellById(nodeId)

    if (node) {
        // 获取节点的中心点坐标
        const position = node.getPosition()
        const size = node.getSize()
        const centerX = position.x + size.width / 2
        const centerY = position.y + size.height / 2

        // 将画布定位到节点的中心
        graph.centerPoint(centerX, centerY)
    } else {
        console.error('节点未找到')
    }
}

/**
 *  TODO 动画效果 定位有问题
 * @param graph
 * @param nodeId
 * @param duration
 * @returns
 */
export function smoothCenterToNode(graph, nodeId, duration = 300) {
    const node = graph.getCellById(nodeId)

    if (!node) {
        console.error(`节点 ${nodeId} 未找到`)
        return
    }

    // 获取节点的中心点坐标
    const position = node.getPosition()
    const size = node.getSize()
    const targetX = position.x + size.width / 2
    const targetY = position.y + size.height / 2

    // 获取当前画布的平移偏移量和缩放比例
    const currentTranslate = graph.translate()
    const currentScale = graph.zoom()

    // 获取画布容器的宽度和高度
    const container = graph.container
    const containerWidth = container.clientWidth
    const containerHeight = container.clientHeight

    // 计算需要移动的距离，使节点居中
    const deltaX = targetX * currentScale - containerWidth / 2 - currentTranslate.tx
    const deltaY = targetY * currentScale - containerHeight / 2 - currentTranslate.ty

    // 开始动画
    const startTime = performance.now()

    function animate() {
        const elapsedTime = performance.now() - startTime
        const progress = Math.min(elapsedTime / duration, 1)

        // 计算当前步的移动位置
        const moveX = currentTranslate.tx + deltaX * progress
        const moveY = currentTranslate.ty + deltaY * progress

        // 设置画布偏移位置
        graph.translate(moveX, moveY)

        // 如果动画未完成，继续下一帧
        if (progress < 1) {
            requestAnimationFrame(animate)
        }
    }

    requestAnimationFrame(animate)
}

export function buildTree(nodes: CusNode[]): CusTreeNode[] {
    const nodeMap = new Map<number, CusTreeNode>()
    const tree: CusTreeNode[] = []

    // 创建每个节点并存入映射表
    nodes.forEach(node => {
        nodeMap.set(node.id, { ...node, children: [] })
    })

    // 构建树形结构
    nodes.forEach(node => {
        const currentNode = nodeMap.get(node.id)!
        if (!node.parentId) {
            tree.push(currentNode)
        } else {
            const parentNode = nodeMap.get(node.parentId)
            if (parentNode) {
                parentNode.children.push(currentNode)
            }
        }
    })

    return tree
}

/**
 * 生成浏览器唯一指纹
 */

// 生成浏览器指纹（简化版）
/**
 * 生成当前浏览器环境的唯一指纹（SHA-256 哈希）
 * 收集多种浏览器特征，拼接后进行哈希，返回唯一标识字符串
 */
export async function getBrowserFingerprint() {
    /**
     * 安全获取浏览器特征属性，避免异常导致指纹不稳定
     * @param getter 获取属性的方法
     * @param fallback 获取失败时的默认值
     */
    function safeGet<T>(getter: () => T, fallback: string = 'unknown'): string {
        try {
            const value = getter() // 调用 getter 获取属性值
            if (value === undefined || value === null) return fallback // 如果值为 undefined 或 null，返回默认值
            if (Array.isArray(value)) return value.join(',') // 如果是数组，转为字符串
            return value.toString() // 其他类型转为字符串
        } catch {
            return fallback // 捕获异常，返回默认值
        }
    }

    // 收集浏览器特征信息
    const features = [
        safeGet(() => navigator.userAgent), // 浏览器UA
        safeGet(() => navigator.language), // 当前语言
        safeGet(() => navigator.languages), // 支持的语言列表
        safeGet(() => navigator.platform), // 平台
        safeGet(() => (navigator as any).deviceMemory), // 设备内存
        safeGet(() => navigator.hardwareConcurrency), // CPU核心数
        safeGet(() => Intl.DateTimeFormat().resolvedOptions().timeZone), // 时区
        safeGet(() => screen.width), // 屏幕宽度
        safeGet(() => screen.height), // 屏幕高度
        safeGet(() => screen.colorDepth), // 色深
        safeGet(() => window.devicePixelRatio), // 像素比
        safeGet(() => (window.matchMedia('(pointer: coarse)').matches ? 'touch' : 'no-touch')), // 是否触屏
        safeGet(() => navigator.cookieEnabled), // 是否支持cookie
        safeGet(() => typeof localStorage !== 'undefined'), // 是否支持localStorage
        safeGet(() => typeof sessionStorage !== 'undefined'), // 是否支持sessionStorage
        safeGet(() => (window.matchMedia('(color-gamut: p3)').matches ? 'p3' : 'srgb')) // 色域
    ]

    // 获取 WebGL 渲染信息
    let glInfo = '' // 用于存储WebGL渲染信息
    try {
        const canvas = document.createElement('canvas') // 创建canvas元素
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl') // 获取webgl上下文
        if (gl && typeof (gl as WebGLRenderingContext).getExtension === 'function') {
            // 判断是否支持getExtension
            const debugInfo = (gl as WebGLRenderingContext).getExtension(
                'WEBGL_debug_renderer_info'
            ) // 获取WEBGL_debug_renderer_info扩展
            if (debugInfo) {
                glInfo = (gl as WebGLRenderingContext).getParameter(
                    debugInfo.UNMASKED_RENDERER_WEBGL
                ) // 获取显卡渲染信息
            }
        }
    } catch {} // 捕获异常，忽略
    features.push(glInfo || 'no-webgl') // 将WebGL信息加入特征列表

    const raw = features.join('|') // 拼接所有特征，生成原始字符串

    const hashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw)) // 计算 SHA-256 哈希
    return Array.from(new Uint8Array(hashBuffer)) // 转为字节数组
        .map(b => b.toString(16).padStart(2, '0')) // 转为16进制字符串
        .join('') // 拼接成最终指纹
}

// 获取或创建唯一设备 ID
/**
 * 获取或创建唯一设备指纹（本地缓存，首次生成后复用）
 * @returns 浏览器唯一指纹+随机UUID
 */
export async function getOrCreateBrowserFingerprint() {
    let browserFingerprint = localStorage.getItem('browser_fingerprint') // 从本地存储获取指纹

    if (!browserFingerprint) {
        // 如果没有缓存
        const fingerprint = await getBrowserFingerprint() // 生成指纹
        const uuid = crypto.randomUUID() // 生成随机UUID
        browserFingerprint = `${fingerprint}-${uuid}` // 拼接指纹和UUID
        localStorage.setItem('browser_fingerprint', browserFingerprint) // 存入本地存储
    }

    return browserFingerprint // 返回指纹
}

// 设置当前登录的用户信息
export async function setCurrentUserInfo(res: any, authorStore: any, mitt: any) {
    const { authInfo, globalUser } = res.data
    const userInfo = {
        id: globalUser.id,
        token: authInfo.accessToken,
        refreshToken: authInfo.refreshToken,
        role: authInfo.role,
        /** @deprecated */
        roleCategory: undefined,

        countryCode: globalUser.countryCode,
        email: globalUser.email,
        icon: globalUser.icon,
        nickName: globalUser.nickName,
        phone: globalUser.phone
    }

    authorStore.setModuleRoleConfig(authInfo.moduleConfig)
    authorStore.setUserData(userInfo)

    const encryptionUserInfo = await encodeString(JSON.stringify(userInfo))
    localStorage.setItem('user_info', encryptionUserInfo)
    // 存储公司
    localStorage.setItem('company', authInfo.org.abbreviation)
    localStorage.setItem('organizeId', `${authInfo.org.id}`)

    localStorage.setItem('token_expire_time', `${authInfo.expiredAt}`)

    mitt.emit('filter-menu', authInfo.moduleConfig)
    // 触发用户登录事件，用于更新 AI 聊天组件显示状态
    mitt.emit('user-login')
}

/**
 * 登出的时候清除本地存储
 * @param authorStore
 * @param mitt - 事件总线（可选），用于触发登出事件
 */
export function logoutSetLocalStorage(authorStore?: any, mitt?: any) {
    // 清除本地存储的用户信息
    localStorage.removeItem('user_info')
    localStorage.removeItem('token_expire_time')

    if (authorStore) {
        // 清除作者状态
        authorStore.setUserData({
            countryCode: '',
            email: '',
            icon: '',
            id: 0,
            nickName: '',
            phone: '',
            token: '',
            refreshToken: '',
            role: ''
        })
    }

    // 触发用户登出事件，用于隐藏 AI 聊天组件
    if (mitt) {
        mitt.emit('user-logout')
    }
}

/**
 * 根据树结构节点id从树结构数据中获取节点数据
 *
 * @param treeList 树结构
 * @param id 节点id
 * @returns 返回节点
 */
export function getTreeNode(treeList: any[], id: string | number): any {
    for (let i = 0; i < treeList.length; i++) {
        const treeItem = treeList[i]
        if (treeItem.id === id) {
            return treeItem
        } else {
            if (treeItem.children && treeItem.children.length > 0) {
                const node = getTreeNode(treeItem.children, id)
                if (node) {
                    return node
                }
            }
        }
    }
}
