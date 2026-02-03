// 粘贴的时候 重置控制面板里面的objectId

import { v4 as uuidv4 } from 'uuid'
import { cloneDeep } from 'lodash'

export function resetObjectId(controllerOptions: any) {
    // 创建旧 ID 到新 UUID 的映射
    const newData = cloneDeep(controllerOptions)
    const idMap = {}
    // 更新 ObjectList 的 id 并建立映射
    newData.ObjectList.forEach(obj => {
        const newId = uuidv4()
        idMap[obj.id] = newId // 记录旧 ID 和新 ID 的映射关系
        obj.id = newId // 替换为新的 UUID
    })

    // 更新 GroupInstructions 的 objectId
    newData.GroupInstructions.forEach(instr => {
        if (idMap[instr.objectId]) {
            instr.objectId = idMap[instr.objectId] // 替换为新的 UUID
        }
    })

    // 更新 ObjectActiveId
    if (idMap[newData.ObjectActiveId]) {
        newData.ObjectActiveId = idMap[newData.ObjectActiveId]
    }
    return newData
}
