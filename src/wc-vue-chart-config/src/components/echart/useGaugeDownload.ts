import { dowloadEchart } from './downloadMoreEchart'
import useXlsx from '@/hook/useXlsx'
const useGaugeDownload = gaugeRef => {
    // 下载gauge
    const dowloadGaugeEchart = async () => {
        const base64Images: string[] = []
        gaugeRef.value.forEach(element => {
            base64Images.push(element.exportEchart())
        })
        dowloadEchart(base64Images)
    }

    // 导出gague表格
    const dowloadGaugeExcel = () => {
        const { createExcel } = useXlsx()
        const excelData: {
            name: string
            value: number
        }[] = []
        gaugeRef.value.forEach(element => {
            excelData.push(element.excelDataObj)
        })
        createExcel({
            excelData: [excelData.map(ele => ele.name), excelData.map(ele => ele.value)],
            fileName: 'gauge'
        })
    }
    return {
        dowloadGaugeEchart,
        dowloadGaugeExcel
    }
}

export default useGaugeDownload
