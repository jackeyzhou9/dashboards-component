import { generateRandomUID } from '@plugin/lib/common'
import { putImage } from '@plugin/lib/oss'
import { backgroundType } from '@/types'
import { ElMessage } from 'element-plus'
export type ComBackGrounType = Omit<backgroundType, 'layout'>
import { v4 as uuidV4 } from 'uuid'
export const setBackground = async (e: any, headerObj, callBack) => {
    if (e.currentTarget.files[0]) {
        const uploadUUid = uuidV4()
        const file = e.currentTarget.files[0]
        const name = file.name
        const id: string = generateRandomUID()
        // 用临时url 加快显示效果
        let background: ComBackGrounType = {
            id,
            name,
            path: name,
            url: URL.createObjectURL(file),
            isLoading: true
        }
        callBack(background, uploadUUid)
        try {
            const res = await putImage(file, headerObj.value)
            const url = res.url
            const path = res.name
            background = {
                id,
                name,
                path,
                url
            }
        } catch (_) {
            background = {
                id: '',
                url: '',
                path: '',
                name: ''
            }
            ElMessage.error('uploadFailed')
        }
        callBack(background, uploadUUid)
        return background
    }
}
export type ImgTextType = {
    background?: backgroundType
    bgHide?: boolean
}
