import { useI18n } from 'vue-i18n'

export default function useTranslate() {
    const { t } = useI18n()
    return {
        $t: t
    }
}
