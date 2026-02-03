/**
 * 文件地址下载文件
 * @param {*} sUrl 文件地址
 */
export function downloadByUrl({
    url,
    target = '_blank',
    fileName
}: {
    url: string
    target?: '_blank' | '_self'
    fileName?: string
}): boolean {
    const isChrome = window.navigator.userAgent.toLowerCase().indexOf('chrome') > -1
    const isSafari = window.navigator.userAgent.toLowerCase().indexOf('safari') > -1

    if (/(iP)/g.test(window.navigator.userAgent)) {
        console.error('Your browser does not support download!')
        return false
    }
    if (isChrome || isSafari) {
        const link = document.createElement('a')
        link.href = url
        link.target = target

        if (link.download !== undefined) {
            link.download = fileName || url.substring(url.lastIndexOf('/') + 1, url.length)
        }

        if (document.createEvent) {
            const e = document.createEvent('MouseEvents')
            e.initEvent('click', true, true)
            link.dispatchEvent(e)
            return true
        }
    }
    if (url.indexOf('?') === -1) {
        url += '?download'
    }

    window.open(url, target)
    return true
}

/**
 * 后台接口文件流下载
 * @param {*} data 文件流
 * @param {*} filename 文件名
 * @param {*} mime 文件类型
 * @param {*} bom 文件头
 */
export function downloadByData(data: BlobPart, filename: string, mime?: string, bom?: BlobPart) {
    const blobData = typeof bom !== 'undefined' ? [bom, data] : [data]
    const blob = new Blob(blobData, { type: mime || 'application/octet-stream;charset=utf-8' })

    const blobURL = window.URL.createObjectURL(blob)
    const tempLink = document.createElement('a')
    tempLink.style.display = 'none'
    tempLink.href = blobURL
    tempLink.setAttribute('download', filename)
    if (typeof tempLink.download === 'undefined') {
        tempLink.setAttribute('target', '_blank')
    }
    document.body.appendChild(tempLink)
    tempLink.click()
    document.body.removeChild(tempLink)
    window.URL.revokeObjectURL(blobURL)
}
