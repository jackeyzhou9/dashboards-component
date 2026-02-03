<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import {
    ElButton,
    ElForm,
    ElFormItem,
    ElColorPicker,
    ElInputNumber,
    ElSelect,
    ElOption,
    ElInput,
    ElRadioGroup,
    ElRadio
} from 'element-plus'
import '../public/element-plus/index.css'
import { borderStyleOptions } from './style'
import { GridItemStyleType, ActiveGridItemStyleType } from '@/types'
import { BaseInfoType } from './helpers/types'
// import { getZoneTree } from '../../lib/api'
const getZoneTree = async (params?: any) => ({ code: 0, data: [] }) // Stub for now
import { onErrorCaptured } from 'vue'
interface Props {
    defaultGridItemStyle?: string
    baseInfo?: string
    activeGridItemStyle?: string
    showActiveGridItemStyle?: string
    header?: string
    i18n: any
}
const prop = defineProps<Props>()
interface Emits {
    (e: 'defaultGridItemStyleChange', value: GridItemStyleType): void
    (e: 'activeGridStyleChange', value: ActiveGridItemStyleType): void
    (e: 'baseInfoChange', value: BaseInfoType): void
    (e: 'activeGridStyleCancel'): void
    (e: 'activeGridStyleSave'): void
}
onErrorCaptured(err => {
    console.error('wc-vue-grid-style-sider', err)
})

const emit = defineEmits<Emits>()
const cascaderOptions = ref<any[]>([])
const booleanShowActiveGridItemStyle = ref<boolean>(eval(prop.showActiveGridItemStyle || 'false'))

// 基本信息
const baseInfoForm = ref<BaseInfoType>(
    JSON.parse(prop.baseInfo || 'null') || {
        name: '',
        describe: '',
        site: []
    }
)
const headerObj = ref(JSON.parse(prop.header || '{}'))
// default grid style
const defaultGridItemStyleForm = ref<GridItemStyleType>(
    JSON.parse(prop.defaultGridItemStyle || 'null') || {
        borderRadius: 0,
        borderWidth: 1,
        borderStyle: '',
        borderColor: '',
        titleColor: '',
        contentColor: '',
        disableScrollBars: false,
        width: 16,
        height: 9
    }
)
const currentActiveGridItemForm = ref<ActiveGridItemStyleType>(
    JSON.parse(prop.activeGridItemStyle || 'null') ||
        ({
            borderRadius: 0,
            borderWidth: 1,
            borderStyle: '',
            borderColor: '',
            titleColor: '',
            contentColor: '',
            isFloat: false
            // enbled: true
        } as ActiveGridItemStyleType)
)
const activeGridStyleSave = () => {
    emit('defaultGridItemStyleChange', { ...defaultGridItemStyleForm.value })
    emit('activeGridStyleSave')
}
const activeGridStyleCancel = () => {
    emit('activeGridStyleCancel')
}
// 基本信息事件
const handleBaseInfoChange = () => {
    emit('baseInfoChange', { ...baseInfoForm.value })
}
// default GridItem Style 事件
const handleDefaultGridItemStyleChange = () => {
    emit('defaultGridItemStyleChange', { ...defaultGridItemStyleForm.value })
}
// Active Grid Item 事件
const handleActiveGridItemStyleChange = () => {
    if (currentActiveGridItemForm.value) {
        emit('activeGridStyleChange', { ...currentActiveGridItemForm.value })
    }
}
// const cascaderProps = {
//     expandTrigger: 'hover' as const
// }
// 修改Color
const updateDefaultGridItemColor = (attr: string, color: string) => {
    ;(defaultGridItemStyleForm.value as any)[attr] = color
    if (color && attr === 'borderColor') {
        if (!defaultGridItemStyleForm.value.borderStyle)
            defaultGridItemStyleForm.value.borderStyle = 'solid'
        if (defaultGridItemStyleForm.value.borderWidth <= 0)
            defaultGridItemStyleForm.value.borderWidth = 1
    }
    handleDefaultGridItemStyleChange()
}
const updateActiveGridItemColor = (attr: string, color: string) => {
    if (currentActiveGridItemForm.value) {
        ;(currentActiveGridItemForm.value as any)[attr] = color
        if (color && attr === 'borderColor') {
            if (!currentActiveGridItemForm.value.borderStyle)
                currentActiveGridItemForm.value.borderStyle = 'solid'
            if (currentActiveGridItemForm.value.borderWidth <= 0)
                currentActiveGridItemForm.value.borderWidth = 1
        }
        handleActiveGridItemStyleChange()
    }
}
watch(
    () => prop.defaultGridItemStyle,
    () => {
        defaultGridItemStyleForm.value = JSON.parse(prop.defaultGridItemStyle || 'null') || {
            borderRadius: 0,
            borderWidth: 1,
            borderStyle: '',
            borderColor: '',
            titleColor: '',
            contentColor: '',
            disableScrollBars: false,
            width: 16,
            height: 9
        }
        defaultGridItemStyleForm.value.width = defaultGridItemStyleForm.value.width || 16
        defaultGridItemStyleForm.value.height = defaultGridItemStyleForm.value.height || 9
    }
)
watch(
    () => prop.activeGridItemStyle,
    () => {
        currentActiveGridItemForm.value = JSON.parse(prop.activeGridItemStyle || 'null') || null
    }
)
watch(
    () => prop.showActiveGridItemStyle,
    () => {
        booleanShowActiveGridItemStyle.value = eval(prop.showActiveGridItemStyle || 'false')
    }
)
watch(
    () => prop.header,
    () => {
        headerObj.value = JSON.parse(prop.header || '{}')
    }
)

/**
 * 转换成级联选择器需要的数据
 */
const convert2Cascader = (nodeList: any[]) => {
    nodeList.forEach(node => {
        node['value'] = node.id
        node['label'] = node.name
        if (node.children && node.children.length) {
            convert2Cascader(node.children)
        }
    })
}
onMounted(async () => {
    if (prop.activeGridItemStyle) {
        currentActiveGridItemForm.value = JSON.parse(prop.activeGridItemStyle || 'null') || {
            borderRadius: 0,
            borderWidth: 1,
            borderStyle: '',
            borderColor: '',
            titleColor: '',
            contentColor: '',
            active: false,
            isFloat: false
        }
    }
    if (prop.defaultGridItemStyle) {
        defaultGridItemStyleForm.value = JSON.parse(prop.defaultGridItemStyle || 'null') || {
            borderRadius: 0,
            borderWidth: 1,
            borderStyle: '',
            borderColor: '',
            titleColor: '',
            contentColor: '',
            disableScrollBars: false,
            width: 16,
            height: 9
        }
    }
    defaultGridItemStyleForm.value.width = defaultGridItemStyleForm.value.width || 16
    defaultGridItemStyleForm.value.height = defaultGridItemStyleForm.value.height || 9
    if (defaultGridItemStyleForm.value.disableScrollBars === undefined) {
        defaultGridItemStyleForm.value.disableScrollBars = false
    }
    booleanShowActiveGridItemStyle.value = eval(prop.showActiveGridItemStyle || 'false')
    headerObj.value = JSON.parse(prop.header || '{}')
    const result: any = await getZoneTree(headerObj.value)
    const tree = [result]
    convert2Cascader(tree)
    cascaderOptions.value = tree
})
</script>

<template>
    <!-- 基本信息 -->
    <div class="grid-style" v-bind="$attrs">
        <div class="head">
            <b>{{ prop?.i18n?.t('basicInformation', true) }}</b>
        </div>
        <div class="content">
            <el-form class="base-form" :model="baseInfoForm">
                <el-form-item label="名称" prop="name">
                    <div class="box-flex">
                        <el-input
                            class="ctr-input"
                            v-model="baseInfoForm.name"
                            @change="handleBaseInfoChange"
                            placeholder="名称"
                        />
                        <span class="exp"></span>
                    </div>
                </el-form-item>
                <el-form-item label="描述" prop="describe">
                    <div class="box-flex">
                        <el-input
                            class="ctr-input"
                            :rows="2"
                            type="textarea"
                            v-model="baseInfoForm.describe"
                            @change="handleBaseInfoChange"
                            placeholder="描述"
                        />
                        <span class="exp"></span>
                    </div>
                </el-form-item>
            </el-form>
        </div>
    </div>
    <!-- 全局样式 -->
    <div class="grid-style" style="padding-top: 0px" v-bind="$attrs">
        <div class="head">
            <b>全局样式</b>
        </div>
        <div class="content">
            <el-form class="base-form" :model="defaultGridItemStyleForm">
                <el-form-item label="边框样式" prop="borderStyle">
                    <div class="box-flex">
                        <el-select
                            placeholder="边框样式"
                            class="ctr-input"
                            v-model="defaultGridItemStyleForm.borderStyle"
                            @change="handleDefaultGridItemStyleChange"
                        >
                            <el-option
                                v-for="item in borderStyleOptions"
                                :key="item.value"
                                :label="item.label"
                                :value="item.value"
                            />
                        </el-select>
                        <span class="exp"></span>
                    </div>
                </el-form-item>
                <div class="box-flex">
                    <el-form-item label="边框宽度" prop="borderWidth">
                        <el-input-number
                            class="ctr-number"
                            v-model="defaultGridItemStyleForm.borderWidth"
                            @change="handleDefaultGridItemStyleChange"
                            :min="0"
                            :max="20"
                        />
                    </el-form-item>
                    <el-form-item label="边框角度" prop="borderRadius">
                        <el-input-number
                            class="ctr-number"
                            v-model="defaultGridItemStyleForm.borderRadius"
                            @change="handleDefaultGridItemStyleChange"
                            :min="0"
                            :max="20"
                        />
                    </el-form-item>
                </div>

                <el-form-item label="边框颜色" prop="borderColor">
                    <div class="box-flex">
                        <el-color-picker
                            v-model="defaultGridItemStyleForm.borderColor"
                            @change="handleDefaultGridItemStyleChange"
                        />
                        <div class="color-list">
                            <div
                                class="color-el transparent"
                                @click="() => updateDefaultGridItemColor('borderColor', '')"
                            ></div>
                            <div
                                class="color-el color1"
                                @click="() => updateDefaultGridItemColor('borderColor', '#ebebeb')"
                            ></div>
                            <div
                                class="color-el color2"
                                @click="() => updateDefaultGridItemColor('borderColor', '#c4c4c4')"
                            ></div>
                            <div
                                class="color-el color3"
                                @click="() => updateDefaultGridItemColor('borderColor', '#a2a2a2')"
                            ></div>
                            <div
                                class="color-el color4"
                                @click="() => updateDefaultGridItemColor('borderColor', '#8b8b8b')"
                            ></div>
                        </div>
                    </div>
                </el-form-item>

                <el-form-item label="标题栏颜色" prop="titleColor">
                    <div class="box-flex">
                        <el-color-picker
                            v-model="defaultGridItemStyleForm.titleColor"
                            @change="handleDefaultGridItemStyleChange"
                        />
                        <div class="color-list">
                            <div
                                class="color-el transparent"
                                @click="() => updateDefaultGridItemColor('titleColor', '')"
                            ></div>
                            <div
                                class="color-el color1"
                                @click="() => updateDefaultGridItemColor('titleColor', '#ebebeb')"
                            ></div>
                            <div
                                class="color-el color2"
                                @click="() => updateDefaultGridItemColor('titleColor', '#c4c4c4')"
                            ></div>
                            <div
                                class="color-el color3"
                                @click="() => updateDefaultGridItemColor('titleColor', '#a2a2a2')"
                            ></div>
                            <div
                                class="color-el color4"
                                @click="() => updateDefaultGridItemColor('titleColor', '#8b8b8b')"
                            ></div>
                        </div>
                    </div>
                </el-form-item>
                <el-form-item label="内容区颜色" prop="contentColor">
                    <div class="box-flex">
                        <el-color-picker
                            v-model="defaultGridItemStyleForm.contentColor"
                            @change="handleDefaultGridItemStyleChange"
                        />
                        <div class="color-list">
                            <div
                                class="color-el transparent"
                                @click="() => updateDefaultGridItemColor('contentColor', '')"
                            ></div>
                            <div
                                class="color-el color1"
                                @click="() => updateDefaultGridItemColor('contentColor', '#ebebeb')"
                            ></div>
                            <div
                                class="color-el color2"
                                @click="() => updateDefaultGridItemColor('contentColor', '#c4c4c4')"
                            ></div>
                            <div
                                class="color-el color3"
                                @click="() => updateDefaultGridItemColor('contentColor', '#a2a2a2')"
                            ></div>
                            <div
                                class="color-el color4"
                                @click="() => updateDefaultGridItemColor('contentColor', '#8b8b8b')"
                            ></div>
                        </div>
                    </div>
                </el-form-item>
                <el-form-item label="面板样式" prop="name">
                    <div class="box-flex">
                        <el-radio-group
                            v-model="defaultGridItemStyleForm.disableScrollBars"
                            @change="handleDefaultGridItemStyleChange"
                        >
                            <el-radio :value="false" size="large">可以滚动</el-radio
                            ><!--disableScrollBars=true是禁止滚动-->
                            <el-radio :value="true" size="large">不可以滚动</el-radio
                            ><!--disableScrollBars=false是不禁止滚动-->
                        </el-radio-group>
                        <span class="exp"></span>
                    </div>
                </el-form-item>
                <el-form-item
                    label="面板比例"
                    prop="width"
                    v-if="defaultGridItemStyleForm.disableScrollBars"
                >
                    <div class="box-flex">
                        <el-input-number
                            v-model="defaultGridItemStyleForm.width"
                            :min="1"
                            :max="9999"
                            :controls="false"
                            @change="handleDefaultGridItemStyleChange"
                            style="width: 65px"
                        />
                        <span style="margin: 0 10px">:</span>
                        <el-input-number
                            v-model="defaultGridItemStyleForm.height"
                            :min="1"
                            :max="9999"
                            @change="handleDefaultGridItemStyleChange"
                            :controls="false"
                            style="width: 65px"
                        />
                        <span class="exp"></span>
                    </div>
                </el-form-item>
            </el-form>
        </div>
    </div>
    <!-- 单个板块 -->
    <div class="grid-style active-grid-item" :show="booleanShowActiveGridItemStyle" v-bind="$attrs">
        <div class="head">
            <b>仪表盘</b>
        </div>
        <div class="content">
            <el-form class="base-form" :model="currentActiveGridItemForm">
                <!-- <el-form-item label="边框状态" prop="name">
                    <div class="box-flex">
                        <el-radio-group
                            v-model="currentActiveGridItemForm.borderStyleVisible"
                            @change="handleActiveGridItemStyleChange"
                        >
                            <el-radio :label="false" size="large">隐藏</el-radio>
                            <el-radio :label="true" size="large">展示</el-radio>
                        </el-radio-group>
                        <span class="exp"></span>
                    </div>
                </el-form-item> -->
                <el-form-item label="边框样式" prop="borderStyle">
                    <div class="box-flex">
                        <el-select
                            placeholder="边框样式"
                            class="ctr-input"
                            v-model="currentActiveGridItemForm.borderStyle"
                            @change="handleActiveGridItemStyleChange"
                        >
                            <el-option
                                v-for="item in borderStyleOptions"
                                :key="item.value"
                                :label="item.label"
                                :value="item.value"
                            />
                        </el-select>
                        <span class="exp"></span>
                    </div>
                </el-form-item>
                <div class="box-flex">
                    <el-form-item label="边框宽度" prop="borderWidth">
                        <el-input-number
                            placeholder="边框宽度"
                            class="ctr-number"
                            v-model="currentActiveGridItemForm.borderWidth"
                            @change="handleActiveGridItemStyleChange"
                            :min="0"
                            :max="20"
                        />
                    </el-form-item>
                    <el-form-item label="边框角度" prop="borderRadius">
                        <el-input-number
                            placeholder="边框角度"
                            class="ctr-number"
                            v-model="currentActiveGridItemForm.borderRadius"
                            @change="handleActiveGridItemStyleChange"
                            :min="0"
                            :max="20"
                        />
                    </el-form-item>
                </div>

                <el-form-item label="边框颜色" prop="borderColor">
                    <div class="box-flex">
                        <el-color-picker
                            v-model="currentActiveGridItemForm.borderColor"
                            @change="handleActiveGridItemStyleChange"
                        />
                        <div class="color-list">
                            <div
                                class="color-el transparent"
                                @click="updateActiveGridItemColor('borderColor', '')"
                            ></div>
                            <div
                                class="color-el color1"
                                @click="updateActiveGridItemColor('borderColor', '#ebebeb')"
                            ></div>
                            <div
                                class="color-el color2"
                                @click="updateActiveGridItemColor('borderColor', '#c4c4c4')"
                            ></div>
                            <div
                                class="color-el color3"
                                @click="updateActiveGridItemColor('borderColor', '#a2a2a2')"
                            ></div>
                            <div
                                class="color-el color4"
                                @click="updateActiveGridItemColor('borderColor', '#8b8b8b')"
                            ></div>
                        </div>
                    </div>
                </el-form-item>
                <el-form-item label="标题栏状态" prop="name">
                    <div class="box-flex">
                        <el-radio-group
                            v-model="currentActiveGridItemForm.titleStyleVisible"
                            @change="handleActiveGridItemStyleChange"
                        >
                            <el-radio :value="false" size="large">隐藏</el-radio>
                            <el-radio :value="true" size="large">展示</el-radio>
                        </el-radio-group>
                        <span class="exp"></span>
                    </div>
                </el-form-item>
                <el-form-item label="标题栏颜色" prop="titleColor">
                    <div class="box-flex">
                        <el-color-picker
                            v-model="currentActiveGridItemForm.titleColor"
                            @change="handleActiveGridItemStyleChange"
                        />
                        <div class="color-list">
                            <div
                                class="color-el transparent"
                                @click="updateActiveGridItemColor('titleColor', '')"
                            ></div>
                            <div
                                class="color-el color1"
                                @click="updateActiveGridItemColor('titleColor', '#ebebeb')"
                            ></div>
                            <div
                                class="color-el color2"
                                @click="updateActiveGridItemColor('titleColor', '#c4c4c4')"
                            ></div>
                            <div
                                class="color-el color3"
                                @click="updateActiveGridItemColor('titleColor', '#a2a2a2')"
                            ></div>
                            <div
                                class="color-el color4"
                                @click="updateActiveGridItemColor('titleColor', '#8b8b8b')"
                            ></div>
                        </div>
                    </div>
                </el-form-item>
                <el-form-item label="内容区颜色" prop="contentColor">
                    <div class="box-flex">
                        <el-color-picker
                            v-model="currentActiveGridItemForm.contentColor"
                            @change="handleActiveGridItemStyleChange"
                        />
                        <div class="color-list">
                            <div
                                class="color-el transparent"
                                @click="updateActiveGridItemColor('contentColor', '')"
                            ></div>
                            <div
                                class="color-el color1"
                                @click="updateActiveGridItemColor('contentColor', '#ebebeb')"
                            ></div>
                            <div
                                class="color-el color2"
                                @click="updateActiveGridItemColor('contentColor', '#c4c4c4')"
                            ></div>
                            <div
                                class="color-el color3"
                                @click="updateActiveGridItemColor('contentColor', '#a2a2a2')"
                            ></div>
                            <div
                                class="color-el color4"
                                @click="updateActiveGridItemColor('contentColor', '#8b8b8b')"
                            ></div>
                        </div>
                    </div>
                </el-form-item>
                <el-form-item label="浮动布局" prop="isFloat">
                    <div class="box-flex">
                        <el-radio-group
                            v-model="currentActiveGridItemForm.isFloat"
                            @change="handleActiveGridItemStyleChange"
                        >
                            <el-radio :value="false" size="large">关闭</el-radio>
                            <el-radio :value="true" size="large">开启</el-radio>
                        </el-radio-group>
                        <span class="exp"></span>
                    </div>
                </el-form-item>
                <!-- <el-form-item label="启用" prop="enbled">
                    <div class="box-flex">
                        <el-switch
                            v-model="currentActiveGridItemForm.enbled"
                            @change="handleActiveGridItemStyleChange"
                        />
                        <span class="exp"></span>
                    </div>
                </el-form-item> -->
            </el-form>
            <div class="tool-btns">
                <el-button @click="activeGridStyleCancel">取消</el-button>
                <el-button type="primary" @click="activeGridStyleSave">保存</el-button>
            </div>
        </div>
    </div>
</template>
