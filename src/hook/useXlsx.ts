import * as XLSX from 'xlsx'
import XLSX_STYLE from 'xlsx-style-vite'
import { saveAs } from 'file-saver'
const useXlsx = () => {
    const createExcel = async (configObj: {
        excelData: any
        fileName: string
        styleBack?: any
    }) => {
        const workbook = XLSX.utils.book_new()
        const worksheet = XLSX.utils.aoa_to_sheet(configObj.excelData)
        configObj.styleBack && configObj.styleBack(worksheet)
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1')
        const wbout = XLSX_STYLE.write(workbook, {
            bookType: 'xlsx',
            bookSST: false,
            type: 'binary'
        })
        function s2ab(s: string) {
            const buf = new ArrayBuffer(s.length)
            const view = new Uint8Array(buf)
            for (let i = 0; i !== s.length; ++i) view[i] = s.charCodeAt(i) & 0xff
            return buf
        }
        saveAs(
            new Blob([s2ab(wbout)], { type: 'application/octet-stream;charset=utf-8' }),
            `${configObj.fileName}.xlsx`
        )
    }
    return {
        createExcel
    }
}

export default useXlsx
