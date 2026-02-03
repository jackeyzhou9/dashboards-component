<script setup lang="ts">
import { onMounted, ref, watch, onUnmounted, nextTick, computed } from 'vue'
import {
    ControllerOptionsType,
    ObjectType,
    ObjectSourceType,
    max_width,
    max_height,
    DataTransferType,
    GroupInstructionType
} from '@/types'
import { Canvas, FabricImage } from 'fabric'
import * as fabric from 'fabric'
import { sendCommand } from '@/lib/api'
import { generateRandomUID } from '@/lib/common'
import { deviceComponent } from './ctrComponent'
import { updateTemperatureControl } from './control-device/temperatureControl'
import { updateSegmenterControl } from './control-device/segmenterControl2'
import { setAllLevelsSelected } from './control-device/levelControl'
import { updateSliderControl } from './control-device/sliderControl'
import { updateSwitchStringControl } from './control-device/switchStringControl'
import { updateBooleanSwitch } from './control-device/switchBooleanControl'
import { formatTime, roundToDecimals, updateDeviceStatus } from './lib/util'
import initAligningGuidelines from './lib/aligning_guidelines'
import { textComponent } from './textComponent'
import { ElInputNumber, ElButton } from 'element-plus'
import useTranslate from '@/hook/useTranslate'
import { getMQTTClient } from '@/stubs'
import { updateMaskContrSilder1 } from './control-device/contrSlider1'
import { renderComp } from './preview-comp/renderPreviewComp'
import { updateTimeFunc } from './status-device/updateTime'
import { cloneDeep } from 'lodash-es'
interface Props {
    dashboardId: number | string
    class: string
    defaultRect: {
        width: number
        height: number
    }
    ControllerOptions?: ControllerOptionsType
    edit?: boolean
    header?: any
    valueMap?: {
        [key: string]: any
    }
    dataChangeType?: 'default' | 'moving' | 'scaling'
    ratioPlan: number
}
const { $t } = useTranslate()
const prop = defineProps<Props>()
interface Emits {
    (e: 'configChange', value: ControllerOptionsType): void
    (e: 'dataChange', value: 'default' | 'moving' | 'scaling')
}
const canvansWidth = ref<number>(prop.ControllerOptions?.width || 0)
const canvansHeight = ref<number>(prop.ControllerOptions?.height || 0)

const defaultSize = computed(() => {
    return prop.defaultRect
})
const curControllerOptions = ref<ControllerOptionsType>({
    width: prop.ControllerOptions?.width || 0,
    height: prop.ControllerOptions?.height || 0,
    isDefaultRect: prop.ControllerOptions?.isDefaultRect || false,
    ObjectList: prop.ControllerOptions?.ObjectList || [],
    ObjectSourceList: prop.ControllerOptions?.ObjectSourceList || [],
    GroupInstructions: prop.ControllerOptions?.GroupInstructions || [],
    zoom: prop.ControllerOptions?.zoom || 1
})

const emit = defineEmits<Emits>()
const canvasElement = ref<HTMLCanvasElement>()
const controller = ref<HTMLDivElement>()
let canvas: any // fabric生成的对像
const style = ref<any>({})
const ImageIdDataSet: { [key: string]: any } = {} // 存储图片【id】(fabric.Image.fromURL)
const ObjectIdDataSet: { [key: string]: any } = {}
// const ImageUrlDataSet: { [key: string]: any } = {} //存储图片【url】(fabric.Image.fromURL)
const currentActiveObject = ref<any>({})
const ratio = computed(() => roundToDecimals((prop.ratioPlan || 1) + window.devicePixelRatio))
// 数据变化的类型  只有默认的时候才触发重新渲染  组件移动或者缩放的时候 只改变数据不重新渲染
const dataChangeType = computed<'default' | 'moving' | 'scaling'>(
    () => prop.dataChangeType || 'default'
)

/**
 * canvas dom 的 宽高
 */
const domStyle = ref({
    width: 0,
    height: 0
})
// 设置Size
const setCanvasSize = () => {
    const finalRatio = curControllerOptions.value.zoom + ratio.value
    const width: number = prop.ControllerOptions?.width || defaultSize.value.width
    const height: number = prop.ControllerOptions?.height || defaultSize.value.height
    canvansWidth.value = width
    canvansHeight.value = height
    changeCanvasSize()
    let zoomWidth = width
    let zoomHeight = height
    if (!prop.edit) {
        zoomWidth = width * finalRatio
        zoomHeight = height * finalRatio
    }
    canvas?.setWidth(zoomWidth)
    canvas?.setHeight(zoomHeight)
    const canvasContainer = controller.value?.querySelectorAll(
        '.canvas-container,.lower-canvas,.upper-canvas'
    )
    canvasContainer?.forEach((item: any) => {
        item.style.width = `${zoomWidth}px`
        item.style.height = `${zoomHeight}px`
    })
}
// 缩放
const setZoom = () => {
    if (prop.edit) return
    const finalRatio = curControllerOptions.value.zoom + ratio.value
    const width: number = Number(prop.ControllerOptions?.width || max_width) * finalRatio
    const height: number = Number(prop.ControllerOptions?.height || max_height) * finalRatio
    if (!controller.value) return
    let zoom = 1
    // const rect = controller.value.getBoundingClientRect()
    const rect = {
        width: domStyle.value.width,
        height: domStyle.value.height
    }
    if (rect.width === 0 || rect.height === 0 || (rect.width > width && rect.height > height)) {
        zoom = 1
    } else {
        if (rect.width < width || rect.height < height) {
            if (rect.width / width < rect.height / height) {
                zoom = rect.width / width
            } else {
                zoom = rect.height / height
            }
        }
    }
    const canvasContainer = controller.value.querySelectorAll(
        '.canvas-container,.lower-canvas,.upper-canvas'
    )
    canvasContainer.forEach((item: any) => {
        item.style.width = `${width * zoom}px`
        item.style.height = `${height * zoom}px`
    })
}

/**
 * 通过ID获取Image
 */
const getImageObject = (id: string): Promise<any> => {
    return new Promise(resolve => {
        if (!ImageIdDataSet[id]) {
            const img: ObjectType | undefined = findImage(id)
            if (img) {
                loadImageUrl(img.url).then(imgObject => {
                    ImageIdDataSet[id] = imgObject
                    resolve(ImageIdDataSet[id])
                })
            }
        } else {
            resolve(ImageIdDataSet[id])
        }
    })
}
// 获取图片通过 url
const getImageObjectByUrl = (url: string): Promise<any> => {
    return new Promise(resolve => {
        loadImageUrl(url).then(imgObject => {
            resolve(imgObject)
        })
    })
}
// Object绑定事件
const bindEvent = (obj: any) => {
    obj.onSelect = () => {
        currentActiveObject.value = obj
        if (prop.ControllerOptions) {
            const options: ControllerOptionsType = { ...prop.ControllerOptions }
            options.ObjectActiveId = obj.id
            emit('configChange', options)
            emit('dataChange', 'default')
        }
        canvas.renderAll()
    }
    obj.onDeselect = () => {
        currentActiveObject.value = null
        if (prop.ControllerOptions) {
            const options: ControllerOptionsType = { ...prop.ControllerOptions }
            options.ObjectActiveId = ''
            emit('configChange', options)
            emit('dataChange', 'default')
        }
        obj.set({ opacity: 1 })
        canvas.renderAll()
    }
}
const unBindEvent = (obj: any) => {
    obj.onSelect = () => {}
    obj.onDeselect = () => {}
}
/**
 * 查找Image
 * */
const findImage = (id: string): ObjectType | undefined => {
    let img: ObjectType | undefined
    if (id === prop.ControllerOptions?.background?.id) {
        img = prop.ControllerOptions.background
    } else {
        img = prop.ControllerOptions?.ObjectList?.find(img => img.id === id)
    }
    return img
}

// 加载Object
const loadObject = async () => {
    const objs: any[] = canvas.getObjects()
    objs.forEach(obj => unBindEvent(obj))
    canvas.clear()
    const controllerObjectList: ObjectType[] =
        cloneDeep(curControllerOptions.value.ObjectList) || []
    const len = controllerObjectList.length
    for (let index = 0; index < len; index++) {
        const element = controllerObjectList[index]
        const name: any = element.name
        // const componentName = element.component
        const self: any = {
            edit: prop.edit,
            ControllerOptions: prop.ControllerOptions,
            bindEvent: bindEvent,
            canvas: canvas,
            getImageObject: getImageObject,
            getImageObjectByUrl: getImageObjectByUrl,
            loadImageUrl: loadImageUrl,
            sendInstruct: sendInstruct,
            hasInstructions: hasInstructions,
            valueMap: prop.valueMap,
            zoom: prop.edit ? 1 : curControllerOptions.value.zoom + ratio.value
        }
        // 是否是编辑页
        if (prop.edit) {
            // 如果是编辑页 就直接渲染图片,否则 画组件
            const objid = element.id
            const object = await renderComp(element, self)
            ObjectIdDataSet[objid] = object
        } else {
            if (name === 'text') {
                textComponent(element, self)
                continue
            } else {
                // 常用控制组件
                await deviceComponent(element, self, prop.header, prop.dashboardId)
                continue
            }
        }
    }

    if (prop.edit) {
        if (prop.ControllerOptions?.ObjectActiveId) {
            const activeObj = canvas
                .getObjects()
                .find(o => o.id === prop.ControllerOptions?.ObjectActiveId)
            if (activeObj) {
                canvas.setActiveObject(activeObj)
            }
        }

        prop.ControllerOptions?.ObjectList.forEach(obj => {
            const currentObj = canvas.getObjects().find(item => item.id === obj.id)
            if (currentObj) {
                bindEvent(currentObj)
            }
        })
    }
    canvas.requestRenderAll()
    // 保证在所有的组件渲染完成之后 初始化 mqtt 事件
    initMqtt()
}

// 移除或注释掉原有的 watch
// watch(
//     () => prop.ControllerOptions,
//     () => {
//         if (prop.ControllerOptions) {
//             curControllerOptions.value.width = prop.ControllerOptions.width
//             curControllerOptions.value.height = prop.ControllerOptions.height
//             curControllerOptions.value.background = prop.ControllerOptions.background
//             curControllerOptions.value.ObjectList = prop.ControllerOptions.ObjectList
//             console.log(123)
//             initObject()
//             curControllerOptions.value.GroupInstructions = prop.ControllerOptions.GroupInstructions
//             curControllerOptions.value.ObjectActiveId = prop.ControllerOptions.ObjectActiveId
//         }
//     }
// )

// 添加分离的 watch，只在 ObjectList 变化时执行 initObject
watch(
    () => prop.ControllerOptions?.ObjectList,
    (newVal, _oldVal) => {
        if (prop.ControllerOptions && newVal) {
            curControllerOptions.value.ObjectList = cloneDeep(newVal)
            initObject()
        }
    },
    { deep: true }
)

// 监听其他属性但不执行 initObject
watch(
    () => [
        prop.ControllerOptions?.width,
        prop.ControllerOptions?.height,
        prop.ControllerOptions?.background,
        prop.ControllerOptions?.GroupInstructions,
        prop.ControllerOptions?.ObjectActiveId,
        prop.ControllerOptions?.zoom
    ],
    ([width, height, background, groupInstructions, objectActiveId, zoom]) => {
        if (prop.ControllerOptions) {
            curControllerOptions.value.width = Number(width)
            curControllerOptions.value.height = Number(height)
            curControllerOptions.value.background = background as any
            curControllerOptions.value.GroupInstructions = groupInstructions as any
            curControllerOptions.value.ObjectActiveId = `${objectActiveId}`
            curControllerOptions.value.zoom = (zoom as number) || 1
        }
    }
)

watch(
    () => [curControllerOptions.value.width, curControllerOptions.value.height],
    () => {
        setCanvasSize()
        setZoom()
    }
)
function initObject() {
    nextTick(async () => {
        if (dataChangeType.value === 'default') {
            await loadObject()
            setZoom()
        } else {
            emit('dataChange', 'default')
        }
    })
}

// 通过url载加单张图片
const loadImageUrl = (url: string): Promise<any> => {
    // const bs = new  RegExp(`^${base}/`)
    // url = /^http(s)?\:/.test(url)? url : (bs.test(url)?url:`${base}${url}`)
    return new Promise(resolve => {
        ;(async () => {
            const obj = await FabricImage.fromURL(url, { crossOrigin: 'anonymous' })
            resolve(obj)
        })()
    })
}
/** 添加新的ImageObjet */
const createNewObject = async (obj: ObjectSourceType, left: number, top: number, width, height) => {
    const newId: string = generateRandomUID()
    const { name, url, path, id, text, options, type, component = '', category } = obj
    let imageOjbect
    if (url) {
        imageOjbect = await loadImageUrl(url)
        ImageIdDataSet[id] = imageOjbect
    }
    const centerX = left + (imageOjbect?.width || width) / 2
    const centerY = top + (imageOjbect?.height || height) / 2
    const newObj: ObjectType = {
        name,
        url,
        path,
        text,
        top: centerY,
        left: centerX,
        width: imageOjbect?.width || 0,
        height: imageOjbect?.height || 0,
        zoomX: 1,
        zoomY: 1,
        opacity: 1,
        angle: 0,
        scaleX: 1,
        scaleY: 1,
        sid: id,
        id: newId,
        type,
        options,
        component,
        category,
        filter: {
            enable: false,
            hueRotate: 0
        },
        alarmList: []
    }

    if (prop.ControllerOptions) {
        const options: ControllerOptionsType = { ...prop.ControllerOptions }
        if (!options.ObjectList) {
            options.ObjectList = []
        }
        options.ObjectActiveId = newObj.id
        options.ObjectList.push(newObj)
        emit('dataChange', 'default')
        emit('configChange', options)
    }
}

// 改变Object的状态
const changeObjectState = ({ payloadData, objectId }) => {
    if (!objectId) return
    if (!payloadData) return
    if (prop.edit) return
    const instruct: GroupInstructionType | undefined =
        prop.ControllerOptions?.GroupInstructions.find(instruct => instruct.objectId === objectId)
    if (!instruct) return
    const obj: any = cloneDeep(
        prop.ControllerOptions?.ObjectList.find(item => item.id === objectId)
    )
    const status: any = payloadData.status
    // 更新时间
    const updateTime = payloadData.time
    let value = undefined
    if (!status) return
    if (instruct.state === 'updateTime' && !updateTime) return
    if (instruct.state === 'updateTime') {
        value = updateTime
    } else {
        value = status[instruct.state || instruct.cmd || '']
    }
    if (value === undefined) return
    const finalRatio = curControllerOptions.value.zoom + ratio.value
    obj.value = value
    const objEl = canvas.getObjects().find(o => o.id === obj.id)
    if (objEl) objEl.value = value
    if (obj.category === 'controller') {
        // 如果是控制组件 则直接退出
        if (!instruct.state || !instruct.cmd) return
        if (obj.name === 'TemperatureControl') {
            updateTemperatureControl(canvas, instruct, obj, value, finalRatio)
        } else if (obj.name === 'Segmenter') {
            updateSegmenterControl(canvas, instruct, obj, value, finalRatio)
        } else if (obj.name === 'Level') {
            setAllLevelsSelected(instruct, obj, value, canvas, finalRatio)
        } else if (obj.name === 'Slider') {
            updateSliderControl(canvas, instruct, obj, value, finalRatio)
        } else if (obj.name === 'SwitchString') {
            updateSwitchStringControl(canvas, instruct, obj, value, finalRatio)
        } else if (['SwitchBoolean1', 'SwitchBoolean2', 'SwitchBoolean3'].includes(obj.name)) {
            const self: any = {
                edit: prop.edit,
                ControllerOptions: prop.ControllerOptions,
                bindEvent: bindEvent,
                canvas: canvas,
                getImageObject: getImageObject,
                getImageObjectByUrl: getImageObjectByUrl,
                loadImageUrl: loadImageUrl,
                sendInstruct: instruct?.sendInstruct || sendInstruct,
                hasInstructions: hasInstructions,
                zoom: prop.edit ? 1 : finalRatio
            }
            updateBooleanSwitch(self, obj, value)
        } else if (obj.name === 'NumSlider1') {
            updateMaskContrSilder1(canvas, value, instruct, obj, finalRatio)
        }
    } else if (obj.category === 'status') {
        if (!instruct.state) return
        updateDeviceStatus(canvas, instruct, obj, value, obj.name, finalRatio)
    } else if (obj.category === 'status_update_time') {
        if (!instruct.state) return
        obj.value = formatTime(value)
        updateTimeFunc(obj, { canvas, zoom: finalRatio }, instruct)
    }
    canvas.requestRenderAll()
}

// 当前object是否存在相关的指令
const hasInstructions = (objectId: string): boolean => {
    if (
        prop.ControllerOptions?.GroupInstructions.find(instruct => instruct.objectId === objectId)
            ?.cmd
    ) {
        return true
    }
    return false
}

// 事件
const initEvent = () => {
    canvas.upperCanvasEl.addEventListener('dragover', event => {
        event.preventDefault()
    })

    canvas.on('drop', async event => {
        const rect = canvasElement.value?.getBoundingClientRect() || { x: 0, y: 0 }
        const { x, y } = event.e
        const str = event.e.dataTransfer.getData('data')
        if (!str) return
        const data: DataTransferType = JSON.parse(str)
        const { offsetX, offsetY, width, height, naturalWidth, naturalHeight, ObjectSource } = data
        const left = x - rect.x - offsetX / (width / naturalWidth) // 计算偏移量left
        const top = y - rect.y - offsetY / (height / naturalHeight) // 计算偏移量top
        createNewObject(ObjectSource, left, top, width, height)
    })
    if (!prop.edit) return

    // 移动限制 object边界不能超过画布
    canvas.on('object:moving', e => {
        const { target } = e
        const canvasWidth = canvas.getWidth()
        const canvasHeight = canvas.getHeight()

        // 缩放后的 宽高
        const scaleWidth = target.width * target.scaleX
        const scaleHeight = target.height * target.scaleY
        // 上下左右的边界
        const leftBoundary = scaleWidth / 2
        const topBoundary = scaleHeight / 2
        const rightBoundary = canvasWidth - scaleWidth / 2
        const bottomBoundary = canvasHeight - scaleHeight / 2
        if (target.left < leftBoundary) {
            target.set({
                left: leftBoundary
            })
        }
        if (target.top < topBoundary) {
            target.set({
                top: topBoundary
            })
        }
        if (target.left > rightBoundary) {
            target.set({
                left: rightBoundary
            })
        }
        if (target.top > bottomBoundary) {
            target.set({
                top: bottomBoundary
            })
        }

        const { id, top, left } = target
        let object: ObjectType | undefined
        if (!prop.ControllerOptions) return
        const options: ControllerOptionsType = { ...prop.ControllerOptions }
        if (id === options.background?.id) {
            object = options.background
        } else {
            object = options.ObjectList?.find(item => item.id === id)
        }
        if (object) {
            object.top = top
            object.left = left
        }
        emit('dataChange', 'moving')
        emit('configChange', options)
    })

    // 缩放的时候 也不能超过canvas边界
    canvas.on('object:scaling', e => {
        const { target } = e

        const canvasWidth = canvas.getWidth()
        const canvasHeight = canvas.getHeight()
        // 缩放后的 宽高
        const scaleWidth = target.width * target.scaleX
        const scaleHeight = target.height * target.scaleY
        // 上下左右的边界
        const leftBoundary = scaleWidth / 2
        const topBoundary = scaleHeight / 2
        const rightBoundary = canvasWidth - scaleWidth / 2
        const bottomBoundary = canvasHeight - scaleHeight / 2

        // 计算object中心点
        if (target.left < leftBoundary) {
            target.set({
                left: leftBoundary
            })
        }
        if (target.top < topBoundary) {
            target.set({
                top: topBoundary
            })
        }
        if (target.left > rightBoundary) {
            target.set({
                left: rightBoundary
            })
        }
        if (target.top > bottomBoundary) {
            target.set({
                top: bottomBoundary
            })
        }

        // 计算缩放比例 当object的边界超出canvas边界的时候，计算最大缩放比例
        const leftPosition = target.left - scaleWidth / 2
        const topPosition = target.top - scaleHeight / 2
        const rightPosition = target.left + scaleWidth / 2
        const bottomPosition = target.top + scaleHeight / 2
        if (leftPosition < 0) {
            const scale = (target.left * 2) / target.width
            target.set({
                scaleX: scale,
                scaleY: scale
            })
        }

        if (topPosition < 0) {
            const scale = (target.top * 2) / target.height
            target.set({
                scaleX: scale,
                scaleY: scale
            })
        }

        if (rightPosition > canvasWidth) {
            const scale = ((canvasWidth - target.left) * 2) / target.width
            target.set({
                scaleX: scale,
                scaleY: scale
            })
        }

        if (bottomPosition > canvasHeight) {
            const scale = ((canvasHeight - target.top) * 2) / target.height
            target.set({
                scaleX: scale,
                scaleY: scale
            })
        }
        // 禁止翻转
        if (target.scaleX < 0 || target.scaleY < 0) {
            target.set({
                scaleX: Math.abs(target.scaleX),
                scaleY: Math.abs(target.scaleY)
            })
        }

        const { id, top, left, width, height, zoomX, zoomY, scaleX, scaleY } = target
        let object: ObjectType | undefined
        if (!prop.ControllerOptions) return
        const options: ControllerOptionsType = { ...prop.ControllerOptions }
        if (id === options.background?.id) {
            object = options.background
        } else {
            object = options.ObjectList?.find(item => item.id === id)
        }
        if (object) {
            object.top = top
            object.left = left
            object.width = width
            object.height = height
            object.zoomX = zoomX
            object.zoomY = zoomY
            object.scaleX = scaleX
            object.scaleY = scaleY
        }
        emit('dataChange', 'scaling')
        emit('configChange', options)
    })
}

/** 发送指令 */
const sendInstruct = (value: string | number | boolean, id: string) => {
    return new Promise(resolve => {
        ;(async () => {
            sendCommand({ value, objectId: id }, prop.dashboardId, prop.header)
                .then(() => {
                    resolve(true)
                })
                .catch(() => {
                    resolve(false)
                })
        })()
    })
}
// 清除Object
// const clearObject = (id: string) => {
//     canvas
//         .getObjects()
//         .filter(obj => obj.id === id)
//         .forEach(item => canvas?.remove(item))
// }

onMounted(async () => {
    if (!canvasElement.value) return
    fabric.FabricObject.customProperties = ['id', 'type']
    fabric.FabricObject.prototype.transparentCorners = false

    // 创建 canvas 实例
    canvas = new Canvas(canvasElement.value, {
        selection: false, // 禁用组选择
        preserveObjectStacking: true, // 保持对象的堆叠顺序
        willReadFrequently: true, // 启用频繁读取像素数据（优化性能）
        imageSmoothingEnabled: true, // 启用图像平滑
        imageSmoothingQuality: 'high', // 设置图像平滑质量为高
        patternQuality: 'high', // 设置图案质量为高
        enableRetinaScaling: true, // 启用视网膜屏幕的缩放
        svgViewportTransformation: true // 启用 SVG 视口变换
    })

    // 获取画布的原生 HTML `<canvas>` 元素
    const canvasEl = canvas.getElement()

    // 获取 2D 渲染上下文
    const ctx = canvasEl.getContext('2d')
    if (ctx) {
        // 设置图像平滑和质量
        ctx.imageSmoothingEnabled = true // 启用图像平滑
        ctx.imageSmoothingQuality = 'high' // 设置图像平滑质量
        // ctx.patternQuality = 'high' // 设置图案平滑质量
    }
    domStyle.value = {
        width: controller.value.clientWidth,
        height: controller.value.clientHeight
    }
    initAligningGuidelines(canvas)
    canvas.selection = false
    setCanvasSize()

    initEvent()
    setZoom()
    initObject()
    window.addEventListener('gridItemResize', setZoom)
})
// 拖动宽度
const resizeWidth = e => {
    const { clientX } = e
    const width = prop.ControllerOptions?.width || max_width
    const mousemove = e => {
        const w = e.clientX - clientX
        const options: ControllerOptionsType = {
            ...prop.ControllerOptions
        } as ControllerOptionsType
        options.width = width + w * 2
        canvansWidth.value = width + w * 2
        curControllerOptions.value.isDefaultRect = false
        options.isDefaultRect = false
        emit('configChange', options)
        emit('dataChange', 'default')
    }
    controller.value!.style.cursor = 'col-resize'
    controller.value?.addEventListener('mousemove', mousemove)
    controller.value?.addEventListener('mouseup', function mouseup() {
        controller.value?.removeEventListener('mouseup', mouseup)
        controller.value?.removeEventListener('mousemove', mousemove)
        controller.value!.style.cursor = ''
    })
}
// 拖动高度
const resizeHeight = e => {
    const { clientY } = e
    const height: number = prop.ControllerOptions?.height || max_height
    const mousemove = e => {
        const h = e.clientY - clientY
        const options: ControllerOptionsType = {
            ...prop.ControllerOptions
        } as ControllerOptionsType
        options.height = height + h * 2
        canvansHeight.value = height + h * 2
        curControllerOptions.value.isDefaultRect = false
        options.isDefaultRect = false
        emit('configChange', options)
        emit('dataChange', 'default')
    }

    controller.value!.style.cursor = 'row-resize'
    controller.value?.addEventListener('mousemove', mousemove)
    controller.value?.addEventListener('mouseup', function mouseup() {
        controller.value?.removeEventListener('mouseup', mouseup)
        controller.value?.removeEventListener('mousemove', mousemove)
        controller.value!.style.cursor = ''
    })
}

function changeCanvasSize() {
    const options: ControllerOptionsType = {
        ...prop.ControllerOptions
    } as ControllerOptionsType
    options.width = canvansWidth.value
    options.height = canvansHeight.value
    options.isDefaultRect = curControllerOptions.value.isDefaultRect
    emit('configChange', options)
    emit('dataChange', 'default')
}

// 以multiple 倍放大
function setScale(multiple: number) {
    const options: ControllerOptionsType = cloneDeep(
        prop.ControllerOptions
    ) as ControllerOptionsType
    options.zoom = multiple
    emit('configChange', options)
    emit('dataChange', 'default')

    // // 保存原始尺寸，用于计算缩放比例
    // const originalWidth = options.width || defaultSize.value.width
    // const originalHeight = options.height || defaultSize.value.height

    // // 设置新的画布尺寸
    // canvansWidth.value = defaultSize.value.width * multiple
    // canvansHeight.value = defaultSize.value.height * multiple
    // options.width = canvansWidth.value
    // options.height = canvansHeight.value

    // // 计算缩放比例
    // const scaleX = canvansWidth.value / originalWidth
    // const scaleY = canvansHeight.value / originalHeight

    // // 使用统一的缩放因子，取 scaleX 和 scaleY 的较小值以确保不会超出边界
    // const scale = Math.min(scaleX, scaleY)

    // // 调整所有对象的位置和大小
    // if (options.ObjectList && options.ObjectList.length > 0) {
    //     options.ObjectList.forEach(item => {
    //         // 按比例调整位置
    //         item.left = item.left * scale
    //         item.top = item.top * scale

    //         // 只调整缩放因子，不调整原始宽高
    //         if (item.scaleX && item.scaleY) {
    //             item.scaleX = item.scaleX * scale
    //             item.scaleY = item.scaleY * scale
    //         } else {
    //             // 如果没有缩放因子，则调整宽高
    //             if (item.width && item.height) {
    //                 item.width = item.width * scale
    //                 item.height = item.height * scale
    //             }
    //         }
    //     })
    // }

    // emit('configChange', options)
    // emit('dataChange', 'default')
}

function useDefauleSize() {
    const options: ControllerOptionsType = {
        ...prop.ControllerOptions
    } as ControllerOptionsType
    canvansWidth.value = defaultSize.value.width
    canvansHeight.value = defaultSize.value.height
    options.width = canvansWidth.value
    options.height = canvansHeight.value
    emit('configChange', options)
    emit('dataChange', 'default')
}
onUnmounted(async () => {
    // 页面销毁的时候 取消所有订阅
    const { unsubscribe } = await getMQTTClient()
    for (let i = 0; i < prop.ControllerOptions?.GroupInstructions?.length!; i++) {
        // eslint-disable-next-line no-unsafe-optional-chaining
        const { deviceList, objectId } = prop.ControllerOptions?.GroupInstructions[i]!
        await unsubscribe(deviceList, objectId)
    }
    if (!prop.ControllerOptions) return
    const options = { ...prop.ControllerOptions }
    options.ObjectActiveId = ''
    emit('configChange', options)
    emit('dataChange', 'default')
})

/**
 * 初始化mqtt
 */
async function initMqtt() {
    const { subscribe, unsubscribe } = await getMQTTClient((_topic, msg, objectId) => {
        changeObjectState({ payloadData: msg, objectId })
    })

    // 暂时先解决的办法是 先取消订阅 再订阅
    for (let i = 0; i < prop.ControllerOptions?.GroupInstructions?.length!; i++) {
        // eslint-disable-next-line no-unsafe-optional-chaining
        const { deviceList, objectId } = prop.ControllerOptions?.GroupInstructions[i]!
        await unsubscribe(deviceList, objectId)
    }

    for (let i = 0; i < prop.ControllerOptions?.GroupInstructions?.length!; i++) {
        const { deviceList, groupControl, state, objectId } =
            // eslint-disable-next-line no-unsafe-optional-chaining
            prop.ControllerOptions?.GroupInstructions[i]!
        if (deviceList?.length && !groupControl && state) {
            await subscribe(deviceList, objectId)
        }
    }
}
</script>

<template>
    <div v-if="prop.edit" style="display: flex; padding: 10px; justify-content: center">
        <div style="margin-right: 10px" class="controller-config">
            <label style="margin-right: 10px">{{ $t('width', true) }}</label>
            <el-input-number
                v-model="canvansWidth"
                controls-position="right"
                style="padding: 0"
                :min="10"
                @change="changeCanvasSize"
            />
        </div>
        <div class="controller-config">
            <label style="margin-right: 10px">{{ $t('height', true) }}</label>
            <el-input-number
                v-model="canvansHeight"
                style="padding: 0"
                controls-position="right"
                :min="10"
                @change="changeCanvasSize"
            />
        </div>
        <div class="setting-config">
            <el-button style="margin: 0 15px 0 10px" color="#4166FF" @click="useDefauleSize()">{{
                $t('defaultSize', true)
            }}</el-button>

            <div style="display: flex; justify-content: center; align-items: center">
                <div>
                    {{ $t('scaling', true) }}
                </div>
                <el-input-number
                    v-model="curControllerOptions.zoom"
                    style="padding: 0; margin-left: 10px; width: 80px"
                    controls-position="right"
                    :min="1"
                    @change="setScale"
                />
            </div>
        </div>
    </div>
    <div
        class="wc-chart-controller"
        :edit="prop.edit"
        :style="style"
        ref="controller"
        :class="prop.class"
    >
        <div class="resze-box">
            <canvas ref="canvasElement"></canvas>
            <em class="resize-right" @mousedown="resizeWidth"></em>
            <em class="resize-bottom" @mousedown="resizeHeight"></em>
        </div>
    </div>
</template>
<style scoped>
.wc-chart-controller[edit='true'] {
    overflow: auto;
    align-items: flex-start;
}
.resze-box {
    position: relative;
    margin: auto;
    max-width: 100%;
    max-height: 100%;
}
.resze-box em.resize-right {
    display: none;
    position: absolute;
    width: 4px;
    height: 100%;
    right: 1px;
    top: 0px;
    cursor: col-resize;
}
.resze-box em.resize-right:before,
.resze-box em.resize-right:after {
    width: 1px;
    display: block;
    content: '';
    height: 40px;
    background: #00000026;
    top: 50%;
    position: absolute;
    transform: translateY(-50%);
}
.resze-box em.resize-right:after {
    margin-left: 3px;
}
.resze-box em.resize-right:before {
    margin-right: 0px;
}
.resze-box em.resize-bottom {
    display: none;
    position: absolute;
    width: 100%;
    height: 2px;
    bottom: 5px;
    left: 0px;
    cursor: row-resize;
}
.resze-box em.resize-bottom:before,
.resze-box em.resize-bottom:after {
    width: 40px;
    display: block;
    content: '';
    height: 1px;
    background: #00000026;
    left: 50%;
    position: absolute;
    transform: translateX(-50%);
}
.resze-box em.resize-bottom:after {
    margin-top: 2px;
}
.resze-box em.resize-bottom:before {
    margin-bottom: 0px;
}
.wc-chart-controller[edit='true'] .resze-box em {
    display: block;
}
.controller-config {
    :deep(.el-input__wrapper) {
        width: 100%;
    }
}

.setting-config {
    display: flex;
}
</style>
