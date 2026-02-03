// EditPanel helpers - utils

import { DirItemType } from './types'

/** 遍历树 */
export function eachTree<T extends { children?: T[] }>(
    node: T | T[],
    callback: (node: T, parent?: T) => void,
    parent?: T
) {
    const nodes = Array.isArray(node) ? node : [node]
    nodes.forEach(n => {
        callback(n, parent)
        if (n.children?.length) {
            n.children.forEach(child => eachTree(child, callback, n))
        }
    })
}

/** 查找节点 */
export function findNode<T extends { children?: T[] }>(
    tree: T[],
    predicate: (node: T) => boolean
): T | null {
    for (const node of tree) {
        if (predicate(node)) return node
        if (node.children?.length) {
            const found = findNode(node.children, predicate)
            if (found) return found
        }
    }
    return null
}

/** 查找所有父级 */
export function findAllParent<T extends { children?: T[]; id: string; parentId?: string | null }>(
    tree: T[],
    parentId: string | null
): string[] {
    if (!parentId) return []
    const parent = findNode(tree, node => node.id === parentId)
    if (!parent) return []
    return [parent.id, ...findAllParent(tree, parent.parentId || null)]
}

/** 获取目录类型图标 */
export function getDirTypeIcon(item: any): string {
    if (item?.isDir) return 'folder'
    return 'file'
}

/** 获取目录类型标题 */
export function getDirTypeTitle(item: any): string {
    return item?.name || item?.baseInfo?.name || ''
}

/** 将树扁平化 */
export function flattenTree<T extends { children?: T[] }>(tree: T[]): T[] {
    const result: T[] = []
    eachTree(tree, node => {
        result.push(node)
    })
    return result
}

