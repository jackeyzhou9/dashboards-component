<template>
    <canvas
        ref="canvasRef"
        style="
            width: auto;
            height: auto;
            position: absolute;
            top: 50%;
            left: -10px;
            transform: translateY(-50%);
        "
    ></canvas>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'

const canvasRef = ref<HTMLCanvasElement | null>(null)
const canvasSize = 10
const props = defineProps<{
    iconColor?: string
    icon?: string
}>()
// 空心圆
const createEmptyCircle = (canvas, ctx) => {
    canvas.width = canvasSize + 10
    canvas.height = canvasSize + 10
    const centerX = canvas.width / 2
    const centerY = canvas.height / 2
    const radius = 4 // 圆的半径为8像素
    ctx.beginPath()
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI, false)
    ctx.strokeStyle = props.iconColor || 'skyblue' // 圆的边框颜色
    ctx.stroke()
    ctx.closePath()
}
// 实心圆
const createCircle = (canvas, ctx) => {
    canvas.width = canvasSize + 10
    canvas.height = canvasSize + 10
    const centerX = canvas.width / 2
    const centerY = canvas.height / 2
    const radius = 4 // 圆的半径为8像素
    ctx.beginPath()
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI, false)
    ctx.fillStyle = props.iconColor || 'skyblue' // 圆的填充颜色
    ctx.fill()
    ctx.closePath()
}
// 三角形
const createTriangle = (canvas, ctx) => {
    canvas.width = canvasSize + 10
    canvas.height = canvasSize + 10
    ctx.beginPath()
    ctx.moveTo(5, 15) // 左下角
    ctx.lineTo(15, 15) // 右下角
    ctx.lineTo(10, 5) // 顶部
    ctx.closePath()
    ctx.fillStyle = props.iconColor || 'skyblue' // 三角形的填充颜色
    ctx.fill()
}
// 正方形
const createRect = (canvas, ctx) => {
    canvas.width = canvasSize + 10
    canvas.height = canvasSize + 10
    const sideLength = 10 // 正方形的边长为10像素
    ctx.beginPath()
    ctx.rect(
        (canvas.width - sideLength) / 2,
        (canvas.height - sideLength) / 2,
        sideLength,
        sideLength
    )
    ctx.fillStyle = props.iconColor || 'skyblue' // 正方形的填充颜色
    ctx.fill()
    ctx.closePath()
}
// 菱形
const createDiamond = (canvas, ctx) => {
    canvas.width = canvasSize + 10
    canvas.height = canvasSize
    const centerX = canvas.width / 2
    const centerY = canvas.height / 2
    const halfWidth = 4 // 菱形的半宽度为5像素
    const halfHeight = 5 // 菱形的半高度为10像素
    ctx.beginPath()
    ctx.moveTo(centerX, centerY - halfHeight)
    ctx.lineTo(centerX + halfWidth, centerY)
    ctx.lineTo(centerX, centerY + halfHeight)
    ctx.lineTo(centerX - halfWidth, centerY)
    ctx.closePath()
    ctx.fillStyle = props.iconColor || 'skyblue' // 菱形的填充颜色
    ctx.fill()
}
const changeIcon = () => {
    const canvas = canvasRef.value
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    switch (props.icon) {
        case 'diamond':
            createDiamond(canvas, ctx)
            break
        case 'circle':
            createCircle(canvas, ctx)
            break
        case 'rect':
            createRect(canvas, ctx)
            break
        case 'triangle':
            createTriangle(canvas, ctx)
            break
        case 'emptyCircle':
            createEmptyCircle(canvas, ctx)
            break
        default:
            ctx.clearRect(0, 0, canvas.width, canvas.height)
            break
    }
}
watch([() => props.icon, () => props.iconColor], () => {
    changeIcon()
})
onMounted(() => {
    changeIcon()
})
</script>
