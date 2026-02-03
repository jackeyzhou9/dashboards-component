/**
 * EditPanel helpers 适配器
 * 提供仪表盘编辑面板的工具函数和类型
 */

// 类型定义
export interface DirItemType {
    id: string
    name: string
    type?: 'dir' | 'panel'
    children?: DirItemType[]
    parentId?: string | null
    [key: string]: any
}

export interface PanelConfigType {
    id: string
    name: string
    type: string
    grid?: {
        x: number
        y: number
        w: number
        h: number
        z?: number
    }
    [key: string]: any
}

// 工具函数
export function filterPanelData(data: any[], filter?: (item: any) => boolean) {
    if (!filter) return data
    return data.filter(filter)
}

export function generatePanelId() {
    return `panel_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export function validatePanelConfig(config: PanelConfigType) {
    const errors: string[] = []
    if (!config.id) errors.push('Missing panel id')
    if (!config.name) errors.push('Missing panel name')
    if (!config.type) errors.push('Missing panel type')
    return {
        valid: errors.length === 0,
        errors
    }
}

export function flattenDirTree(tree: DirItemType[]): DirItemType[] {
    const result: DirItemType[] = []
    function walk(items: DirItemType[]) {
        for (const item of items) {
            result.push(item)
            if (item.children?.length) {
                walk(item.children)
            }
        }
    }
    walk(tree)
    return result
}

export function findDirItem(tree: DirItemType[], id: string): DirItemType | null {
    for (const item of tree) {
        if (item.id === id) return item
        if (item.children?.length) {
            const found = findDirItem(item.children, id)
            if (found) return found
        }
    }
    return null
}

// 遍历树
export function eachTree(tree: DirItemType | DirItemType[], callback: (node: DirItemType) => void): void {
    const nodes = Array.isArray(tree) ? tree : [tree]
    for (const node of nodes) {
        callback(node)
        if (node.children?.length) {
            eachTree(node.children, callback)
        }
    }
}

// 查找节点
export function findNode(tree: DirItemType[], predicate: (node: DirItemType) => boolean): DirItemType | null {
    for (const item of tree) {
        if (predicate(item)) return item
        if (item.children?.length) {
            const found = findNode(item.children, predicate)
            if (found) return found
        }
    }
    return null
}

// 查找所有父节点ID
export function findAllParent(tree: DirItemType[], targetParentId: string | null, result: string[] = []): string[] {
    if (!targetParentId) return result
    for (const item of tree) {
        if (item.id === targetParentId) {
            result.push(item.id)
            if (item.parentId) {
                findAllParent(tree, item.parentId, result)
            }
            break
        }
        if (item.children?.length) {
            findAllParent(item.children, targetParentId, result)
        }
    }
    return result
}

// 生成目录树
export function generatorDirTree(list: (DirItemType | any)[]): DirItemType[] {
    // 创建id到节点的映射
    const map = new Map<string, DirItemType>()
    const roots: DirItemType[] = []
    
    // 预处理所有节点
    for (const item of list) {
        const node: DirItemType = {
            ...item,
            id: item.id || item.grid?.id,
            children: []
        }
        map.set(node.id, node)
    }
    
    // 构建树结构
    for (const item of list) {
        const id = item.id || item.grid?.id
        const node = map.get(id)!
        const parentId = item.parentId
        
        if (parentId && map.has(parentId)) {
            const parent = map.get(parentId)!
            if (!parent.children) parent.children = []
            parent.children.push(node)
        } else {
            roots.push(node)
        }
    }
    
    // 按order排序
    const sortByOrder = (items: DirItemType[]) => {
        items.sort((a, b) => (a.order || 0) - (b.order || 0))
        for (const item of items) {
            if (item.children?.length) {
                sortByOrder(item.children)
            }
        }
    }
    sortByOrder(roots)
    
    return roots
}

export default {
    filterPanelData,
    generatePanelId,
    validatePanelConfig,
    flattenDirTree,
    findDirItem,
    eachTree,
    findNode,
    findAllParent,
    generatorDirTree
}
