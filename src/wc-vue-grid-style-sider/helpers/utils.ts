// 比较两个对象是否相等
export function isEqualObject(obj1: any, obj2: any): boolean {
    if (typeof obj1 !== typeof obj2) return false
    if (typeof obj1 !== 'object' || typeof obj2 !== 'object') return obj1 === obj2
    if (obj1 === null || obj2 === null) return obj1 === obj2
    if (Array.isArray(obj1)) {
        if (!Array.isArray(obj2)) return false
        return obj1.every((v, i) => isEqualObject(v, obj2[i]))
    }
    if (Object.keys(obj1).length !== Object.keys(obj2).length) return false
    return Object.keys(obj1).every(key => {
        if (typeof obj1[key] === 'object' && typeof obj2[key] === 'object') {
            return isEqualObject(obj1[key], obj2[key])
        }
        return obj1[key] === obj2[key]
    })
}
