export const acountCloums = (
    rootElement,
    { cloums, cloumsAaption, total },
    defaultColms?: number
) => {
    if (!rootElement?.value?.clientWidth) {
        return { sendRow: 0, height: '', cloums: total }
    }
    let cloumsNum = 0
    if (cloums && !cloumsAaption) {
        cloumsNum = cloums as number
    } else {
        let flag = true
        cloumsNum = defaultColms || 5
        const contentWidth = rootElement.value.clientWidth
        while (flag) {
            const singleWidth = Math.floor(contentWidth / cloumsNum)
            if (singleWidth > 130) {
                flag = false
            } else {
                cloumsNum--
            }
            if (!cloumsNum) {
                cloumsNum = 1
                flag = false
            }
        }
    }
    if (cloumsNum > total) cloumsNum = total
    const row = Math.ceil(total / cloumsNum)
    return {
        sendRow: row,
        cloums: cloumsNum,
        height: Math.floor(100 / row)
    }
}
export function isValidTimeFormat(timeString) {
    // 正则表达式匹配 YYYY-MM-DD HH:mm:ss 格式
    const regex = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/

    // 检查字符串是否符合正则表达式
    if (!regex.test(timeString)) {
        return false
    }

    // 进一步验证日期和时间的有效性
    const [datePart, timePart] = timeString.split(' ')
    const [year, month, day] = datePart.split('-').map(Number)
    const [hour, minute, second] = timePart.split(':').map(Number)

    // 检查月份、日期、小时、分钟、秒是否在有效范围内
    if (
        month < 1 ||
        month > 12 ||
        day < 1 ||
        day > 31 ||
        hour < 0 ||
        hour > 23 ||
        minute < 0 ||
        minute > 59 ||
        second < 0 ||
        second > 59
    ) {
        return false
    }

    // 检查特定月份的日期是否有效
    const isLeapYear = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
    const daysInMonth = [31, isLeapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    if (day > daysInMonth[month - 1]) {
        return false
    }

    return true
}
// 计算缩放比例   content当前容器内容的宽高，显示内容原始的宽高
export function calculateScale(content, container) {
    if (content.width > container.width && content.height > container.height) {
        return 1
    }
    // 计算宽度和高度方向的缩放比例
    const scaleX = content.width / container.width
    const scaleY = content.height / container.height

    // 取较小的缩放比例，确保内容完全放入容器
    return Math.min(scaleX, scaleY)
}

// 格式化金额
export function getAmountFormat(val) {
    let num = val
    // 数字类型格式化
    if (typeof +val === 'number' && !isNaN(+val)) {
        num = (+num).toLocaleString()
    }
    return num
}
