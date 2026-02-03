// EditPanel helpers - types

export interface DirItemType {
    id: string
    parentId: string | null
    name: string
    order?: number
    isDir: boolean
    hide?: boolean
    status?: any
    children?: DirItemType[]
}

export interface LayoutContextType {
    getEmptyItem: () => any
}

