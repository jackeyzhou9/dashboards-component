/**
 * 桩实现：用于替代 mega-cms 中的具体实现
 * 这些函数在独立包中提供空实现，使用方可以通过配置注入真实实现
 */

// useTable stub
export function useTable(_config?: any) {
    return {
        tableData: [],
        loading: false,
        columns: [],
        pagination: { current: 1, pageSize: 10, total: 0 },
        handleChange: () => {},
        refresh: () => {}
    }
}

// getMQTTClient stub
export function getMQTTClient() {
    return {
        subscribe: () => {},
        unsubscribe: () => {},
        publish: () => {},
        on: () => {},
        off: () => {}
    }
}

// Separate component stub (空组件)
export const Separate = {
    name: 'Separate',
    render() { return null }
}

// Default export for modules using default import
export default {
    useTable,
    getMQTTClient,
    Separate
}
