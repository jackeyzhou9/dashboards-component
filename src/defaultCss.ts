export const commonSetStyle = (root, name, css) => {
    if (!root) return
    let style = root.querySelector(`#${name}`)
    if (!style) {
        style = document.createElement('style')
        style.id = name
        root.appendChild(style)
    }
    style.textContent = css
}
