import { createTooltip } from '@/lib/common'
const useBaseOptions = () => {
    const getBaseOptions = prop => {
        const baseOptions: { legend: any; tooltip: any } = {
            tooltip: {
                show: true,
                confine: true,
                axisPointer: {},
                formatter: (params: any) => {
                    return createTooltip(params, prop.options)
                }
            },
            legend: {
                show: false
            }
        }
        // 设置 tooltip
        if (prop.options?.TooltipOptions?.mode === 'hidden') {
            baseOptions.tooltip.show = false
        } else {
            baseOptions.tooltip.axisPointer.type = prop.options?.TooltipOptions?.mode
        }
        return baseOptions
    }
    return {
        getBaseOptions
    }
}
export default useBaseOptions
