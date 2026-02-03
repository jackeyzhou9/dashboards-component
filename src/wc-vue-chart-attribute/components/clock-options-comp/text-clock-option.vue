<template>
    <el-collapse v-model="activeName">
        <el-collapse-item :title="$t('basicConfiguration')" name="panel">
            <baseItem titleKey="timezoneSettings">
                <el-select
                    v-model="configObj.baseConfig.timeZone"
                    style="flex: 2; margin-right: 20px"
                    @change="emitConfigChange"
                >
                    <el-option
                        v-for="item in timeZoneOptions"
                        :value="item.value"
                        :label="item.label"
                        :key="item.value"
                    />
                </el-select>
            </baseItem>
            <baseItem titleKey="displayLanguage">
                <el-select
                    v-model="configObj.baseConfig.lang"
                    style="flex: 2; margin-right: 20px"
                    @change="emitConfigChange"
                >
                    <el-option
                        v-for="item in langeOptions"
                        :value="item.value"
                        :label="item.label"
                        :key="item.value"
                    />
                </el-select>
            </baseItem>

            <baseItem titleKey="timeFormat">
                <div class="flex items-center">
                    <el-input
                        v-model="configObj.baseConfig.dateFormat"
                        :placeholder="$t('pleaseEnterTheTimeFormat')"
                        type="textarea"
                        :autosize="{ minRows: 2, maxRows: 4 }"
                        style="flex: 2; margin-right: 20px"
                        @change="emitConfigChange"
                    />
                    <el-tooltip placement="left" effect="dark" popper-class="tooltip-table">
                        <i class="iconfont icon-bangzhu cursor-pointer"></i>
                        <template #content>
                            <div class="text-center mb-10px text-16px">
                                {{ $t('formatComparisonExample') }}
                            </div>
                            <div class="tooltip-table-content-wrapper">
                                <table class="tooltip-table-content">
                                    <thead>
                                        <tr>
                                            <th>{{ $t('placeholder') }}</th>
                                            <th>{{ $t('output') }}</th>
                                            <th>{{ $t('descption') }}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <template
                                            v-for="tooltip in dateFormatTooltip"
                                            :key="tooltip.placeholder"
                                        >
                                            <tr>
                                                <td>{{ tooltip.placeholder }}</td>
                                                <td>{{ tooltip.output }}</td>
                                                <td>{{ tooltip.desc }}</td>
                                            </tr>
                                        </template>
                                    </tbody>
                                </table>
                            </div>
                        </template>
                    </el-tooltip>
                </div>
            </baseItem>
        </el-collapse-item>

        <el-collapse-item :title="$t('clockStyleConfiguration')" name="style">
            <div class="config-item mb-10px">
                <baseItem titleKey="fontSize">
                    <el-input-number
                        controlsPosition="right"
                        v-model="configObj.styleConfig.fontSize"
                        @change="emitConfigChange"
                    ></el-input-number>
                </baseItem>
                <baseItem titleKey="color">
                    <colorPicker
                        v-model="configObj.styleConfig.fontColor"
                        @change="emitConfigChange"
                    />
                </baseItem>
                <div class="flex items-end">
                    <baseItem titleKey="">
                        <BoldBtn
                            :defaultValue="configObj.styleConfig.fontWeight"
                            @changeStyleConfig="fontWeightChange"
                        />
                    </baseItem>
                </div>
            </div>
            <div class="overflow-auto pb-10px">
                <Alignment
                    :defaultConfig="configObj.styleConfig.alignItems"
                    :hideTitle="true"
                    @configChange="onAlignConfigChange"
                />
            </div>
        </el-collapse-item>
    </el-collapse>
</template>

<style scoped>
.config-item {
    display: flex;
    gap: 20px;
}
</style>

<script setup lang="ts">
import colorPicker from '@/wc-vue-grid-style-sider/components/colorPicker.vue'
import BoldBtn from '@/wc-vue-chart-data-source/components/ctrCompSetStyle/styleComp/comp/boldBtn.vue'
import { onMounted, ref, watch } from 'vue'
import { ClockTextConfig } from '@/types'
import {
    ElCollapse,
    ElCollapseItem,
    ElInput,
    ElSelect,
    ElOption,
    ElInputNumber
} from 'element-plus'
import useTranslate from '@/hook/useTranslate'
import baseItem from './../general/baseItem.vue'
import Alignment from './../imgTextOptions/alignment.vue'
import { cloneDeep } from 'lodash'
import { DATE_FORMAT_TOOLTIP, TimeZoneList } from '@/adapters/package-shared'
const { $t } = useTranslate()
interface Props {
    textConfig?: ClockTextConfig
}
const prop = defineProps<Props>()

interface Emits {
    (e: 'textConfigChange', value: ClockTextConfig): void
}
const emit = defineEmits<Emits>()
const configObj = ref<ClockTextConfig>(prop.textConfig)

const emitConfigChange = () => {
    emit('textConfigChange', cloneDeep(configObj.value))
}
const activeName = ref(['panel', 'style'])

/**
 * 时区设置
 */
const timeZoneOptions = TimeZoneList.map(tz => {
    const lang = localStorage.getItem('fusquare:locale') || 'en'
    return {
        value: tz.id,
        label: tz[lang]
    }
})

const dateFormatTooltip = DATE_FORMAT_TOOLTIP.map(item => {
    const lang = localStorage.getItem('fusquare:locale') || 'en'
    return {
        placeholder: item.placeholder,
        output: item.output,
        desc: item.desc[lang]
    }
})

/**
 * 语言选项
 */
const langeOptions = [
    {
        label: '简体中文',
        value: 'zh-cn'
    },
    {
        label: '繁體中文',
        value: 'zh-tw'
    },
    {
        label: 'English',
        value: 'en'
    }
]

watch(
    () => prop.textConfig,
    newVal => {
        configObj.value = newVal
    }
)
/**
 * 加粗变化
 * @param val
 */
function fontWeightChange(val) {
    configObj.value.styleConfig.fontWeight = val
    emitConfigChange()
}

/**
 * 对齐方式变化
 * @param val
 */
function onAlignConfigChange(val) {
    const {
        alignUpAndDown = 'top',
        justified = 'left',
        left = 0,
        right = 0,
        top = 0,
        bot = 0
    } = val
    configObj.value.styleConfig.alignItems = {
        alignUpAndDown,
        justified,
        left,
        right,
        top,
        bot
    }
    emitConfigChange()
}

onMounted(() => {})
</script>

<style scoped>
/* tooltip 容器 */
.tooltip-table {
    padding: 0 !important;
}

/* 表格样式 */
.tooltip-table-content {
    border-collapse: collapse;
    font-size: 12px;
    max-width: 600px; /* 防止过长撑爆 */
    width: auto; /* 关键：根据内容撑开 */
}
/* 限制高度，超出显示滚动条 */
.tooltip-table-content-wrapper {
    max-height: 800px;
    overflow: auto;
    /* 保持表格宽度根据内容扩展，同时允许横向滚动 */
    display: block;
    -webkit-overflow-scrolling: touch;
}

.tooltip-table-content th,
.tooltip-table-content td {
    border: 1px solid #ebeef5;
    padding: 6px 10px;
    text-align: left;
    white-space: nowrap; /* 不换行，保持紧凑 */
}

.tooltip-table-content th {
    /* background-color: #f5f7fa; */
    font-weight: 600;
    /* color: #606266; */
}
</style>
