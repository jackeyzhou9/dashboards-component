<template>
    <div class="panel-config-form">
        <a-form-item
            :label="`${t('displayPanel', true)}`"
            name="showPanelList"
            :rules="
                addFormRule({
                    message: `${t('pleaseSelectThePanelToDisplay', true)}`,
                    required: false
                })
            "
        >
            <div class="flex-cs gap-[12px]">
                <PanelTreeSelect
                    v-model="formState.showPanelList"
                    :disabledList="formState.hidePanelList"
                    :placeholder="t('pleaseSelectThePanelToDisplay', true)"
                />
                <a-form-item-rest>
                    <a-checkbox v-model:checked="formState.unSelectHidePanel">{{
                        t('hideThePanelWhenDeselected', true)
                    }}</a-checkbox>
                </a-form-item-rest>
            </div>
        </a-form-item>
        <a-form-item
            :label="`${t('hidePanel', true)}`"
            name="hidePanelList"
            :rules="
                addFormRule({
                    message: `${t('pleaseSelectThePanelToHide', true)}`,
                    required: false
                })
            "
        >
            <PanelTreeSelect
                v-model="formState.hidePanelList"
                :disabledList="formState.showPanelList"
                :placeholder="t('pleaseSelectThePanelToHide', true)"
            />
        </a-form-item>
    </div>
</template>

<script setup lang="ts">
import { useI18n } from '@/toolkit/translate'
import { useFormContext } from './useFormContext'
import { addFormRule } from '../utils'
import PanelTreeSelect from '@/dashboards-components/BIMPanel/helper/PanelTreeSelect.vue'

const { t } = useI18n()
const { formState } = useFormContext()

defineProps({
    // 是否是中控面板内嵌的平面地图
    panelId: {
        type: String,
        default: ''
    }
})
</script>
