<script setup lang="ts">
import colorPicker from '@/wc-vue-grid-style-sider/components/colorPicker.vue'
import { onMounted, ref, watch } from 'vue'
import { TextOptionsType, FontFamilyOptions } from '@/types'
import {
    ElCollapse,
    ElCollapseItem,
    ElInput,
    ElSelect,
    ElOption,
    ElInputNumber,
    ElSegmented
} from 'element-plus'
import useTranslate from '@/hook/useTranslate'
import baseItem from './general/baseItem.vue'
const { $t } = useTranslate()
interface Props {
    config?: string
}
const prop = defineProps<Props>()

interface Emits {
    (e: 'configChange', value: TextOptionsType): void
}
const emit = defineEmits<Emits>()
const configObj = ref<TextOptionsType>(
    JSON.parse(prop.config || 'null') ||
        ({
            text: '',
            style: {
                color: '',
                fontFamily: '',
                fontSize: 12,
                fontWeight: false,
                justifyContent: '',
                alignItems: ''
            }
        } as TextOptionsType)
)

const rootElement = ref()
const emitConfigChange = () => {
    emit('configChange', { ...configObj.value })
}
const activeName = ref(['panel'])
watch(
    () => prop.config,
    () => {
        setConfigObj()
    }
)
const setConfigObj = () => {
    configObj.value =
        JSON.parse(prop.config || 'null') ||
        ({
            text: '',
            style: {
                fontFamily: '',
                fontSize: 12,
                fontWeight: false,
                color: '',
                justifyContent: 'left',
                alignItems: 'start'
            }
        } as TextOptionsType)
    configObj.value.style.color = configObj.value.style.color || '#000'
    configObj.value.style.alignItems = configObj.value.style.alignItems || 'start'
    configObj.value.style.justifyContent = configObj.value.style.justifyContent || 'left'
}
const justificationList = ref([
    {
        value: 'left',
        label: $t('leftJustifying')
    },
    {
        value: 'center',
        label: $t('horizontallyCentered')
    },
    {
        value: 'right',
        label: $t('rightAlignment')
    }
])
const alignUpAndDownList = ref([
    {
        value: 'start',
        label: $t('topAlign')
    },
    {
        value: 'center',
        label: $t('verticallyCenter')
    },
    {
        value: 'end',
        label: $t('bottomAlignment')
    }
])
onMounted(() => {
    setConfigObj()
})
</script>
<template>
    <div class="text-options" ref="rootElement">
        <el-collapse v-model="activeName">
            <el-collapse-item :title="$t('textOptions')" name="panel">
                <baseItem titleKey="text">
                    <el-input
                        v-model="configObj.text"
                        :rows="3"
                        type="textarea"
                        :placeholder="$t('pleaseInput')"
                        @change="() => emitConfigChange()"
                    />
                </baseItem>
                <baseItem titleKey="color">
                    <colorPicker
                        v-model="configObj.style.color"
                        @change="() => emitConfigChange()"
                    />
                    <el-segmented
                        v-model="configObj.style.fontWeight"
                        style="margin-left: 20px"
                        :options="[
                            {
                                value: false,
                                label: $t('normal')
                            },
                            {
                                value: true,
                                label: $t('bold')
                            }
                        ]"
                        @change="emitConfigChange"
                    />
                </baseItem>
                <baseItem titleKey="font">
                    <div style="display: flex">
                        <el-select
                            v-model="configObj.style.fontFamily"
                            :placeholder="$t('font')"
                            style="flex: 2; margin-right: 20px"
                            @change="emitConfigChange"
                        >
                            <el-option
                                v-for="item in FontFamilyOptions"
                                :value="item"
                                :label="item"
                                :key="item"
                            />
                        </el-select>
                        <el-input-number
                            v-model="configObj.style.fontSize"
                            style="width: auto"
                            :min="1"
                            :max="100"
                            @change="emitConfigChange"
                            :placeholder="$t('size')"
                        />
                    </div>
                </baseItem>
                <baseItem titleKey="justified">
                    <el-segmented
                        v-model="configObj.style.justifyContent"
                        :options="justificationList"
                        @change="emitConfigChange"
                    />
                </baseItem>
                <baseItem titleKey="alignUpAndDown">
                    <el-segmented
                        v-model="configObj.style.alignItems"
                        :options="alignUpAndDownList"
                        @change="emitConfigChange"
                    />
                </baseItem>
            </el-collapse-item>
        </el-collapse>
    </div>
</template>
<style scoped></style>
