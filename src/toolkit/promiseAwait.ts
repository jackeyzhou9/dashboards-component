/**
 * 处理 Promise 等待问题
 * @example
 * const awaitEv = new PromiseAwait()
 * function fn() {
 *  await new Promise((resolve, reject) => {
 *      awaitEv.on('test', resolve, reject)
 *  })
 *  // 等待用户点击再执行下面的代码
 * }
 * btn.onclick = function() {
 *  awaitEv.resolve('success')
 * }
 */
export class PromiseAwait {
    event: Record<string, ((...args: any[]) => void)[][]> = {}

    /** 监听事件 */
    on(type: string, resolve: (value: unknown) => void, reject: (reason?: any) => void) {
        if (!this.event[type]) {
            this.event[type] = [[resolve, reject]]
        } else {
            this.event[type].push([resolve, reject])
        }
    }

    /** 删除特定事件 */
    off(type: string, resolve: (value: unknown) => void, reject: (reason?: any) => void) {
        if (!this.event[type]) return
        this.event[type] = this.event[type].filter(cbArr => {
            return cbArr?.[0] !== resolve && cbArr?.[1] !== reject
        })
    }

    /** 触发 resolve */
    resolve(type: string, res?: any) {
        if (!this.event[type]) return
        this.event[type].forEach(cbArr => {
            cbArr?.[0]?.(res)
        })
    }

    /** 触发 reject */
    reject(type: string, res?: any) {
        if (!this.event[type]) return
        this.event[type].forEach(cbArr => {
            cbArr?.[1]?.(res)
        })
    }

    /** 清除事件 */
    clear(type?: string) {
        if (type) {
            this.event[type] = []
        } else {
            this.event = {}
        }
    }
}
