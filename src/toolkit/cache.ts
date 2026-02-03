const NOT_ALIVE = 0

/**
 * 创建内存缓存的 class
 */
export class CustomCache {
    /** 缓存对象 */
    private cache: Record<string, any> = {}

    /** 存活时间 */
    private alive: number

    constructor(alive = NOT_ALIVE) {
        this.alive = alive * 1000
    }

    /** 获取缓存对象 */
    get getCache() {
        return this.cache
    }

    /**
     * 设置缓存对象
     * @param cache 缓存对象
     */
    setCache(cache: Record<string, any>) {
        this.cache = cache
    }

    /**
     * 获取缓存
     * @param key 缓存的 key
     */
    get(key: string) {
        return this.cache[key]?.value
    }

    /**
     * 设置缓存
     * @param key 缓存的 key
     * @param value 缓存的 value
     * @param expires 过期时间
     */
    set(key: string, value: any, expires?: number) {
        let item = this.get(key)

        if (!expires || (expires as number) <= 0) {
            expires = this.alive
        }
        if (item) {
            if (item.timeoutId) {
                clearTimeout(item.timeoutId)
                item.timeoutId = undefined
            }
            item.value = value
        } else {
            item = { value, alive: expires }
            this.cache[key] = item
        }

        if (!expires) {
            return value
        }
        const now = new Date().getTime()
        /**
         * 防止setTimeout最大延迟值溢出
         * 最大延迟值 2,147,483,647 ms
         * https://developer.mozilla.org/en-US/docs/Web/API/setTimeout#maximum_delay_value
         */
        item.time = expires > now ? expires : now + expires
        // 延迟清除缓存
        item.timeoutId = setTimeout(
            () => {
                this.remove(key)
            },
            expires > now ? expires - now : expires
        )

        return value
    }

    /**
     * 删除缓存
     * @param key 缓存的 key
     */
    remove(key: string) {
        const item = this.get(key)
        Reflect.deleteProperty(this.cache, key)
        if (item) {
            clearTimeout(item.timeoutId!)
            return item.value
        }
    }

    /**
     * 重置缓存
     * @param cache 缓存对象
     */
    resetCache(cache: Record<string, any>) {
        Object.keys(this.cache).forEach(key => {
            const item = cache[key]
            // 如果缓存存在并且未过期
            if (item && item.time) {
                const now = new Date().getTime()
                const expire = item.time
                // 如果未过期
                if (expire > now) {
                    // 重新设置缓存
                    this.set(key, item.value, expire)
                }
            }
        })
    }

    /** 清除所有缓存 */
    clear() {
        Object.keys(this.cache).forEach(key => {
            const item = this.cache[key]
            item.timeoutId && clearTimeout(item.timeoutId)
        })
        this.cache = {}
    }
}

export default CustomCache

export const memoryCache = new CustomCache()
