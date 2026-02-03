<template>
    <div
        class="w100% h100% overflow-auto"
        :class="prop.edit ? ' overflow-auto' : ' overflow-hidden'"
        ref="rootElement"
        @click.stop="clickEventData"
    >
        <div
            class="w100%"
            :class="prop.edit ? 'flex items-center justify-center flex-col' : 'h100%'"
        >
            <!-- 编辑场景显示宽高 -->
            <div v-if="prop.edit" class="flex m-t-8px">
                <p class="flex items-center m-r-20px">
                    <span class="m-r-16px">{{ $t('width') }}</span>
                    <span
                        class="w-155px h-30px bg-[#F6F6F6] rounded-[6px] flex items-center p-l-12px text-12px text-[#868B91]"
                        >{{ prop.defaultRect?.width }}</span
                    >
                </p>
                <p class="flex items-center">
                    <span class="m-r-16px">{{ $t('height') }}</span>
                    <span
                        class="w-155px h-30px bg-[#F6F6F6] rounded-[6px] flex items-center p-l-12px text-12px text-[#868B91]"
                        >{{ prop.defaultRect?.height }}</span
                    >
                </p>
            </div>
            <div class="relative bg-#F6F6F6" :style="bgStyle()" ref="img_text_box">
                <template
                    v-for="(item, index) in prop?.ImgTextOptions?.img_text_config?.filter(
                        ele => ele.isShow
                    ) ?? []"
                    :key="index"
                >
                    <el-image
                        v-if="
                            ['img', 'imgAndText'].includes(item.type) &&
                            findShowImg(findTypeConfig('img', item.styleList), item)
                        "
                        :key="index + 'img'"
                        :style="imgStyle(findTypeConfig('img', item.styleList))"
                        fit="fill"
                        :src="findShowImg(findTypeConfig('img', item.styleList), item)"
                    >
                        <template #placeholder>
                            <div></div>
                        </template>
                    </el-image>
                    <p
                        v-if="['imgAndText', 'text'].includes(item.type)"
                        :key="index + 'text'"
                        class="m-b-0 absolute whitespace-pre"
                        :style="textStyle(findTypeConfig('text', item.styleList), item)"
                    >
                        {{ findShowText(findTypeConfig('text', item.styleList), item) }}
                    </p>
                </template>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import {
    PanelClickEventItemType,
    PanelClickEventTypeEnum
} from '@/dashboards-components/PanelEvent/helper/types'
import { commonWarningFormat, ImgAndText_IconSize } from '@/wc-vue-chart-attribute/components/table-defines'
import { MQTT_Key } from '@/lib/common'
import { IMG_URL_TYPE_CONSTANT, ImgTextOptionsType } from '@/types'
import { ElImage } from 'element-plus'
import { cloneDeep } from 'lodash-es'
import { onMounted, ref } from 'vue'
import { useClickEvent } from '@/dashboards-components/PanelEvent/helper/useClickEvent.ts'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()
import { calculateScale } from './common'
const { togglePanelShowOrHide, clickIOTControlEvent, clickDataSoureontrolEvent } = useClickEvent()
interface Props {
    ImgTextOptions?: ImgTextOptionsType
    edit: boolean
    dataViewList: any[]
    defaultRect: {
        width: number
        height: number
    }
    mqttEncoder?: string
    panelId: string
    clickEventList?: PanelClickEventItemType[]
}
const prop = defineProps<Props>()
function getTextDimensions(text, styles = {}, maxWidth = null) {
    // 默认样式
    const defaultStyles = {
        fontSize: '16px',
        fontFamily: '',
        fontWeight: 'normal', // 正常字重
        lineHeight: 'normal',
        whiteSpace: 'pre',
        wordBreak: 'break-word'
    }

    // 合并用户样式与默认样式
    const computedStyles = { ...defaultStyles, ...styles }

    // 创建隐藏的 div 元素
    const div = document.createElement('div')

    // 设置文本内容（处理换行符）
    div.textContent = text

    // 应用字体样式
    div.style.fontSize = computedStyles.fontSize
    div.style.fontFamily = computedStyles.fontFamily
    div.style.fontWeight = computedStyles.fontWeight // 支持加粗设置
    div.style.lineHeight = computedStyles.lineHeight
    div.style.whiteSpace = computedStyles.whiteSpace
    div.style.wordBreak = computedStyles.wordBreak

    // 设置最大宽度
    if (maxWidth) {
        div.style.maxWidth = `${maxWidth}px`
    }

    // 隐藏元素但保持可测量
    div.style.position = 'absolute'
    div.style.left = '-9999px'
    div.style.top = '-9999px'
    div.style.visibility = 'hidden'
    div.style.padding = '0' // 移除内边距影响
    div.style.margin = '0' // 移除外边距影响

    // 添加到文档
    document.body.appendChild(div)

    // 获取尺寸
    const width = div.offsetWidth
    const height = div.offsetHeight

    // 清理
    document.body.removeChild(div)

    return { width, height }
}
const editBoxSize = () => ({
    width: prop.defaultRect.width * scaleZoom.value,
    height: prop.defaultRect.height * scaleZoom.value
})
const img_text_box = ref()
const commonJustification = (config, { width, height }) => {
    let left = 0
    let top = 0
    const justified = config.justified ?? 'left'
    const alignUpAndDown = config.alignUpAndDown ?? 'top'
    const boxWidth = prop.edit ? editBoxSize().width : (img_text_box.value?.clientWidth ?? 0)
    const boxHeight = prop.edit ? editBoxSize().height : (img_text_box.value?.clientHeight ?? 0)
    switch (justified) {
        case 'center':
            left = boxWidth / 2 - width / 2
            break
        case 'left':
            left = 0
            break
        case 'right':
            left = boxWidth - width
            break
    }
    switch (alignUpAndDown) {
        case 'center':
            top = boxHeight / 2 - height / 2
            break
        case 'top':
            top = 0
            break
        case 'bot':
            top = boxHeight - height
            break
    }
    left = left + (config.left ?? 0) - (config.right ?? 0)
    top = top + (config.top ?? 0) - (config.bot ?? 0)
    return {
        left: `${left}px`,
        top: `${top}px`
    }
}
const bgStyle = () => {
    const backgroundSizeObj = {
        fill: '100% 100%',
        none: 'unset',
        cover: 'cover',
        contain: 'contain'
    }
    let baseStyle: {
        backgroundImage?: string
        backgroundColor?: string
        backgroundSize?: string
        backgroundPosition?: string
        backgroundRepeat?: string
    } = {}
    if (prop?.ImgTextOptions?.bg_config && !prop.ImgTextOptions?.bg_config?.bgHide) {
        baseStyle = {
            backgroundImage: prop.ImgTextOptions?.bg_config?.url
                ? `url(${prop.ImgTextOptions?.bg_config?.url})`
                : '',
            backgroundColor:
                prop.ImgTextOptions.bg_config.bgColor ?? (prop.edit ? '#F6F6F6' : 'transparent'),
            backgroundSize: backgroundSizeObj[prop.ImgTextOptions?.bg_config?.layout],
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
        }
        if (prop?.ImgTextOptions?.bg_config.bgAlert) {
            prop?.ImgTextOptions?.bg_config.bgAlertList.forEach(ele => {
                const alertObj = alertFormat({
                    ...ele,
                    alertSetting: true
                })
                // 警报背景色
                baseStyle.backgroundColor = alertObj?.color ?? baseStyle.backgroundColor
                // 警报背景图
                baseStyle.backgroundImage = alertObj?.img
                    ? `url(${alertObj?.img})`
                    : baseStyle.backgroundImage
            })
        }
    }

    return {
        width: prop.edit ? `${editBoxSize().width}px` : '100%',
        height: prop.edit ? `${editBoxSize().height}px` : '100%',
        ...baseStyle
    }
}
const findValue = dataSoure => {
    if (!dataSoure) {
        return null
    }
    let val = ''
    if (prop.mqttEncoder) {
        val = cloneDeep(prop.dataViewList).reverse()?.[0]?.[dataSoure] ?? ''
    } else {
        const uuid = dataSoure.split('/')?.[0]
        const key = dataSoure.split('/')?.[1]
        val =
            cloneDeep(prop.dataViewList)
                .reverse()
                .find(ele => ele?.[MQTT_Key] === uuid)?.[key] ?? ''
    }
    return val
}
const alertFormat = ({ alertList, alertSetting, dataSoure }): any => {
    let alertObj = {}
    if (dataSoure && alertSetting) {
        alertObj = commonWarningFormat(alertList, findValue(dataSoure))
    }
    return alertObj
}
const textStyle = (textStyleConfig, item) => {
    let text = textStyleConfig.text
    const fontStyle = {
        fontSize: `${textStyleConfig.fontSize}px`,
        lineHeight: `${textStyleConfig.fontSize}px`,
        fontFamily: textStyleConfig.fontFamily || 'auto',
        fontWeight: textStyleConfig.fontWeight ? 'bold' : 'normal'
    }
    const baseStyle = {
        color: textStyleConfig.textColor,
        transform: `rotate(${textStyleConfig.textAngle}deg)`
    }
    text = mergeText(textStyleConfig, item)
    const alertObj = alertFormat(item)
    if (Object.keys(alertObj).length) {
        baseStyle.color = alertObj?.color ?? baseStyle.color
        text = alertObj?.title || text
    }
    // 位置沿用之前的位置所以用原本的文字
    const dimensions = getTextDimensions(text, fontStyle)
    return {
        ...commonJustification(textStyleConfig, dimensions),
        ...fontStyle,
        ...baseStyle
    }
}
const imgStyle = imgStyleConfig => {
    return {
        ...commonJustification(imgStyleConfig, {
            width: imgStyleConfig.iconWidth,
            height: imgStyleConfig.iconHeight
        }),
        position: 'absolute',
        'background-color': 'transparent',
        width: `${imgStyleConfig.iconWidth ?? ImgAndText_IconSize}px`,
        height: `${imgStyleConfig.iconHeight ?? ImgAndText_IconSize}px`
    }
}
// 合并找到的数据和传入的text
const mergeText = (textStyleConfig, item) => {
    let text = textStyleConfig.text
    if (textStyleConfig.displayData && findValue(item.dataSoure)) {
        text = `${findValue(item.dataSoure) ?? ''}${text}`
    }
    return text
}
// 找到加警报的text
const findShowText = (textStyleConfig, item) => {
    const text = mergeText(textStyleConfig, item)
    const alertObj = alertFormat(item)
    const alertText = alertObj?.title
    return alertText || text
}
const findShowImg = ({ url, urlType }, item) => {
    let formatUrl = url
    if (urlType === IMG_URL_TYPE_CONSTANT.dataSource) {
        formatUrl = String(findValue(url))
    }
    const alertObj = alertFormat(item)
    const alertImg = alertObj?.img
    return alertImg || formatUrl
}
const findTypeConfig = (type, list) => {
    return list.find(ele => ele.type === type)
}
const clickEventData = () => {
    if (prop.edit) {
        return
    }
    prop.clickEventList &&
        prop.clickEventList.forEach(element => {
            switch (element.type) {
                case 'panelShowHide':
                    togglePanelShowOrHide(element.showPanelList, element.hidePanelList, '')
                    break
                case 'iotControl':
                    clickIOTControlEvent(element.deviceList, element.instructionList)
                    break
                case PanelClickEventTypeEnum.DataControl:
                    clickDataSoureontrolEvent(element.dataSetList, element.dataSoure)
                    break
            }
        })
}
const scaleZoom = ref(1)
const rootElement = ref()
onMounted(async () => {
    setTimeout(() => {
        scaleZoom.value = calculateScale(
            {
                width: rootElement.value.clientWidth,
                height: rootElement.value.clientHeight - 50
            },
            prop.defaultRect
        )
    }, 500)
})
</script>
<style scoped lang="scss"></style>
