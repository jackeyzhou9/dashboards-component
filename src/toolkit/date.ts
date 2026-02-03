// 时区偏移量
export function timeFormatZoneOffset() {
    const offset = new Date().getTimezoneOffset() / -60 // 当前时区偏移量
    return `UTC${timeZoneOffset(offset)}`
}

//  返回时区 +08:00   -07:00
function timeZoneOffset(time: number) {
    if (time === 0) {
        return `00:00`
    }
    if (time > 0) {
        return time < 9 ? `+0${time}:00` : `+${time}:00`
    }
    if (time < 0) {
        const abs = Math.abs(time)
        return time < 9 ? `-0${abs}:00` : `-${abs}:00`
    }
}
