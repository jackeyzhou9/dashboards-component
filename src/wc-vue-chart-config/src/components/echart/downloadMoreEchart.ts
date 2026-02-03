export const dowloadEchart = async (base64Images: string[] = []) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const promiseAll: Promise<HTMLImageElement>[] = []
    // 加载并合并每个图片
    for (let i = 0; i < base64Images.length; i++) {
        const img = new Image()
        img.src = base64Images[i]
        promiseAll.push(
            new Promise((resolve, reject) => {
                img.onload = () => resolve(img)
                img.onerror = reject
            })
        )
    }
    const imgList = await Promise.all(promiseAll)
    // 一排显示几个
    const row = 4
    // 设置canvas大小
    canvas.height = Math.ceil(imgList.length / row) * imgList[0]?.height
    canvas.width = imgList[0]?.width * row

    imgList.forEach((ele, index) => {
        // 根据行数控制位置
        ctx!.drawImage(
            ele,
            ele.width * (index % row),
            ele.height * Math.floor(index / row),
            ele.width,
            ele.height
        )
    })
    const link = document.createElement('a') // 创建一个a标签
    link.href = canvas.toDataURL('image/png')
    link.download = 'gauge' // 把a标签的download属性设置为filename
    link.target = '_blank' // 在新的浏览器窗口或标签页中打开链接
    link.click() // 模拟点击a标签，触发浏览器的下载功能
    link.remove() // 从DOM中删除a标签
}
