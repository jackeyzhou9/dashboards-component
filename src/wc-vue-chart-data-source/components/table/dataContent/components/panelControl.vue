<template>
    <el-form-item :label="$t('displayPanel')">
        <PanelTreeSelect
            v-model="showPanelList"
            :panelId="panelId"
            :disabledList="hidePanelList"
            class="w-210px"
            :placeholder="$t('pleaseSelectThePanelToDisplay')"
        />
    </el-form-item>
    <el-form-item :label="$t('hidePanel')">
        <PanelTreeSelect
            v-model="hidePanelList"
            :panelId="panelId"
            :disabledList="hidePanelList"
            class="w-210px"
            :placeholder="$t('pleaseSelectThePanelToDisplay')"
        />
    </el-form-item>
</template>

<script setup lang="ts">
import { ElFormItem } from 'element-plus'
import { ref, watch } from 'vue'
import useTranslate from '@/hook/useTranslate'
import PanelTreeSelect from '@/dashboards-components/BIMPanel/helper/PanelTreeSelect.vue'
const { $t } = useTranslate()
interface Props {
    panelId?: string
    defaultShowPanelList?: any[]
    defaultHidePanelList?: any[]
}
const prop = defineProps<Props>()
const showPanelList = ref(prop.defaultShowPanelList ?? [])
const hidePanelList = ref(prop.defaultHidePanelList ?? [])
interface Emits {
    (e: 'changeConfig', value: any): void
}
const emit = defineEmits<Emits>()
watch(
    () => [showPanelList.value, hidePanelList.value],
    () => {
        changeConfig()
    }
)
const changeConfig = () => {
    emit('changeConfig', {
        showPanelList: showPanelList.value,
        hidePanelList: hidePanelList.value
    })
}
</script>
<style scoped lang="scss">
.w-210px {
    width: 210px !important;
}
</style>
