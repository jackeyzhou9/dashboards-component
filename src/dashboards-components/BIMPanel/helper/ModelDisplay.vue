<template>
    <BimLoader v-if="modelLoading" :progress="modelProgress" />
    <div class="position-relative w-100% h-100%">
        <canvas ref="canvasRef" touch-action="none"></canvas>
    </div>
</template>
<script lang="ts" setup>
import { nextTick, ref, onMounted, PropType } from 'vue'
import { BIMPlanOptionsType } from '@plugin/types'
import * as BABYLON from '@babylonjs/core'
import * as MATERIALS from '@babylonjs/materials'
import '@babylonjs/loaders'
import {
    Scene,
    Engine,
    LoadAssetContainerAsync,
    AppendSceneAsync,
    ArcRotateCamera,
    Vector3,
    Color3,
    Color4,
    Node,
    Tools,
    Mesh,
    GizmoManager,
    UtilityLayerRenderer,
    LightGizmo,
    Quaternion,
    StandardMaterial,
    Texture,
    Animation,
    IPointerEvent,
    PickingInfo
} from '@babylonjs/core'
import { AdvancedDynamicTexture } from '@babylonjs/gui'

import {
    cameraCategory,
    CodeStrType,
    lightCategory,
    meshCategory,
    PerspectiveDataType
} from './modelTypes'
import { v4 as uuidv4 } from 'uuid'
import BimLoader from './BimLoader.vue'
import {
    convertContentDataToBubbleText,
    createBubbleNodeLabel1,
    createGUIBubbleLabel1,
    setGUIBubbleVisible,
    updateGUIBubble
} from './utils'

import { subscribeMqtt, unsubscribeAllByObjectId } from '@/toolkit/mqttHook'
import { useDeviceDataHook } from '@/toolkit/mqttStatusDeviceDataHook'
import { useHotPatch } from './useHotPatch'
const { setDeviceListData } = useDeviceDataHook()

const { runRemoteScript } = useHotPatch()

const modelProgress = ref(0)
const modelLoading = ref(false)
const canvasRef = ref<HTMLCanvasElement>()
let scene: Scene
let engine: Engine
let gizmoManager: GizmoManager
let advancedTexture: AdvancedDynamicTexture
let isRenderLoopRunning = false // 追踪渲染循环是否正在运行
let resizeHandler: (() => void) | null = null // 保存 resize 事件处理器的引用

const props = defineProps({
    sourceConfig: {
        required: true,
        type: Object as PropType<BIMPlanOptionsType>
    },
    isTransparent: {
        required: false,
        type: Boolean,
        default: false
    },
    isEdit: {
        required: false,
        type: Boolean,
        default: false
    }
})

// bim model 数据
const configData = computed(() => props.sourceConfig)

// 是需要初始化 默认需要 初始化一次之后就置false
const isInit = ref(true)

const emit = defineEmits<{
    (e: 'selectNode', id: string)
    (e: 'canclePlacementMode'): void
    (e: 'updateNodeInfo', evt: { id: string; info: any })
    (e: 'addNodeToTree', evt: { parentId: string; currentInfo: any; isSelected: boolean }): void
    (e: 'isLoaded', isLoaded: boolean): void
    (e: 'triggerEvent', id: string): void
    (
        e: 'createDefaultPerspective',
        evt: {
            cameraInfo: PerspectiveDataType
            rootNode: Node[]
            codeStr: CodeStrType
        }
    ): void
    (e: 'deleteTreeNode', id: string): void
}>()

const currentMesh = ref<any>()
// 创建一个空的工具层渲染器

/**
 * 模型初始化
 */
function initModel() {
    if (!isInit.value) return
    nextTick(async () => {
        const { bimModelUrl, defaultPerspConfig } = configData.value || {
            bimModelUrl: '',
            treeDataConfig: []
        }
        if (!canvasRef.value || !bimModelUrl) return
        // 推荐的引擎初始化方式
        engine = new BABYLON.Engine(canvasRef.value, true, {
            preserveDrawingBuffer: true,
            stencil: true,
            disableWebGL2Support: false
        })
        // 减少内存占用
        engine.enableOfflineSupport = false // 关闭离线支持
        engine.doNotHandleContextLost = false // 允许处理上下文丢失，防止长时间后台导致渲染失效

        // Add your code here matching the playground format
        const createScene = async function () {
            scene = new Scene(engine)

            // 禁用 Babylon.js 默认的 loading UI
            engine.displayLoadingUI = () => {}
            engine.hideLoadingUI = () => {}

            await AppendSceneAsync(bimModelUrl, scene, {
                onProgress: evt => {
                    /**
                    * - 判断 evt.lengthComputable 是否为 true：
                        - 如果为 true，表示服务器提供了文件总大小信息，可以精确计算进度
                        - 计算方式： (已加载字节数 / 总字节数) * 100 ，然后使用 toFixed() 去除小数部分，再转为数字
                        - 如果为 false，表示服务器没有提供文件总大小信息：
                        - 此时只能根据已下载的字节数来估算进度
                        - 将已加载的字节数转换为 MB（除以 1024*1024）
                        - 使用 Math.floor(dlCount * 100.0) / 100.0 保留两位小数
                    */
                    let loadedPercent = 0
                    if (evt.lengthComputable) {
                        loadedPercent = Number(((evt.loaded * 100) / evt.total).toFixed())
                    } else {
                        const dlCount = evt.loaded / (1024 * 1024)
                        loadedPercent = Math.floor(dlCount * 100.0) / 100.0
                    }
                    onModelLoading(loadedPercent)
                }
            })

            // 获取新加载的节点（对比加载前后的差异）
            const newNodes = scene.getNodes()
            // 对新加载的节点进行处理
            newNodes.forEach((node: any) => {
                node.metadata = {
                    id: node.id
                }
                if (meshCategory.includes(node.getClassName())) {
                    const orgMaterial = node.material
                    node.metadata['orgMaterial'] = orgMaterial
                }
            })

            // 设置场景背景颜色为白色
            // scene.clearColor = new Color4(240 / 255, 240 / 255, 240 / 255, 1)

            // 或者在添加到场景后设置所有网格可点击
            scene.meshes.forEach(mesh => {
                mesh.isPickable = true
                // 确保网格有正确的边界盒，这对射线检测很重要
                mesh.computeWorldMatrix(true)
                mesh.refreshBoundingInfo({})
                mesh.receiveShadows = true
            })

            // 初始化 GizmoManager
            gizmoManager = new GizmoManager(scene)
            // 默认不启用自动拾取
            gizmoManager.enableAutoPicking = false
            gizmoManager.usePointerToAttachGizmos = false
            // GUI画布，用于创建UI元素（气泡、连线）
            advancedTexture = AdvancedDynamicTexture.CreateFullscreenUI(
                `GUI${uuidv4()}`,
                true,
                scene
            )
        }

        await createScene() // Call the createScene function
        // createDefaultLight()
        // if (treeDataConfig.length) {
        //     await initNodeInfo(treeDataConfig)
        // }
        if (props.isEdit) {
            console.log('进入编辑模式')
            if (defaultPerspConfig?.perspectiveData) {
                // 若有默认视角　那么 则根据默认视角创建相机
                const { perspectiveData, nodeList, codeStr } = defaultPerspConfig
                applyCamera(perspectiveData)
                if (nodeList.length) {
                    await initNodeInfo(nodeList)
                }
                if (codeStr?.enterCodeStr) {
                    // 执行编码器的方法
                    executeExternalMethod(codeStr.enterCodeStr)
                }
            } else {
                console.log('没有默认视角')
                // 若没有 默认视角, 则创建一个默认视角
                createArcRotateCamera()
            }
        } else {
            // 预览状态 先创建一个相机
            createArcRotateCamera()
        }
        // 获取当前激活的 相机
        const cameraInfo = getActiveCameraInfo()
        // 通知外部 创建一个默认的视角
        emit('createDefaultPerspective', {
            cameraInfo,
            rootNode: scene.rootNodes,
            codeStr: defaultPerspConfig?.codeStr || {
                enterCodeStr: '',
                exitCodeStr: ''
            }
        })
        // Register a render loop to repeatedly render the scene
        startRenderLoop()

        // Watch for browser/canvas resize events
        if (props.isEdit) {
            // 先移除旧的监听器（如果存在）
            if (resizeHandler) {
                window.removeEventListener('resize', resizeHandler)
            }
            // 创建新的处理器并保存引用
            resizeHandler = () => {
                if (engine && !engine.isDisposed) {
                    engine.resize()
                }
            }
            window.addEventListener('resize', resizeHandler)
            makeAllMeshesSelectable()
        }

        isInit.value = false
        // loadRemoteFunc(bimModelUrl)
    })
}

/**
 * 安全地启动渲染循环（防止长时间后台CPU爆满）
 */
function startRenderLoop() {
    if (isRenderLoopRunning) {
        engine?.stopRenderLoop()
        isRenderLoopRunning = false
    }

    if (!engine || engine.isDisposed || !scene || scene.isDisposed) {
        console.error('无法启动渲染循环：引擎或场景无效')
        return
    }

    let lastFrameTime = performance.now()
    const MAX_DELTA = 100 // 单帧最大间隔 (ms)，防止长时间后台补算爆卡

    engine.runRenderLoop(() => {
        const now = performance.now()
        let deltaTime = now - lastFrameTime
        lastFrameTime = now

        // 限制 deltaTime 最大值，避免CPU暴涨
        if (deltaTime > MAX_DELTA) deltaTime = MAX_DELTA

        // 如果场景有效则渲染
        if (scene && !scene.isDisposed) {
            // 可在此处执行动画或物理更新逻辑，例如：
            // updateAnimations(deltaTime)
            // updatePhysics(deltaTime)

            scene.render()
        }
    })

    isRenderLoopRunning = true
    console.log('安全渲染循环已启动')
}

/**
 * 停止渲染循环
 */
function stopRenderLoop() {
    if (isRenderLoopRunning && engine && !engine.isDisposed) {
        engine.stopRenderLoop()
        isRenderLoopRunning = false
        console.log('渲染循环已停止')
    }
}

/**
 * 处理 WebGL 上下文丢失
 */
function handleContextLost(event) {
    event.preventDefault() // ✅ 阻止浏览器默认销毁行为
    console.warn('WebGL 上下文丢失，暂停渲染')
    stopRenderLoop()
}

/**
 * 处理 WebGL 上下文恢复
 */
function handleContextRestored() {
    console.log('WebGL 上下文已恢复，重新初始化场景')
    stopRenderLoop()

    // 延迟少许等待浏览器完全恢复 GPU
    setTimeout(() => {
        try {
            if (scene && !scene.isDisposed) {
                scene.dispose()
            }
            if (engine && !engine.isDisposed) {
                engine.dispose()
            }
            // 重新初始化整个渲染系统
            initModel()
        } catch (err) {
            console.error('上下文恢复重建失败:', err)
        }
    }, 200)
}

/**
 * 获取当前活动相机的 信息
 */
function getActiveCameraInfo() {
    // 获取当前相机的位置和旋转信息
    const camera = scene.activeCamera as ArcRotateCamera
    if (!camera) return
    const cameraTarget = camera.target.clone()
    const cameraPosition = camera.position.clone()
    return {
        id: camera.id,
        category: 'ArcRotateCamera',
        name: camera.name,
        desc: '',
        alpha: camera.alpha,
        beta: camera.beta,
        radius: camera.radius,
        target: { x: cameraTarget.x, y: cameraTarget.y, z: cameraTarget.z },
        position: { x: cameraPosition.x, y: cameraPosition.y, z: cameraPosition.z },
        minZ: camera.minZ, // 近平面
        maxZ: camera.maxZ, // 远平面
        autoRotateData: {
            enabled: camera.useAutoRotationBehavior,
            idleRotationSpeed: camera.autoRotationBehavior?.idleRotationSpeed || 0.05
        }, // 自动旋转
        angularSensibility: {
            // 鼠标灵敏度
            x: camera.angularSensibilityX,
            y: camera.angularSensibilityX
        },
        // 设置上下角度限制（beta）
        betaLimit: {
            upper: camera.upperBetaLimit ? Tools.ToDegrees(camera.upperBetaLimit) : null,
            lower: camera.lowerBetaLimit ? Tools.ToDegrees(camera.lowerBetaLimit) : null
        },
        // 设置左右角度限制（alpha）
        alphaLimit: {
            upper: camera.upperAlphaLimit ? Tools.ToDegrees(camera.upperAlphaLimit) : null,
            lower: camera.lowerAlphaLimit ? Tools.ToDegrees(camera.lowerAlphaLimit) : null
        },
        radiusLimit: {
            upper: camera.upperRadiusLimit || camera.radius * 5, // 如果没有设置上限，默认为当前半径的5倍,
            lower: camera.lowerRadiusLimit || 0
        },
        lowerTargetYLimit: camera.lowerTargetYLimit,
        panningSensibility: camera.panningSensibility || 100,
        wheelPrecision: camera.wheelPrecision || 3
    }
}

/**
 * 判断该节点是禁用了
 * @param data
 */
function nodeIsEnabled(nodeId: string) {
    const node = getSceneNodeById(nodeId)
    const category = getCategoryToNodes(node)
    if (cameraCategory.includes(category)) {
        const activeCamera = scene.activeCamera
        if (activeCamera && activeCamera.id === node.id) {
            return true
        } else {
            return false
        }
    } else {
        return node.isEnabled()
    }
}

/**
 * 判断当前节点是否可见
 */
function nodeIsVisible(nodeId: string) {
    const node = getSceneNodeById(nodeId) as any
    const category = getCategoryToNodes(node)
    if (meshCategory.includes(category)) {
        // 如果是材质节点，直接返回材质的可见性
        return node.isVisible
    } else if (lightCategory.includes(category)) {
        return node.isEnabled()
    } else if (cameraCategory.includes(category)) {
        const activeCamera = scene.activeCamera
        if (activeCamera && activeCamera.id === node.id) {
            return true
        } else {
            return false
        }
    }
}

/**
 * 显示灯光本体
 * @param id 灯光节点id
 */
function showLightGizmo(id: string) {
    const light = scene.getLightById(id)
    if (!light) return

    // 创建一个工具层渲染器，用于显示灯光辅助对象
    const utilLayer = new UtilityLayerRenderer(scene)

    // 创建灯光辅助对象
    const lightGizmo = new LightGizmo()
    lightGizmo.light = light
    lightGizmo.scaleRatio = 2 // 调整大小

    // 正确设置工具层
    // 注意：LightGizmo 没有直接的 utilityLayer 属性
    // 而是应该将 gizmo 添加到 utilityLayer 的场景中
    lightGizmo.gizmoLayer = utilLayer

    return lightGizmo
}

/**
 * 从外部手动选中当前节点
 * @param id
 */
function selectModelNode(id: string) {
    const node = getSceneNodeById(id) as any
    if (meshCategory.includes(node.getClassName())) {
        setNodeBorder(id)
    }

    return node
}

// 给每个节点添加类别
function getCategoryToNodes(node: Node) {
    if (!node) return null
    const category = node.getClassName()
    return category
}

/**
 * 模型加载进度方法
 */
function onModelLoading(progress: number) {
    if (progress < 100) {
        // 模型加载中
        modelLoading.value = true
    } else {
        setTimeout(() => {
            modelLoading.value = false
            emit('isLoaded', true)
        }, 500)
    }
    modelProgress.value = progress
}

/**
 * 控制相机旋转角度 范围0- 150度
 * Tools.ToRadians 将角度转换为弧度
 * @param camera 相机对象
 * @param angles 角度对象
 * @angles.upperBetaAngle 仰角
 * @angles.lowerBetaAngle 俯角
 * @angles.upperAlphaAngle 右旋转角
 * @angles.lowerAlphaAngle 左旋转角
 */
function limitArcRotateCameraRotation(
    camera: ArcRotateCamera,
    option: {
        upperBetaAngle?: number
        lowerBetaAngle?: number
        upperAlphaAngle?: number
        lowerAlphaAngle?: number
        upperRadiusLimit?: number
        lowerRadiusLimit?: number
    }
) {
    const {
        upperBetaAngle,
        lowerBetaAngle,
        upperAlphaAngle,
        lowerAlphaAngle,
        upperRadiusLimit,
        lowerRadiusLimit
    } = option
    // 设置上下角度限制（beta）
    if (upperBetaAngle !== null && upperBetaAngle !== undefined) {
        camera.upperBetaLimit = Tools.ToRadians(upperBetaAngle) // 最大仰角 90 度
    }

    if (lowerBetaAngle !== null && lowerBetaAngle !== undefined) {
        camera.lowerBetaLimit = Tools.ToRadians(lowerBetaAngle) // 最大俯角 0 度
    }

    // 设置左右角度限制（alpha）
    if (upperAlphaAngle !== null && upperAlphaAngle !== undefined) {
        camera.upperAlphaLimit = Tools.ToRadians(upperAlphaAngle) // 向右最大旋转 360 度
    }
    if (lowerAlphaAngle !== null && lowerAlphaAngle !== undefined) {
        camera.lowerAlphaLimit = Tools.ToRadians(lowerAlphaAngle) // 向左最大旋转 -360 度
    }

    // 控制相机到目标的距离 camera.radius * 5 // 如果没有设置上限，默认为当前半径的5倍
    if (upperRadiusLimit !== null && upperRadiusLimit !== undefined) {
        camera.upperRadiusLimit = upperRadiusLimit
    }
    // 如果没有设置下限，默认为当前半径的0.1倍
    if (lowerRadiusLimit !== null && lowerRadiusLimit !== undefined) {
        camera.lowerRadiusLimit = lowerRadiusLimit
    }

    // camera.lowerTargetYLimit
}

/**
 * 当选中节点时，给节点绘制边框，但不影响子节点
 */
function setNodeBorder(nodeId: string) {
    // 先清除所有节点的边框效果
    clearAllNodeBorders()
    const node = getSceneNodeById(nodeId) as Mesh
    // 计算节点包围盒最大边长
    const boundingInfo = node.getBoundingInfo()
    const size = boundingInfo.boundingBox.maximum.subtract(boundingInfo.boundingBox.minimum)
    const maxLength = Math.max(size.x, size.y, size.z)
    // 归一化边框宽度，范围可根据实际需求调整
    const minWidth = 1.5,
        maxWidth = 12
    const minSize = 0.5,
        maxSize = 20
    const normWidth =
        minWidth + (maxWidth - minWidth) * ((maxLength - minSize) / (maxSize - minSize))
    node.enableEdgesRendering()
    node.edgesWidth = Math.max(minWidth, Math.min(normWidth, maxWidth))
    node.edgesColor = new Color4(0, 1, 1, 1)
    // 如果节点有子网格，确保子网格不受影响
    if (node.getChildMeshes && node.getChildMeshes().length > 0) {
        const childMeshes = node.getChildMeshes()
        for (const childMesh of childMeshes) {
            childMesh.disableEdgesRendering()
        }
    }
}

/**
 * 清除场景中所有节点的边框效果
 */
function clearAllNodeBorders() {
    if (scene) {
        // 清除所有网格的边框效果
        scene.meshes.forEach(mesh => {
            mesh.disableEdgesRendering()
        })
    }
}

// 根据节点ID获取真实的场景节点
function getSceneNodeById(nodeId: string): any {
    if (!nodeId || !scene) return null
    const nodes = scene.getNodes()
    for (const node of nodes) {
        if (node.id === nodeId) {
            return node
        }
    }
    return null
}

// 调整网格节点的位置信息
function setNodeControl(id: string, type: 'position' | 'rotation' | 'scaling', isOpen: boolean) {
    // 首先关闭所有 Gizmo
    // gizmoManager.positionGizmoEnabled = false
    // gizmoManager.rotationGizmoEnabled = false
    // gizmoManager.scaleGizmoEnabled = false
    // gizmoManager.boundingBoxGizmoEnabled = false

    // 获取指定节点
    const node = getSceneNodeById(id)
    if (!node) return

    // 只将指定节点设置为可附加节点
    // gizmoManager.attachableMeshes = [node]
    gizmoManager.attachToNode(node)
    // 根据类型启用对应的 Gizmo
    if (type === 'position') {
        gizmoManager.positionGizmoEnabled = isOpen
    } else if (type === 'rotation') {
        gizmoManager.rotationGizmoEnabled = isOpen
    } else if (type === 'scaling') {
        gizmoManager.scaleGizmoEnabled = isOpen
    }
    listenGizmoChange(id)
}

function listenGizmoChange(id: string) {
    const gizmos = gizmoManager.gizmos
    for (const key in gizmos) {
        const gizmo = gizmos[key]
        if (gizmo) {
            gizmo.onDragEndObservable.add(() => {
                // 当 Gizmo 拖动结束时触发
                const node = getSceneNodeById(id)
                if (node) {
                    const position = node.position.clone()
                    let rotation = new Vector3(0, 0, 0)
                    if (node.rotationQuaternion) {
                        const rotationQuaternion = node.rotationQuaternion.clone()
                        rotation = rotationQuaternion.toEulerAngles()
                    } else {
                        rotation = node.rotation.clone()
                    }
                    const scaling = node.scaling.clone()
                    emit('updateNodeInfo', {
                        id,
                        info: {
                            position: { x: position.x, y: position.y, z: position.z },
                            rotation: { x: rotation.x, y: rotation.y, z: rotation.z },
                            scaling: { x: scaling.x, y: scaling.y, z: scaling.z }
                        }
                    })
                }
            })
        }
    }
}

// 记录鼠标在场景中按下的位置 用于判断是否是点击 还是拖动
let pointerDownPos = null

// 如果是编辑模式 使所有网格可选中
// @ts-ignore
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function makeAllMeshesSelectable() {
    // 当前悬停的网格
    clickGuiNodeSelected()
    // 为场景添加点击事件监听器
    scene.onPointerDown = function (evt) {
        pointerDownPos = { x: evt.clientX, y: evt.clientY }
    }
    scene.onPointerUp = (evt, pickResult) => {
        // 判断 是否是 点击 如果是点击 则选中 如果是拖动 则不选中
        if (
            pointerDownPos &&
            Math.abs(evt.clientX - pointerDownPos.x) < 5 &&
            Math.abs(evt.clientY - pointerDownPos.y) < 5
        ) {
            // 认为是点击，执行 mesh 选中逻辑
            // 如果点击到了网格
            if (evt.button !== 0) {
                return
            }
            if (pickResult.hit && pickResult.pickedMesh) {
                const mesh = pickResult.pickedMesh

                // 设置当前选中的网格
                currentMesh.value = mesh

                // 为选中的网格添加边框
                setNodeBorder(mesh.id)

                // 在树视图中找到并高亮对应节点
                emit('selectNode', mesh.id)
            } else {
                // 如果点击了空白区域，清除所有边框效果
                // 点击了空白处，清除当前选择
                clearAllNodeBorders()
                currentMesh.value = null
            }
        }
        pointerDownPos = null
    }
}

function clickGuiNodeSelected() {
    // 查找气泡容器
    const controls = advancedTexture.getDescendants()
    for (const control of controls) {
        control.onPointerClickObservable.add(_evt => {
            const nameArr = control.name.split('_')
            if (nameArr.length > 1) {
                const id = nameArr[1]
                // 在树视图中找到并高亮对应节点
                emit('selectNode', id)
                // 清除网格类的 边框
                clearAllNodeBorders()
            }
        })
    }
}

function removeGuiControlClickEvent() {
    // 查找气泡容器
    const controls = advancedTexture.getDescendants()
    for (const control of controls) {
        control.onPointerClickObservable.clear()
    }
}

/**
 * 关闭 网格 节点的 点击选中状态
 */
function closeMeshSelectable() {
    clearAllNodeBorders()
    removeGuiControlClickEvent()
    scene.onPointerDown = () => {}
    scene.onPointerUp = () => {}
}

// 如果是选位置模式, 则只返回位置信息 不高亮网格
function getPickPosInfo() {
    // 为场景添加点击事件监听器
    clearAllNodeBorders()
    scene.onPointerUp = function (evt, pickResult) {
        // 如果点击到了网格

        if (evt.button !== 0) {
            return
        }
        if (pickResult.hit && pickResult.pickedMesh) {
            const mesh = pickResult.pickedMesh

            // 设置当前选中的网格
            currentMesh.value = mesh
        } else {
            currentMesh.value = null
            return
        }
    }
}

/**
 * 显示节点
 * @param id 节点唯一id
 */
function setNodeVisible(id: string, isVisible: boolean) {
    const node = getSceneNodeById(id) as any
    const category = getCategoryToNodes(node)
    if (lightCategory.includes(category)) {
        node.setEnabled(isVisible)
    } else if (cameraCategory.includes(category)) {
        activeCamera(id)
    } else {
        node.isVisible = isVisible
    }
}

/**
 * 激活当前相机
 */
function activeCamera(id: string) {
    const camera = scene.getCameraById(id)
    // camera?.attachControl(canvasRef, true);
    // 将当前相机设置为活动相机
    if (camera) {
        scene.switchActiveCamera(camera)
    }
}

/**
 * 获取根节点
 */
function getRootNode() {
    return scene.rootNodes
}

/**
 * 创建轨道相机
 */
function createArcRotateCamera() {
    const camera = new ArcRotateCamera(
        'Default Camera',
        -Math.PI / 2,
        Math.PI / 2,
        300,
        new Vector3(0, 0, 0)
    )
    // Attach the camera to the canvas
    camera.setTarget(Vector3.Zero())

    camera.position = new Vector3(41, 106, 541)
    camera.id = uuidv4()
    if (scene.activeCamera) {
        // Attach the camera to the canvas
        const activeCamera = scene.activeCamera as ArcRotateCamera
        // setCameraBaseConfig(activeCamera)

        limitArcRotateCameraRotation(activeCamera, {
            upperBetaAngle: 90,
            lowerBetaAngle: 1
        })
        activeCamera.panningSensibility = 100
        // 可以同时调整缩放速度 越小越快
        activeCamera.wheelPrecision = 3
        activeCamera.attachControl(canvasRef.value, true)
    } else {
        camera.attachControl(canvasRef.value, true)
        scene.activeCamera = camera
    }
}

/**
 * 进入放置模式
 */
function enterPlaceMode(cusNodeInfo: any) {
    // 清除所有节点的边框效果
    closeMeshSelectable()
    // 监听鼠标松开事件，放置模型
    scene.onPointerPick = (evt, pickResult) => {
        if (pickResult && pickResult.hit && evt.button === 0) {
            const clickPoint = pickResult.pickedPoint
            if (cusNodeInfo && clickPoint) {
                if (cusNodeInfo.category === 'label') {
                    // 创建包含圆点和标签的节点
                    const {
                        node: labelNode,
                        options,
                        offsetY
                    } = createBubbleNodeLabel1(
                        scene,
                        clickPoint,
                        '',
                        {
                            bubbleWidth: 200,
                            bubbleHeight: 100,
                            lineLength: 50,
                            lineSpacing: 10,
                            padding: { top: 10, bottom: 10, left: 10, right: 10 }, // 内边距,
                            lineWidth: 5
                        },
                        true
                    )

                    if (labelNode) {
                        labelNode.id = uuidv4()
                        labelNode.metadata = {
                            ...labelNode.metadata,
                            isCustomNode: true,
                            customNodeInfo: {
                                customNodeCategory: cusNodeInfo.category,
                                customNodeType: cusNodeInfo.type,
                                contentOptions: {
                                    ...options
                                },
                                contentData: [],
                                isOffset: false,
                                offsetY
                            }
                        }
                        const parentNode = pickResult.pickedMesh
                        // 将标签节点作为父节点的子节点
                        if (parentNode) {
                            setParentPreserveWorldPosition(labelNode, parentNode)
                        }

                        // 关闭放置模式
                        emit('canclePlacementMode')
                        // 将该节点信息返回给父组件并添加到树视图中
                        emit('addNodeToTree', {
                            parentId: parentNode.id,
                            currentInfo: labelNode,
                            isSelected: true
                        })
                    }
                } else if (cusNodeInfo.category === 'device') {
                    importModelDevice(cusNodeInfo.imgUrl, cusNodeInfo.url).then(deviceContiner => {
                        const mesh = deviceContiner.meshes[0]
                        scene.addMesh(mesh)
                        mesh.isPickable = true
                        mesh.position = clickPoint
                        mesh.name = 'device'
                        mesh.id = uuidv4()
                        mesh.metadata = {
                            ...mesh.metadata,
                            isCustomNode: true,
                            customNodeInfo: {
                                customNodeUrl: cusNodeInfo.url,
                                customNodeCategory: cusNodeInfo.category
                            }
                        }
                        const parentNode = pickResult.pickedMesh
                        setParentPreserveWorldPosition(mesh, parentNode)
                        // 将该节点信息返回给父组件 并且添加到树视图中
                        emit('addNodeToTree', {
                            parentId: parentNode.id,
                            currentInfo: mesh,
                            isSelected: true
                        })
                    })
                    // 关闭放置模式
                    emit('canclePlacementMode')
                } else if (cusNodeInfo.category === 'GUI') {
                    const pointId = uuidv4()
                    const { node: bubble, options } = createGUIBubbleLabel1(
                        pointId,
                        scene,
                        advancedTexture,
                        clickPoint,
                        '',
                        {
                            bubbleWidth: 200,
                            bubbleHeight: 100,
                            lineLength: 50,
                            lineSpacing: 10,
                            padding: { top: 10, bottom: 10, left: 10, right: 10 }, // 内边距,
                            lineWidth: 5
                        }
                    )

                    bubble.metadata = {
                        isCustomNode: true,
                        customNodeInfo: {
                            customNodeCategory: cusNodeInfo.category,
                            customNodeType: cusNodeInfo.type,
                            contentOptions: {
                                ...options
                            },
                            contentData: []
                        }
                    }
                    const parentNode = pickResult.pickedMesh
                    setParentPreserveWorldPosition(bubble, parentNode)
                    // 关闭放置模式
                    emit('canclePlacementMode')
                    // 将该节点信息返回给父组件 并且添加到树视图中
                    emit('addNodeToTree', {
                        parentId: parentNode.id,
                        currentInfo: bubble,
                        isSelected: true
                    })
                }
            }
        }
    }
}

// 导入模型并放置模型到场景中
async function importModelDevice(_deviceImg: string, deviceMeshUrl: string) {
    if (!deviceMeshUrl) return
    const deviceContiner = await LoadAssetContainerAsync(deviceMeshUrl, scene)
    return deviceContiner
}

/**
 * 退出放置模式
 */
function exitPlaceMode() {
    scene.onPointerPick = () => {}
    makeAllMeshesSelectable()
}

/**
 * 获取当前节点的位置信息
 */
function getNodePosInfo(id: string) {
    const node = getSceneNodeById(id) as any
    if (node.position) {
        const position = node.position.clone()
        const { x, y, z } = position
        return { x, y, z }
    } else {
        return null
    }
}

/**
 * 获取当前节点的旋转信息
 */
function getNodeRotationInfo(id: string) {
    const node = getSceneNodeById(id) as any

    if (node.rotationQuaternion) {
        const rotationQuaternion = node.rotationQuaternion.clone()
        // 将四元数转换为欧拉角
        const rotation = rotationQuaternion.toEulerAngles()
        const { x, y, z } = rotation

        return { x, y, z }
    } else {
        return null
    }
}

/**
 * 获取当前节点的缩放信息
 */
function getNodeScaleInfo(id: string) {
    const node = getSceneNodeById(id) as any
    if (node.scaling) {
        const { x, y, z } = node.scaling.clone()
        return { x, y, z }
    } else {
        return null
    }
}

/**
 * 获取当前节点的透明度
 */
function getNodeOpacity(id: string) {
    const node = getSceneNodeById(id) as any
    const category = getCategoryToNodes(node)
    if (meshCategory.includes(category)) {
        return node.visibility
    } else if (category === 'Material') {
        return node.material.alpha
    } else {
        return null
    }
}

/**
 * 设置是否禁用节点
 * @param id 节点唯一id
 * @param isEnabled 是否禁用
 */
function setNodeEnable(id: string, isEnabled: boolean) {
    const node = getSceneNodeById(id) as any
    if (node) {
        const customNodeInfo = node.metadata?.customNodeInfo
        node.setEnabled(isEnabled)
        if (customNodeInfo && customNodeInfo.customNodeCategory === 'GUI') {
            setGUIBubbleVisible(id, isEnabled, advancedTexture)
        }
    }
}

/**
 * 设置节点的透明度
 * @param id 节点唯一id
 * @param opacity 透明度
 */
function setNodeOpacity(id: string, opacity: number) {
    const node = getSceneNodeById(id) as any
    if (node) {
        node.visibility = opacity
    }
}

/**
 * 设置节点的位置信息
 * @param id 节点唯一id
 * @param position 位置信息
 */
function setNodePos(id: string, position: { x: number; y: number; z: number }) {
    const node = getSceneNodeById(id) as any
    if (node) {
        node.position = new Vector3(position.x, position.y, position.z)
    }
}

/**
 * 设置节点的旋转信息
 * @param id 节点唯一id
 * @param rotation 旋转信息
 */
function setNodeRotation(id: string, rotation: { x: number; y: number; z: number }) {
    const node = getSceneNodeById(id) as any
    if (node) {
        // 将欧拉角转换为四元数
        const rotationQuaternion = Quaternion.FromEulerAngles(rotation.x, rotation.y, rotation.z)
        node.rotationQuaternion = rotationQuaternion
    }
}

/**
 * 设置节点的缩放信息
 * @param id 节点唯一id
 * @param scale 缩放信息
 */
function setNodeScale(id: string, scale: { x: number; y: number; z: number }) {
    const node = getSceneNodeById(id) as any
    if (node) {
        node.scaling = new Vector3(scale.x, scale.y, scale.z)
    }
}

/**
 * 将节点移动到新的父节点下
 * @param id 节点唯一id
 * @param parentId 父节点唯一id
 */
function moveNodeToNewParent(id: string, parentId: string) {
    const node = getSceneNodeById(id) as any
    const parentNode = getSceneNodeById(parentId) as any

    if (node) {
        if (parentNode) {
            // 如果有新的父节点，使用保持世界位置的方法
            setParentPreserveWorldPosition(node, parentNode)
        } else {
            // 如果新的父节点为空，保存当前世界位置
            const worldPosition = node.getAbsolutePosition().clone()

            // 保存世界旋转
            let worldRotationQuaternion = null
            if (node.rotationQuaternion) {
                worldRotationQuaternion = node.rotationQuaternion.clone()
            }
            const worldRotation = node.rotation ? node.rotation.clone() : null
            const worldScaling = node.scaling ? node.scaling.clone() : null

            // 设置父节点为 null
            node.parent = null

            // 恢复世界位置
            node.position = worldPosition

            // 恢复世界旋转
            if (worldRotationQuaternion) {
                node.rotationQuaternion = worldRotationQuaternion
            } else if (worldRotation) {
                node.rotation = worldRotation
            }

            // 恢复世界缩放
            if (worldScaling) {
                node.scaling = worldScaling
            }
        }
    }
}

/**
 * 设置父子关系的同时保持子节点在世界坐标系中的位置不变
 * @param childNode 子节点
 * @param parentNode 父节点
 */
function setParentPreserveWorldPosition(childNode, parentNode) {
    if (!childNode) return

    // 保存子节点当前的世界坐标位置
    const worldPosition = childNode.getAbsolutePosition().clone()

    // 保存子节点的世界旋转和缩放
    let worldRotationQuaternion = null
    if (childNode.rotationQuaternion) {
        worldRotationQuaternion = childNode.rotationQuaternion.clone()
    }
    const worldRotation = childNode.rotation ? childNode.rotation.clone() : null
    const worldScaling = childNode.scaling ? childNode.scaling.clone() : null

    // 设置父子关系
    childNode.parent = parentNode

    // 恢复子节点在世界坐标系中的位置
    childNode.setAbsolutePosition(worldPosition)

    // 处理旋转
    if (worldRotationQuaternion) {
        // 如果使用四元数表示旋转
        if (parentNode.rotationQuaternion) {
            // 如果父节点也使用四元数
            const invParentRotation = Quaternion.Inverse(parentNode.rotationQuaternion)
            childNode.rotationQuaternion = worldRotationQuaternion.multiply(invParentRotation)
        } else {
            // 如果父节点使用欧拉角
            const parentRotationQuaternion = Quaternion.RotationYawPitchRoll(
                parentNode.rotation.y,
                parentNode.rotation.x,
                parentNode.rotation.z
            )
            const invParentRotation = Quaternion.Inverse(parentRotationQuaternion)
            childNode.rotationQuaternion = worldRotationQuaternion.multiply(invParentRotation)
        }
    } else if (worldRotation) {
        // 如果使用欧拉角表示旋转
        if (parentNode.rotationQuaternion) {
            // 如果父节点使用四元数，先将子节点的欧拉角转为四元数
            const childRotationQuaternion = Quaternion.RotationYawPitchRoll(
                worldRotation.y,
                worldRotation.x,
                worldRotation.z
            )
            const invParentRotation = Quaternion.Inverse(parentNode.rotationQuaternion)
            childNode.rotationQuaternion = childRotationQuaternion.multiply(invParentRotation)
        } else {
            // 如果父节点也使用欧拉角，直接计算相对旋转
            childNode.rotation = new Vector3(
                worldRotation.x - parentNode.rotation.x,
                worldRotation.y - parentNode.rotation.y,
                worldRotation.z - parentNode.rotation.z
            )
        }
    }

    // 处理缩放
    if (worldScaling && !parentNode.scaling.equalsWithEpsilon(Vector3.One())) {
        childNode.scaling = new Vector3(
            worldScaling.x / parentNode.scaling.x,
            worldScaling.y / parentNode.scaling.y,
            worldScaling.z / parentNode.scaling.z
        )
    }
}

/**
 * 更新节点名称
 * @param id 节点唯一id
 * @param name 节点名称
 */
function updateNodeName(id: string, name: string) {
    const node = getSceneNodeById(id) as any
    if (node) {
        node.name = name
    }
}

/**
 * 初始化节点信息
 */
async function initNodeInfo(treeData: any[]) {
    // 先清理所有旧的 MQTT 订阅
    const oldNodes = scene?.getNodes() || []
    for (const oldNode of oldNodes) {
        if (oldNode.metadata?.isCustomNode) {
            await unsubscribeAllByObjectId(oldNode.id)
        }
    }

    // 从根容器中移除所有控件
    if (advancedTexture?.rootContainer) {
        advancedTexture.rootContainer.clearControls()
    }
    for (let i = 0; i < treeData.length; i++) {
        const item = treeData[i]
        const nodeInfo = item.sceneNodeData
        if (cameraCategory.includes(nodeInfo.category)) {
            continue
        }
        const formData = {
            desc: nodeInfo.desc,
            isCustomNode: false,
            nodeType: nodeInfo.nodeType,
            tag: nodeInfo.tag,
            color: nodeInfo.color,
            texture: nodeInfo.texture
        }
        if (nodeInfo.isCustomNode) {
            // 删除旧的节点
            deleteNode(nodeInfo.id, true)
            if (nodeInfo.customNodeInfo?.customNodeCategory === 'label') {
                initLabelNode(nodeInfo)
                formData.isCustomNode = true
            } else if (nodeInfo.customNodeInfo?.customNodeCategory === 'device') {
                const customNodeUrl = nodeInfo.customNodeInfo.customNodeUrl
                // 如果是自定义节点
                const deviceContiner = await importModelDevice('', customNodeUrl)
                if (!deviceContiner) {
                    continue
                }
                const mesh = deviceContiner.meshes[0]
                mesh.isPickable = true
                mesh.id = nodeInfo.id
                mesh.name = nodeInfo.name
                mesh.metadata = {
                    ...mesh.metadata,
                    isCustomNode: true
                }
                formData.isCustomNode = true
                formData['customNodeUrl'] = customNodeUrl
                formData['customNodeInfo'] = nodeInfo.customNodeInfo
                scene.addMesh(mesh)
            } else if (nodeInfo.customNodeInfo?.customNodeCategory === 'GUI') {
                deleteGUINode(nodeInfo.id)
                initGuiNode(nodeInfo)
                formData.isCustomNode = true
            }
        }

        const node = getSceneNodeById(nodeInfo.id) as any
        // if (nodeInfo.id === '') {}
        if (node) {
            const category = getCategoryToNodes(node)
            const parentNode = getSceneNodeById(nodeInfo.parentId)

            // 设置名称
            node.name = nodeInfo.name
            // 设置父节点
            if (node && parentNode) {
                setParentPreserveWorldPosition(node, parentNode)
            } else {
                node.parent = null
            }
            // 设置禁用
            // node.setEnabled(nodeInfo.isEnabled)
            setNodeEnable(nodeInfo.id, nodeInfo.isEnabled)

            // 设置可见性
            if (lightCategory.includes(category)) {
                node.setEnabled(nodeInfo.isVisible)
            } else {
                node.isVisible = nodeInfo.isVisible
            }

            if (meshCategory.includes(node.getClassName())) {
                // 设置透明度
                node.visibility = nodeInfo.visibility

                // 设置位置
                const position = nodeInfo.position
                if (position) {
                    node.position = new Vector3(position.x, position.y, position.z)
                }
                // 设置旋转
                const rotation = nodeInfo.rotation
                if (rotation) {
                    const rotationQuaternion = Quaternion.FromEulerAngles(
                        rotation.x,
                        rotation.y,
                        rotation.z
                    )
                    node.rotationQuaternion = rotationQuaternion
                }
                // 设置缩放
                const scaling = nodeInfo.scaling
                if (scaling) {
                    node.scaling = new Vector3(scaling.x, scaling.y, scaling.z)
                }
            }

            // 设置纹理和颜色
            // 首先恢复原来的材质
            if (node.metadata?.orgMaterial) {
                node.material = node.metadata.orgMaterial
            }
            if (nodeInfo.color && nodeInfo.texture) {
                initNodeMaterialAndColor('texture', nodeInfo.texture, true, node)
                initNodeMaterialAndColor('color', nodeInfo.color, false, node)
            } else if (nodeInfo.color) {
                initNodeMaterialAndColor('color', nodeInfo.color, true, node)
            } else if (nodeInfo.texture) {
                initNodeMaterialAndColor('texture', nodeInfo.texture, true, node)
            }

            node.metadata = {
                ...node.metadata,
                ...nodeInfo,
                ...formData
            }
        }
    }
    setNodeClickEvent()
}

/**
 * 设置节点材质的颜色
 */
function setNodeMaterialColor(id: string, color: string) {
    const node = getSceneNodeById(id) as any
    const metadata = node.metadata
    if (node) {
        if (color) {
            const colorInst = Color3.FromHexString(color)

            // 释放旧材质（如果不是原始材质）
            if (node.material && node.material !== metadata?.orgMaterial) {
                if (node.material.diffuseTexture) {
                    node.material.diffuseTexture.dispose()
                }
                if (!node.material.isDisposed) {
                    node.material.dispose()
                }
            }

            if (node.material.getClassName() === 'MultiMaterial') {
                // 如果是多材质，直接将多材质变成 单材质
                const material = new StandardMaterial(`colorMat_${id}_${Date.now()}`, scene)
                material.diffuseColor = colorInst
                material.specularColor = new Color3(0, 0, 0)
                node.material = material
            } else {
                // 如果是单材质，直接设置颜色
                node.material.diffuseColor = colorInst
                node.material.specularColor = new Color3(0, 0, 0) // 禁用镜面反射
            }

            node.metadata['color'] = color
        } else {
            if (metadata.texture) {
                node.material.diffuseColor = new Color3(1, 1, 1)
                node.metadata['color'] = null
            } else {
                // 恢复默认材质
                const orgMaterial = node.metadata?.orgMaterial
                node.material = orgMaterial
                node.metadata['texture'] = null
                node.metadata['color'] = null
            }
        }
    }
}

/**
 * 设置节点材质纹理
 */
function setNodeTexture(id: string, textureUrl: string) {
    const node = getSceneNodeById(id) as any
    const metadata = node.metadata
    if (node) {
        if (textureUrl) {
            // 释放旧材质和纹理（如果不是原始材质）
            if (node.material && node.material !== metadata?.orgMaterial) {
                if (node.material.diffuseTexture) {
                    node.material.diffuseTexture.dispose()
                }
                if (!node.material.isDisposed) {
                    node.material.dispose()
                }
            }

            const texture = new Texture(textureUrl, scene)
            if (node.material.getClassName() === 'MultiMaterial') {
                // 如果是多材质，直接将多材质变成 单材质
                const material = new StandardMaterial(`textureMat_${id}_${Date.now()}`, scene)
                material.diffuseTexture = texture
                node.material = material
            } else {
                node.material.diffuseTexture = texture
            }
            node.metadata['texture'] = textureUrl
        } else {
            if (metadata.color) {
                node.material.diffuseTexture = null
                node.metadata['texture'] = null
            } else {
                // 恢复默认材质
                const orgMaterial = node.metadata?.orgMaterial
                node.material = orgMaterial
                node.metadata['texture'] = null
                node.metadata['color'] = null
            }
        }
    }
}

/**
 * 初始化节点的 材质和颜色
 */
function initNodeMaterialAndColor(
    type: string,
    value: string,
    isCreateMaterial: boolean,
    node: any
) {
    // 释放旧材质资源（如果不是原始材质）
    if (isCreateMaterial && node.material && node.material !== node.metadata?.orgMaterial) {
        // 释放旧纹理
        if (node.material.diffuseTexture) {
            node.material.diffuseTexture.dispose()
        }
        // 释放旧材质
        if (!node.material.isDisposed) {
            node.material.dispose()
        }
    }

    // 是否需要创建 材质
    let material = null
    if (isCreateMaterial) {
        material = new StandardMaterial(`material_${node.id}_${Date.now()}`, scene)
    } else {
        material = node.material
    }
    if (type === 'texture') {
        const texture = new Texture(value, scene)
        material.diffuseTexture = texture
        node.material = material
    } else if (type === 'color') {
        const color = Color3.FromHexString(value)
        material.diffuseColor = color
        material.specularColor = new Color3(0, 0, 0) // 禁用镜面反射
        node.material = material
    }
}

/**
 * 从场景中删除节点
 * @param id 节点唯一id
 * @param disposeChildren 是否同时处理子节点，默认为true
 * @returns 是否成功删除
 */
function deleteNode(id: string, disposeChildren: boolean = true): boolean {
    try {
        const node = getSceneNodeById(id) as any
        if (!node) {
            console.warn(`未找到ID为${id}的节点`)
            return false
        }

        const category = getCategoryToNodes(node)

        // 如果需要处理子节点，先递归删除所有子节点
        if (disposeChildren && node.getChildren) {
            const children = [...node.getChildren()]
            for (const child of children) {
                if (child.id) {
                    deleteNode(child.id, true)
                }
            }
        }

        // 根据节点类型执行不同的删除操作
        if (meshCategory.includes(category)) {
            // 释放材质资源
            if (node.material) {
                // 如果有纹理，释放纹理
                if (node.material.diffuseTexture) {
                    node.material.diffuseTexture.dispose()
                }
                // 释放材质
                node.material.dispose()
            }

            // 从场景中移除网格
            scene.removeMesh(node)
            node.dispose()
            return true
        } else if (lightCategory.includes(category)) {
            scene.removeLight(node)
            node.dispose()
            return true
        } else if (cameraCategory.includes(category)) {
            // 如果是当前活动相机，先切换到默认相机
            if (scene.activeCamera && scene.activeCamera.id === node.id) {
                const defaultCamera = scene.getCameraByName('Default Camera')
                if (defaultCamera) {
                    scene.activeCamera = defaultCamera
                }
            }
            scene.removeCamera(node)
            node.dispose()
            return true
        } else {
            // 其他类型节点，尝试通用方法移除
            if (node.dispose) {
                node.dispose()
                return true
            }
        }

        return false
    } catch (error) {
        console.error('删除节点时发生错误:', error)
        return false
    }
}

function deleteGUINode(id: string) {
    const controls = advancedTexture.getDescendants()
    for (const control of controls) {
        if (control.name.includes(id)) {
            // 移除气泡容器
            control.dispose()
        }
    }
}

/**
 * 添加视角: 在当前位置放置一个轨道相机
 * Tools.ToDegrees 将弧度转换为角度
 */
function createCamera(cameraName: string, cameraId: string): PerspectiveDataType {
    // 获取当前相机的位置和旋转信息
    const camera = scene.activeCamera as ArcRotateCamera
    if (!camera) return
    const cameraTarget = camera.target.clone()
    const cameraPosition = camera.position.clone()
    return {
        id: cameraId,
        category: 'ArcRotateCamera',
        name: cameraName,
        desc: '',
        alpha: camera.alpha,
        beta: camera.beta,
        radius: camera.radius,
        target: { x: cameraTarget.x, y: cameraTarget.y, z: cameraTarget.z },
        position: { x: cameraPosition.x, y: cameraPosition.y, z: cameraPosition.z },
        minZ: camera.minZ, // 近平面
        maxZ: camera.maxZ, // 远平面
        autoRotateData: {
            enabled: camera.useAutoRotationBehavior,
            idleRotationSpeed: camera.autoRotationBehavior?.idleRotationSpeed || 0.05
        }, // 自动旋转
        angularSensibility: {
            // 鼠标灵敏度
            x: camera.angularSensibilityX,
            y: camera.angularSensibilityX
        },
        // 设置上下角度限制（beta）
        betaLimit: {
            upper: camera.upperBetaLimit ? Tools.ToDegrees(camera.upperBetaLimit) : null,
            lower: camera.lowerBetaLimit ? Tools.ToDegrees(camera.lowerBetaLimit) : null
        },
        // 设置左右角度限制（alpha）
        alphaLimit: {
            upper: camera.upperAlphaLimit ? Tools.ToDegrees(camera.upperAlphaLimit) : null,
            lower: camera.lowerAlphaLimit ? Tools.ToDegrees(camera.lowerAlphaLimit) : null
        },
        radiusLimit: {
            upper: camera.upperRadiusLimit || camera.radius * 5, // 如果没有设置上限，默认为当前半径的5倍,
            lower: camera.lowerRadiusLimit || 0
        },
        lowerTargetYLimit: camera.lowerTargetYLimit,
        panningSensibility: camera.panningSensibility || 100,
        wheelPrecision: camera.wheelPrecision || 3
    }
}

/**
 *  应用视角--先应用相机 , 再应用树结构
 * @param cameraView
 */
async function applyCameraView(cameraView: any) {
    const { curData, prepData } = cameraView
    if (prepData?.codeStr?.exitCodeStr) {
        // 执行退出编码器的方法
        executeExternalMethod(prepData.codeStr.exitCodeStr)
    }
    // 查找气泡容器
    if (!advancedTexture) {
        // GUI画布，用于创建UI元素（气泡、连线）
        advancedTexture = AdvancedDynamicTexture.CreateFullscreenUI(`GUI${uuidv4()}`, true, scene)
    }
    applyCamera(curData.perspectiveData)

    if (curData.nodeList.length) {
        await initNodeInfo(curData.nodeList)
    }

    if (curData?.codeStr?.enterCodeStr) {
        // 执行编码器的方法
        executeExternalMethod(curData.codeStr.enterCodeStr)
    }

    // if (props.isEdit) {
    //     makeAllMeshesSelectable()
    // }
}

/**
 * 应用相机: 判断之前有没有创建过这个相机 ,如果有 就直接应用 ,如果没有就创建一个 再应用
 */
function applyCamera(cameraData: any) {
    if (!cameraData?.id) return
    const camera = getSceneNodeById(cameraData.id)
    if (camera) {
        // 如果有相机，应用相机数据则删除该相机
        deleteNode(cameraData.id, false)
    }
    const newCamera = new ArcRotateCamera(
        cameraData.name,
        cameraData.alpha,
        cameraData.beta,
        cameraData.radius,
        new Vector3(cameraData.target.x, cameraData.target.y, cameraData.target.z),
        scene
    )
    newCamera.position = new Vector3(
        cameraData.position.x,
        cameraData.position.y,
        cameraData.position.z
    )
    newCamera.id = cameraData.id
    newCamera.minZ = cameraData.minZ
    newCamera.maxZ = cameraData.maxZ
    newCamera.useAutoRotationBehavior = cameraData.autoRotateData.enabled
    if (newCamera.autoRotationBehavior) {
        newCamera.autoRotationBehavior.idleRotationSpeed =
            cameraData.autoRotateData.idleRotationSpeed
    }
    newCamera.angularSensibilityX = cameraData.angularSensibility.x
    newCamera.angularSensibilityY = cameraData.angularSensibility.y
    // 设置上下角度限制（beta）
    newCamera.upperBetaLimit = cameraData.betaLimit.upper
        ? Tools.ToRadians(cameraData.betaLimit.upper)
        : null
    newCamera.lowerBetaLimit = cameraData.betaLimit.lower
        ? Tools.ToRadians(cameraData.betaLimit.lower)
        : null
    // 设置左右角度限制（alpha）
    newCamera.upperAlphaLimit = cameraData.alphaLimit.upper
        ? Tools.ToRadians(cameraData.alphaLimit.upper)
        : null
    newCamera.lowerAlphaLimit = cameraData.alphaLimit.lower
        ? Tools.ToRadians(cameraData.alphaLimit.lower)
        : null
    // // 设置相机半径限制
    // newCamera.upperRadiusLimit = cameraData.radiusLimit.upper
    // newCamera.lowerRadiusLimit = cameraData.radiusLimit.lower
    // // 设置相机目标Y轴下限
    // newCamera.lowerTargetYLimit = cameraData.lowerTargetYLimit || -Infinity

    newCamera.panningSensibility = cameraData.panningSensibility || 100
    newCamera.wheelPrecision = cameraData.wheelPrecision || 3
    // 相机的控制
    // newCamera.attachControl(canvasRef.value, true)
    newCamera.lowerRadiusLimit = 0
    const activeCamera = scene.activeCamera
    switchCameraUniversal(activeCamera, newCamera)
    // setCameraBaseConfig(newCamera)
}

/**
 * 设置相机的一些配置
 */
function setCameraBaseConfig(camera: ArcRotateCamera) {
    // 增加平移速度，默认值是1000，值越小平移越快
    camera.panningSensibility = 100
    // 可以同时调整缩放速度 越小越快
    camera.wheelPrecision = 3
    // 限制相机旋转角度
    limitArcRotateCameraRotation(camera, {
        upperBetaAngle: 90,
        lowerBetaAngle: 0,
        upperAlphaAngle: 360,
        lowerAlphaAngle: -360,
        upperRadiusLimit: camera.radius * 5,
        lowerRadiusLimit: 0.1
    })
}

/**
 * 限制相机旋转近平面
 */
function setCameraMinZ(id: string, val: any) {
    const camera = getSceneNodeById(id)
    if (camera) {
        camera.minZ = val
    }
}

/**
 * 限制相机旋转远平面
 */
function setCameraMaxZ(id: string, val: any) {
    const camera = getSceneNodeById(id)
    if (camera) {
        camera.maxZ = val
    }
}

/**
 * 设置相机是否自动旋转
 */
function setCameraAutoRotate(id: string, val: any) {
    const camera = getSceneNodeById(id)
    if (camera) {
        camera.useAutoRotationBehavior = val.enabled
        if (camera.autoRotationBehavior) {
            camera.autoRotationBehavior.idleRotationSpeed = val.idleRotationSpeed
        }
    }
}

/**
 * 设置相机的目标点
 */
function setCameraTarget(id: string, val: any) {
    const camera = getSceneNodeById(id)
    if (camera) {
        camera.target = new Vector3(val.x, val.y, val.z)
    }
}

/**
 * 设置相机鼠标灵敏度
 */
function setCameraAngularSensibility(id: string, val: any) {
    const camera = getSceneNodeById(id)
    if (camera) {
        camera.angularSensibilityX = val.x
        camera.angularSensibilityY = val.y
    }
}

/**
 * 设置相机上下角度限制
 */
function setCameraBetaLimit(id: string, val: any) {
    const camera = getSceneNodeById(id)
    if (camera) {
        // 设置上下角度限制（beta）
        camera.upperBetaLimit = val.upper ? Tools.ToRadians(val.upper) : null
        camera.lowerBetaLimit = val.lower ? Tools.ToRadians(val.lower) : null
    }
}

/**
 * 设置相机左右角度限制
 */
function setCameraAlphaLimit(id: string, val: any) {
    const camera = getSceneNodeById(id)
    if (camera) {
        // 设置左右角度限制（alpha）
        camera.upperAlphaLimit = val.upper ? Tools.ToRadians(val.upper) : null
        camera.lowerAlphaLimit = val.lower ? Tools.ToRadians(val.lower) : null
    }
}

/**
 * 设置相机半径限制
 */
function setCameraRadiusLimit(id: string, _val: any) {
    const camera = getSceneNodeById(id)
    if (camera) {
        // camera.upperRadiusLimit = val.upper
        // camera.lowerRadiusLimit = val.lower
    }
}

/**
 * 设置相机是否限制目标点的Y轴
 */
function setCameraLowerTargetYLimit(id: string, _val: any) {
    const camera = getSceneNodeById(id)
    if (camera) {
        // camera.lowerTargetYLimit = val
    }
}

/**
 * 设置相机位置
 */
function setCameraPosition(id: string, val: any) {
    const camera = getSceneNodeById(id)
    if (camera) {
        camera.position = new Vector3(val.x, val.y, val.z)
    }
}

/**
 * 获取相机位置
 */
function getActiveCameraPositionAndTarget() {
    const camera = scene.activeCamera as ArcRotateCamera
    const position = camera.position
    const target = camera.target
    return {
        position: {
            x: position.x,
            y: position.y,
            z: position.z
        },
        target: {
            x: target.x,
            y: target.y,
            z: target.z
        }
    }
}

/**
 * 设置相机平移速度
 */
function setCameraPanningSensibility(id: string, val: any) {
    const camera = getSceneNodeById(id)
    if (camera) {
        camera.panningSensibility = val
    }
}

/**
 * 设置相机滚轮速度
 */
function setCameraWheelPrecision(id: string, val: any) {
    const camera = getSceneNodeById(id)
    if (camera) {
        camera.wheelPrecision = val
    }
}

// 通用视图提取
function getCameraView(camera) {
    return {
        position: camera.position.clone(),
        target: (camera.getTarget
            ? camera.getTarget()
            : camera.target || camera.lockedTarget || Vector3.Zero()
        ).clone(),
        upVector: camera.upVector ? camera.upVector.clone() : new Vector3(0, 1, 0)
    }
}

// 判断两个视图是否一样
function isSameView(viewA, viewB, epsilon = 0.001) {
    return (
        viewA.position.equalsWithEpsilon(viewB.position, epsilon) &&
        viewA.target.equalsWithEpsilon(viewB.target, epsilon) &&
        viewA.upVector.equalsWithEpsilon(viewB.upVector, epsilon)
    )
}

// 相机切换动画
function switchCameraUniversal(fromCam, toCam) {
    // 每秒的帧数
    const fps = 60

    const fromView = getCameraView(fromCam)
    const toView = getCameraView(toCam)

    // ✅ 如果视图完全一致，直接切
    if (isSameView(fromView, toView)) {
        console.log('视图完全相同，直接切换')
        // scene.activeCamera = toCam
        if (scene.activeCamera) {
            scene.activeCamera.detachControl(canvasRef.value)
        }
        scene.activeCamera = toCam
        toCam.attachControl(canvasRef.value, true)
        // toCam.attachControl(canvasRef.value, true)
        return
    }

    // 禁止当前控制
    // fromCam.detachControl()
    // toCam.detachControl()

    // ✅ 动态计算 duration（用距离和速度因子控制）
    const distance = Vector3.Distance(fromView.position, toView.position)
    const speed = 1 // 越大越慢
    const duration = Math.ceil(distance / speed) > 60 ? 60 : Math.ceil(distance / speed)
    console.log('自动计算 duration: ', duration, '帧 (距离=', distance.toFixed(2), ')')

    // 位置动画
    const animPos = new Animation(
        'positionAnim',
        'position',
        fps,
        Animation.ANIMATIONTYPE_VECTOR3,
        Animation.ANIMATIONLOOPMODE_CONSTANT
    )
    animPos.setKeys([
        { frame: 0, value: fromView.position },
        { frame: duration, value: toView.position }
    ])

    // 目标动画
    const animTarget = new Animation(
        'targetAnim',
        'lockedTarget',
        fps,
        Animation.ANIMATIONTYPE_VECTOR3,
        Animation.ANIMATIONLOOPMODE_CONSTANT
    )
    fromCam.lockedTarget = fromView.target
    animTarget.setKeys([
        { frame: 0, value: fromView.target },
        { frame: duration, value: toView.target }
    ])

    fromCam.animations = [animPos, animTarget]

    // 播放动画
    scene.beginAnimation(fromCam, 0, duration, false, 1, function () {
        scene.activeCamera = toCam
        toCam.attachControl(canvasRef.value, true)
    })
}

/**
 * 更新平面面板
 */
function updatePlan(id: string, contentDataList: any, infoData: any, nodeSceneInfo: any) {
    const customNodeCategory = nodeSceneInfo?.customNodeInfo?.customNodeCategory
    if (customNodeCategory === 'label') {
        updateLabelPlan(id, contentDataList, infoData, nodeSceneInfo)
    } else if (customNodeCategory === 'GUI') {
        updateGuiPlan(id, contentDataList, infoData, nodeSceneInfo)
    }
}

/**
 * 更新文本标签面板
 */
function updateLabelPlan(id: string, contentDataList: any, infoData: any, nodeSceneInfo: any) {
    emit('deleteTreeNode', id)
    nextTick(() => {
        // 根据数据解析 成 字符串文本
        const text = convertContentDataToBubbleText(contentDataList)
        const localPosition = new Vector3(
            nodeSceneInfo.position.x,
            nodeSceneInfo.position.y,
            nodeSceneInfo.position.z
        )
        let position = localPosition

        const parent = getSceneNodeById(nodeSceneInfo.parentId)
        // 更新的时候要获取之前的偏移量 还原偏移之前的位置
        const oldOffsetY = nodeSceneInfo.customNodeInfo.offsetY
        if (parent) {
            position = Vector3.TransformCoordinates(localPosition, parent.getWorldMatrix())
            position.y -= oldOffsetY
        }

        // 等创建的时候,因为高度会随时变化 所以偏移量也不一样 要重新计算偏移量偏移
        const {
            node: labelNode,
            options,
            offsetY
        } = createBubbleNodeLabel1(scene, position, text, infoData, true)
        labelNode.id = id
        labelNode.name = nodeSceneInfo.name
        if (labelNode) {
            // 将标签节点作为父节点的子节点
            if (parent) {
                setParentPreserveWorldPosition(labelNode, parent)
            }
            // 设置旋转
            const rotation = nodeSceneInfo.rotation
            if (rotation) {
                const rotationQuaternion = Quaternion.FromEulerAngles(
                    rotation.x,
                    rotation.y,
                    rotation.z
                )
                labelNode.rotationQuaternion = rotationQuaternion
            }
            // 设置缩放
            const scaling = nodeSceneInfo.scaling
            if (scaling) {
                labelNode.scaling = new Vector3(scaling.x, scaling.y, scaling.z)
            }
            labelNode.metadata = {
                ...nodeSceneInfo,
                isCustomNode: true,
                customNodeInfo: {
                    customNodeCategory: nodeSceneInfo.customNodeInfo.customNodeCategory,
                    customNodeType: nodeSceneInfo.customNodeInfo.customNodeType,
                    contentOptions: {
                        ...options
                    },
                    contentData: contentDataList,
                    offsetY
                }
            }
            // 将该节点信息返回给父组件并添加到树视图中
            emit('addNodeToTree', {
                parentId: parent?.id || 0,
                currentInfo: labelNode,
                isSelected: false
            })
            setNodeBorder(id)
            const topicList = contentDataList
                .filter(item => item.dataType === 'device')
                .map(item => item.deviceInfo.deviceId)

            subscribeDeviceTopic(id, topicList)
        }
    })
}

/**
 * 更新Gui面板
 */
function updateGuiPlan(id: string, contentDataList: any, infoData: any, _nodeSceneInfo: any) {
    // 根据数据解析 成 字符串文本
    const node = getSceneNodeById(id)
    if (!node) {
        return
    }
    node.metadata.customNodeInfo.contentData = contentDataList
    node.metadata.customNodeInfo.contentOptions = infoData
    const text = convertContentDataToBubbleText(contentDataList)
    updateGUIBubble(id, advancedTexture, infoData, text, scene)

    const topicList = contentDataList
        .filter(item => item.dataType === 'device')
        .map(item => item.deviceInfo.deviceId)
    subscribeDeviceTopic(id, topicList)
}

/**
 * 初始化gui标签
 */
function initGuiNode(nodeInfo) {
    const pointId = nodeInfo.id
    const customNodeInfo = nodeInfo.customNodeInfo
    const contentDataList = customNodeInfo.contentData
    const contentOptions = customNodeInfo.contentOptions
    const text = convertContentDataToBubbleText(contentDataList)

    // 如果有父节点 那么 将存的 位置 变为 世界坐标
    const localPosition = new Vector3(nodeInfo.position.x, nodeInfo.position.y, nodeInfo.position.z)
    let position = localPosition
    const parent = getSceneNodeById(nodeInfo.parentId)
    if (parent) {
        position = Vector3.TransformCoordinates(localPosition, parent.getWorldMatrix())
    }
    const { node: bubble, options } = createGUIBubbleLabel1(
        pointId,
        scene,
        advancedTexture,
        position,
        text,
        contentOptions
    )
    bubble.metadata = {
        isCustomNode: true,
        customNodeInfo: {
            customNodeCategory: customNodeInfo.customNodeCategory,
            customNodeType: customNodeInfo.customNodeType,
            contentOptions: {
                ...options
            },
            contentData: contentDataList
        }
    }

    const topicList = contentDataList
        .filter(item => item.dataType === 'device')
        .map(item => item.deviceInfo.deviceId)

    subscribeDeviceTopic(pointId, topicList)
}
/**
 * 初始化文本标签
 * @param nodeInfo
 */
function initLabelNode(nodeInfo) {
    const customNodeInfo = nodeInfo.customNodeInfo
    const contentDataList = customNodeInfo.contentData
    const contentOptions = customNodeInfo.contentOptions
    const text = convertContentDataToBubbleText(contentDataList)
    const localPosition = new Vector3(nodeInfo.position.x, nodeInfo.position.y, nodeInfo.position.z)
    let position = localPosition
    const parent = getSceneNodeById(nodeInfo.parentId)
    if (parent) {
        position = Vector3.TransformCoordinates(localPosition, parent.getWorldMatrix())
    }

    const {
        node: labelNode,
        options,
        offsetY
    } = createBubbleNodeLabel1(scene, position, text, contentOptions, false)
    if (labelNode) {
        labelNode.id = nodeInfo.id
        labelNode.metadata = {
            ...labelNode.metadata,
            isCustomNode: true,
            customNodeInfo: {
                customNodeCategory: customNodeInfo.customNodeCategory,
                customNodeType: customNodeInfo.customNodeType,
                contentOptions: {
                    ...options
                },
                contentData: contentDataList,
                offsetY
            }
        }
    }

    const topicList = contentDataList
        .filter(item => item.dataType === 'device')
        .map(item => item.deviceInfo.deviceId)

    subscribeDeviceTopic(nodeInfo.id, topicList)
}

/**
 * 订阅设备指令
 * @param objectId
 * @param topicList
 */
async function subscribeDeviceTopic(objectId: string, deviceIds: string[]) {
    await unsubscribeAllByObjectId(objectId)
    //
    deviceIds.forEach(devId => {
        subscribeMqtt(devId, objectId, ({ status }, id, topic) => {
            // update data
            setDeviceListData(topic, status)
            // 利用回调触发 通知组件更新
            updateMqttPlanData(id)
        })
    })
}

/**
 * mqtt数据更新的时候更新 面板数据
 */
function updateMqttPlanData(id: string) {
    const node = getSceneNodeById(id)
    if (node) {
        const nodeSceneInfo = node.metadata
        const customNodeInfo = nodeSceneInfo.customNodeInfo
        const contentDataList = customNodeInfo?.contentData
        const contentOptions = customNodeInfo?.contentOptions

        const customNodeCategory = customNodeInfo?.customNodeCategory

        if (customNodeCategory === 'GUI') {
            const text = convertContentDataToBubbleText(contentDataList)
            updateGUIBubble(id, advancedTexture, contentOptions, text, scene)
        } else if (customNodeCategory === 'label') {
            updateMqttNodeLabelPlan(id, contentDataList, contentOptions, nodeSceneInfo)
        }
    }
}

/**
 * 更新mqtt标签面板
 */
function updateMqttNodeLabelPlan(
    id: string,
    contentDataList: any,
    contentOptions: any,
    nodeSceneInfo: any
) {
    // 先删除之前的节点
    emit('deleteTreeNode', id)
    nextTick(() => {
        // 根据数据解析 成 字符串文本
        const text = convertContentDataToBubbleText(contentDataList)
        const localPosition = new Vector3(
            nodeSceneInfo.position.x,
            nodeSceneInfo.position.y,
            nodeSceneInfo.position.z
        )
        let position = localPosition

        const parent = getSceneNodeById(nodeSceneInfo.parentId)
        // 更新的时候要获取之前的偏移量 还原偏移之前的位置
        const oldOffsetY = nodeSceneInfo.customNodeInfo.offsetY
        if (parent) {
            position = Vector3.TransformCoordinates(localPosition, parent.getWorldMatrix())
            position.y -= oldOffsetY
        }

        // 等创建的时候,因为高度会随时变化 所以偏移量也不一样 要重新计算偏移量偏移
        const {
            node: labelNode,
            options,
            offsetY
        } = createBubbleNodeLabel1(scene, position, text, contentOptions, true)
        labelNode.id = id
        labelNode.name = nodeSceneInfo.name
        if (labelNode) {
            // 将标签节点作为父节点的子节点
            if (parent) {
                setParentPreserveWorldPosition(labelNode, parent)
            }
            labelNode.metadata = {
                ...nodeSceneInfo,
                isCustomNode: true,
                customNodeInfo: {
                    customNodeCategory: nodeSceneInfo.customNodeInfo.customNodeCategory,
                    customNodeType: nodeSceneInfo.customNodeInfo.customNodeType,
                    contentOptions: {
                        ...options
                    },
                    contentData: contentDataList,
                    offsetY
                }
            }
            // 将该节点信息返回给父组件并添加到树视图中
            emit('addNodeToTree', {
                parentId: parent?.id || 0,
                currentInfo: labelNode,
                isSelected: false
            })
            setNodeBorder(id)
        }
    })
}

/**
 * 设置节点的点击事件 注意: 应该只有在预览状态的时候 才可以点击 节点 (显示隐藏面板 / 切换视角)
 */
function setNodeClickEvent() {
    if (props.isEdit) return
    // 先清理旧的事件处理器
    clearNodeClickEvent()
    // 再设置新的
    setMeshClickEvent()
    setGuiNodeClickEvent()
}

/**
 * 清理节点点击事件
 */
function clearNodeClickEvent() {
    if (scene) {
        scene.onPointerPick = null
    }
    if (advancedTexture) {
        const controls = advancedTexture.getDescendants()
        for (const control of controls) {
            control.onPointerClickObservable.clear()
        }
    }
}

/**
 * 设置 mesh 的 点击事件
 */
function setMeshClickEvent() {
    scene.onPointerPick = (evt: IPointerEvent, pickInfo: PickingInfo) => {
        if (pickInfo && pickInfo.hit && evt.button === 0) {
            const mesh = pickInfo.pickedMesh
            const sceneNodeInfo = mesh?.metadata
            emit('triggerEvent', sceneNodeInfo.id)
        }
    }
}
/**
 * 设置 gui 面板的点击事件
 */
function setGuiNodeClickEvent() {
    if (!advancedTexture) return
    // 查找气泡容器
    const controls = advancedTexture.getDescendants()
    for (const control of controls) {
        // 先清除旧的监听器
        control.onPointerClickObservable.clear()
        // 再添加新的监听器
        control.onPointerClickObservable.add(_evt => {
            const nameArr = control.name.split('_')
            if (nameArr.length > 1) {
                const id = nameArr[1]
                emit('triggerEvent', id)
            }
        })
    }
}

/**
 * 创建默认灯光(暂时不用了)
 */

// function createDefaultLight() {
//     /**
//      * 新建灯光
//      */
//     const hemiLight1 = new HemisphericLight('HemiLight1', new Vector3(0, 0, 0), scene)
//     hemiLight1.id = uuidv4()
//     hemiLight1.diffuse = new Color3(0.5019607843137255, 0.6705882352941176, 1)
//     hemiLight1.groundColor = new Color3(0, 0, 0) // (HEX : #000000 , debugNode as BABYLON.HemisphericLight)
//     hemiLight1.intensity = 0.5 // (debugNode as BABYLON.HemisphericLight)
//     hemiLight1.direction = new Vector3(0, 1, 0) // (debugNode as BABYLON.HemisphericLight)
//     const directionalLight = new DirectionalLight(
//         'directional light',
//         new Vector3(1, 1, 0.5),
//         scene
//     )
//     directionalLight.id = uuidv4()
//     directionalLight.specular = new Color3(1, 1, 1) // (HEX : #FFFFFF , debugNode as BABYLON.DirectionalLight)
//     directionalLight.intensity = 1.5
//     directionalLight.direction = new Vector3(-1, -1.5, -1) // (debugNode as BABYLON.DirectionalLight)
//     directionalLight.diffuse = new Color3(1, 1, 1) // (HEX : #FFFFFF , debugNode as BABYLON.DirectionalLight)
//     directionalLight.shadowEnabled = true // (debugNode as BABYLON.DirectionalLight)
//     directionalLight.shadowMinZ = -2317.621925722191 // (debugNode as BABYLON.DirectionalLight)
//     directionalLight.shadowMaxZ = 1758.9161080280562 // (debugNode as BABYLON.DirectionalLight)
//     directionalLight.autoCalcShadowZBounds = true // (debugNode as BABYLON.DirectionalLight)
//     // 正确创建 ShadowGenerator
//     const shadowGenerator = new ShadowGenerator(1024, directionalLight)
//     shadowGenerator.transparencyShadow = true // (debugNode as BABYLON.Unknown)
//     shadowGenerator.filter = 4 // (debugNode as BABYLON.Unknown)
//     shadowGenerator.bias = 0.00005 // (debugNode as BABYLON.Unknown)
//     shadowGenerator.normalBias = 0 // (debugNode as BABYLON.Unknown)
//     shadowGenerator.darkness = 0 // (debugNode as BABYLON.Unknown)

//     // 可选：设置阴影参数
//     shadowGenerator.useBlurExponentialShadowMap = true
//     shadowGenerator.blurKernel = 32
// }

function handleVisibilityChange() {
    if (document.hidden) {
        console.log('页面隐藏，停止渲染循环')
        stopRenderLoop()
    } else {
        console.log('页面显示，恢复渲染循环')
        // 延迟恢复，确保页面完全激活后恢复渲染
        setTimeout(() => {
            if (engine && !engine.isDisposed && scene && !scene.isDisposed) {
                startRenderLoop()
            } else {
                console.warn('检测到引擎或场景无效，尝试重新初始化')
                initModel()
            }
        }, 200)
    }
}

// 在 onMounted 后添加
onMounted(() => {
    initModel()

    // 监听页面可见性变化
    document.addEventListener('visibilitychange', handleVisibilityChange)

    // 监听 WebGL 上下文丢失和恢复
    nextTick(() => {
        if (canvasRef.value) {
            // 注意这里使用 passive: false
            canvasRef.value.addEventListener('webglcontextlost', handleContextLost, {
                passive: false
            })
            canvasRef.value.addEventListener('webglcontextrestored', handleContextRestored, false)
        }
    })
})

onUnmounted(() => {
    // 停止渲染循环
    stopRenderLoop()

    // 清理所有 MQTT 订阅
    if (scene) {
        const nodes = scene.getNodes()
        for (const node of nodes) {
            if (node.metadata?.customNodeInfo) {
                unsubscribeAllByObjectId(node.id)
            }
        }
    }

    // 移除 resize 事件监听器
    if (resizeHandler) {
        window.removeEventListener('resize', resizeHandler)
        resizeHandler = null
    }

    // 清理场景事件
    clearNodeClickEvent()

    // 移除所有事件监听器
    document.removeEventListener('visibilitychange', handleVisibilityChange)

    if (canvasRef.value) {
        canvasRef.value.removeEventListener('webglcontextlost', handleContextLost, false)
        canvasRef.value.removeEventListener('webglcontextrestored', handleContextRestored, false)
    }

    // 清理资源
    if (scene && !scene.isDisposed) {
        scene.dispose()
    }
    scene = null

    if (engine && !engine.isDisposed) {
        engine.dispose()
    }
    engine = null

    if (gizmoManager) {
        gizmoManager.dispose()
        gizmoManager = null
    }

    if (advancedTexture) {
        advancedTexture.dispose()
        advancedTexture = null
    }

    canvasRef.value = null
    isRenderLoopRunning = false
})

// /**
//  * 加载远程函数
//  * @param bimModelUrl
//  */
// async function loadRemoteFunc(bimModelUrl: string) {
//     const baseUrl = bimModelUrl.slice(0, bimModelUrl.lastIndexOf('/'))
//     const patchUrl = `${baseUrl}/hotBimPatch.js?t=${Date.now()}`
// }

/**
 * 执行外部方法
 */
async function executeExternalMethod(code: string) {
    if (!code) return
    await runRemoteScript(code, {
        scene,
        BABYLON,
        MATERIALS
    })
}

defineExpose({
    getSceneNodeById,
    setNodeVisible,
    getCategoryToNodes,
    nodeIsEnabled,
    getRootNode,
    selectModelNode,
    getPickPosInfo,
    enterPlaceMode,
    exitPlaceMode,
    nodeIsVisible,
    getNodePosInfo,
    getNodeRotationInfo,
    getNodeScaleInfo,
    getNodeOpacity,
    setNodeEnable,
    setNodeOpacity,
    setNodePos,
    setNodeRotation,
    setNodeScale,
    moveNodeToNewParent,
    updateNodeName,
    setNodeControl,
    setNodeMaterialColor,
    setNodeTexture,
    deleteNode,
    showLightGizmo, // 显示灯光的控制器 暂时没用
    createCamera,
    applyCameraView,
    clearAllNodeBorders, // 清除所有边框效果
    setCameraMinZ,
    setCameraMaxZ,
    setCameraAutoRotate,
    setCameraTarget,
    setCameraAngularSensibility,
    setCameraBetaLimit,
    setCameraAlphaLimit,
    setCameraRadiusLimit,
    setCameraLowerTargetYLimit,
    setCameraPosition,
    getActiveCameraPositionAndTarget,
    setCameraBaseConfig,
    setCameraPanningSensibility,
    setCameraWheelPrecision,
    switchCameraUniversal,
    updatePlan,
    getActiveCameraInfo,
    initNodeInfo,
    makeAllMeshesSelectable,
    closeMeshSelectable,
    deleteGUINode,
    executeExternalMethod
})
</script>

<style lang="scss" scoped></style>

<style lang="scss">
.model-loading {
    height: 100%;
    background: rgb(0, 0, 0);
    &.ant-spin-nested-loading > div > .ant-spin {
        max-height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
    }
}
</style>
