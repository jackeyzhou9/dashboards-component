import { getNowByTimeZone } from '@/adapters/package-shared'
const romanMap = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']

export interface ClockOptions {
    timeDiff: number
    timeZone: string // 时区，例如 'Asia/Shanghai'
    size: number
    showNumbers: boolean
    numberType: 'arabic' | 'roman'
    numberColor: string
    showTicks: boolean
    tickColor: string
    backgroundColor: string
    hourHandColor: string
    minuteHandColor: string
    secondHandColor: string
    borderColor?: string
    borderWidth?: number
    centerDotColor?: string
    smoothSeconds?: boolean // 秒针是否平滑
}

export function drawClock(ctx: CanvasRenderingContext2D, options: ClockOptions) {
    const {
        timeDiff,
        timeZone,
        size,
        showNumbers,
        numberType,
        numberColor,
        tickColor,
        showTicks,
        backgroundColor,
        hourHandColor,
        minuteHandColor,
        secondHandColor,
        borderColor = '#ccc',
        borderWidth = 2,
        centerDotColor = '#000',
        smoothSeconds = false
    } = options

    const dpr = window.devicePixelRatio || 1
    const canvas = ctx.canvas
    const radius = size / 2

    // 设置 canvas 实际尺寸
    canvas.width = size * dpr
    canvas.height = size * dpr
    canvas.style.width = `${size}px`
    canvas.style.height = `${size}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    ctx.clearRect(0, 0, size, size)

    // 表盘背景
    ctx.beginPath()
    ctx.arc(radius, radius, radius - borderWidth, 0, Math.PI * 2)
    ctx.fillStyle = backgroundColor
    ctx.fill()
    if (borderWidth > 0) {
        ctx.strokeStyle = borderColor
        ctx.lineWidth = borderWidth
        ctx.stroke()
    }
    ctx.closePath()

    // 刻度
    if (showTicks) {
        for (let i = 0; i < 60; i++) {
            const angle = (i * Math.PI) / 30
            if (i % 5 === 0) {
                if (numberType === 'roman') {
                    // 罗马表盘：小时刻度为长线
                    ctx.beginPath()
                    ctx.moveTo(
                        radius + (radius - size * 0.08) * Math.sin(angle),
                        radius - (radius - size * 0.08) * Math.cos(angle)
                    )
                    ctx.lineTo(
                        radius + (radius - size * 0.02) * Math.sin(angle),
                        radius - (radius - size * 0.02) * Math.cos(angle)
                    )
                    ctx.strokeStyle = tickColor
                    ctx.lineWidth = Math.max(2, size * 0.01)
                    ctx.stroke()
                } else {
                    // 阿拉伯表盘：小时刻度为圆点
                    ctx.beginPath()
                    ctx.arc(
                        radius + (radius - size * 0.033) * Math.sin(angle),
                        radius - (radius - size * 0.033) * Math.cos(angle),
                        size * 0.013,
                        0,
                        Math.PI * 2
                    )
                    ctx.fillStyle = tickColor
                    ctx.fill()
                }
            } else {
                // 小刻度线
                ctx.beginPath()
                ctx.moveTo(
                    radius + (radius - size * 0.046) * Math.sin(angle),
                    radius - (radius - size * 0.046) * Math.cos(angle)
                )
                ctx.lineTo(
                    radius + (radius - size * 0.013) * Math.sin(angle),
                    radius - (radius - size * 0.013) * Math.cos(angle)
                )
                ctx.strokeStyle = tickColor
                ctx.lineWidth = Math.max(1, size * 0.0067)
                ctx.stroke()
            }
        }
    }

    // 数字
    if (showNumbers) {
        ctx.fillStyle = numberColor
        ctx.font = `${Math.max(8, size * 0.07)}px Arial`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        for (let i = 1; i <= 12; i++) {
            const angle = (i * Math.PI) / 6
            const num = numberType === 'roman' ? romanMap[i % 12] : String(i)
            const x = radius + (radius - size * 0.133) * Math.sin(angle)
            const y = radius - (radius - size * 0.133) * Math.cos(angle)
            ctx.fillText(num, x, y)
        }
    }

    // 绘制指针
    drawHands(
        ctx,
        timeDiff,
        timeZone,
        radius,
        hourHandColor,
        minuteHandColor,
        secondHandColor,
        smoothSeconds,
        radius,
        radius,
        'template'
    )

    // 中心圆点
    ctx.beginPath()
    ctx.arc(radius, radius, radius * 0.03, 0, Math.PI * 2)
    ctx.fillStyle = centerDotColor
    ctx.fill()
}

// ...existing code...
export function drawHands(
    ctx: CanvasRenderingContext2D,
    timeDiff: number,
    timeZone: string,
    radius: number,
    hourColor: string,
    minuteColor: string,
    secondColor: string,
    smoothSeconds: boolean,
    centerX: number,
    centerY: number,
    dialType: 'template' | 'custom'
) {
    const now = getNowByTimeZone(timeDiff, timeZone)
    const seconds = now.second()
    const milliseconds = now.millisecond()
    const minutes = now.minute()
    const hours = now.hour()

    // 角度（分钟/小时包含下位的推进量，秒针可平滑）
    const secAngle = smoothSeconds
        ? ((seconds + milliseconds / 1000) * Math.PI) / 30
        : (seconds * Math.PI) / 30
    const minAngle = ((minutes + seconds / 60) * Math.PI) / 30
    const hourAngle = (((hours % 12) + minutes / 60 + seconds / 3600) * Math.PI) / 6

    // 长度：秒针为 full radius，分针/时针较短
    const secZoom = dialType === 'template' ? 0.8 : 1
    const secLen = radius * secZoom
    const minLen = radius * 0.6
    const hourLen = radius * 0.45

    // 时针
    ctx.beginPath()
    ctx.lineWidth = Math.max(1, radius * 0.05)
    ctx.lineCap = 'round'
    ctx.moveTo(centerX, centerY)
    ctx.lineTo(centerX + hourLen * Math.sin(hourAngle), centerY - hourLen * Math.cos(hourAngle))
    ctx.strokeStyle = hourColor
    ctx.stroke()

    // 分针
    ctx.beginPath()
    ctx.lineWidth = Math.max(1, radius * 0.04)
    ctx.moveTo(centerX, centerY)
    ctx.lineTo(centerX + minLen * Math.sin(minAngle), centerY - minLen * Math.cos(minAngle))
    ctx.strokeStyle = minuteColor
    ctx.stroke()

    // 秒针（从中心到外缘）
    ctx.beginPath()
    ctx.lineWidth = Math.max(1, radius * 0.02)
    ctx.moveTo(centerX, centerY)
    ctx.lineTo(centerX + secLen * Math.sin(secAngle), centerY - secLen * Math.cos(secAngle))
    ctx.strokeStyle = secondColor
    ctx.stroke()
}
//

export interface CusClockOptions {
    timeDiff: number
    timeZone: string // 时区，例如 'Asia/Shanghai'
    dialUrl: string
    pointerSize: number
    imgW: number
    imgH: number
    hourHandColor: string
    minuteHandColor: string
    secondHandColor: string
    centerDotColor?: string
    smoothSeconds?: boolean // 秒针是否平滑
}
export function drawCustClock(ctx: CanvasRenderingContext2D, options: CusClockOptions) {
    const {
        dialUrl,
        timeDiff,
        timeZone,
        pointerSize,
        imgW,
        imgH,
        hourHandColor,
        minuteHandColor,
        secondHandColor,
        centerDotColor = '#000',
        smoothSeconds = false
    } = options

    const dpr = window.devicePixelRatio || 1
    const canvas = ctx.canvas

    // 设置 canvas 实际尺寸
    canvas.width = imgW * dpr
    canvas.height = imgH * dpr
    canvas.style.width = `${imgW}px`
    canvas.style.height = `${imgH}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    ctx.clearRect(0, 0, imgW, imgH)

    // 表盘背景
    const img = new Image()
    img.src = dialUrl

    // img.onload = () => {
    // 把表盘绘制到 canvas 中心
    const centerX = imgW / 2
    const centerY = imgH / 2

    // 绘制指针
    drawHands(
        ctx,
        timeDiff,
        timeZone,
        pointerSize / 2,
        hourHandColor,
        minuteHandColor,
        secondHandColor,
        smoothSeconds,
        centerX,
        centerY,
        'custom'
    )

    // 中心圆点（真正居中）
    ctx.beginPath()
    ctx.arc(centerX, centerY, Math.min(imgW, imgH) * 0.015, 0, Math.PI * 2)
    ctx.fillStyle = centerDotColor
    ctx.fill()
}

/**
 * 判断当前是在白天还是晚上
 * dayTime: 白天开始的时间 HH:mm
 * nightTime: 晚上开始的时间 HH:mm
 * 如果 dayTime 大于 nightTime 则认为是跨天 [nightTime, dayTime] 区间内的是夜间 否则是白天
 * 如果 dayTime 小于 nightTime 则认为是同天 [dayTime, nightTime] 区间内的是白天 否则是晚上
 * 如果 dayTime 和 nightTime 有一个为空的话 那么 就认为是 白天
 * @param dayTime 白天开始的时间 HH:mm
 * @param nightTime 晚上开始的时间 HH:mm
 * @param curDate 当前日期，格式为 'HH:mm'
 * @returns 是否为白天
 */
export function isDayTime(dayTime: string, nightTime: string, curDate: string) {
    // 如果 dayTime 和 nightTime 有一个为空的话 那么 就认为是 白天
    if (!dayTime || !nightTime) {
        return true
    }
    const dayTimeObj = dayTime.split(':')
    const nightTimeObj = nightTime.split(':')
    const curDateObj = curDate.split(':')

    const dayTimeHour = parseInt(dayTimeObj[0], 10)
    const dayTimeMinute = parseInt(dayTimeObj[1], 10)
    const nightTimeHour = parseInt(nightTimeObj[0], 10)
    const nightTimeMinute = parseInt(nightTimeObj[1], 10)
    const curDateHour = parseInt(curDateObj[0], 10)
    const curDateMinute = parseInt(curDateObj[1], 10)

    // 将小时分钟统一转换成分钟计算
    const dayTimeMinuteTotal = dayTimeHour * 60 + dayTimeMinute
    const nightTimeMinuteTotal = nightTimeHour * 60 + nightTimeMinute
    const curDateMinuteTotal = curDateHour * 60 + curDateMinute

    // 如果 dayTime 大于 nightTime 则认为是跨天 [nightTime, dayTime] 区间内的是夜间 否则是白天
    if (dayTimeMinuteTotal > nightTimeMinuteTotal) {
        return !(
            curDateMinuteTotal >= nightTimeMinuteTotal && curDateMinuteTotal < dayTimeMinuteTotal
        )
    }

    // 如果 dayTime 小于 nightTime 则认为是同天 [dayTime, nightTime] 区间内的是白天 否则是晚上
    return curDateMinuteTotal >= dayTimeMinuteTotal && curDateMinuteTotal < nightTimeMinuteTotal
}
