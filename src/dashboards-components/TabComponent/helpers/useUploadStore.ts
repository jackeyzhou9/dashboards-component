import { useI18n } from '@/toolkit/translate'
import { message } from 'ant-design-vue'
import { putOSSImage } from '@/service/initApi'

const state = reactive({
    loadingCount: 0
})

export function useUploadStore() {
    const { t } = useI18n()
    const uploadLoading = computed(() => {
        return state.loadingCount > 0
    })

    // 上传图片
    async function beforeUpload(file: any) {
        if (!file) return
        const error = checkImage(file)
        if (error) {
            message.error(error)
            return Promise.reject(null)
        }
        state.loadingCount++
        try {
            const data = await putOSSImage(file)
            return data.url
        } catch (error) {
            console.error(error)
        } finally {
            state.loadingCount--
        }
        return Promise.reject(null)
    }
    // 检查图片
    function checkImage(file: any) {
        // 判断是否是图片 jpg png svg
        if (!['image/jpeg', 'image/png', 'image/svg+xml'].includes(file.type)) {
            return t('imageFormatError', true)
        }
        const isLt5M = file.size / 1024 / 1024 < 5
        if (!isLt5M) {
            return t('imageMustSmallerThanFiveMb', true)
        }
        return ''
    }

    return { ...toRefs(state), uploadLoading, beforeUpload, checkImage }
}
