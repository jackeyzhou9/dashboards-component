import { ref } from 'vue'

const useTreeSelect = () => {
    const openSelect = ref(false)
    // 关闭下拉框
    function closeMenu(e: MouseEvent) {
        const target = e.target as HTMLElement
        if (
            target.closest('.select-cus-device-popup') ||
            target.closest('.select-tree-dropdown') ||
            target.closest('.customize-select')
        ) {
            return
        }
        openSelect.value = false
    }
    // 点击下拉框
    function onClickSelect() {
        openSelect.value = !openSelect.value
        if (openSelect.value) {
            document.addEventListener('click', closeMenu)
        }
    }

    // const formItemContext = useInjectFormItemContext()
    /**
     * 失去焦点关闭菜单
     */
    function onBlur() {
        // formItemContext.onFieldBlur()
        // currentOption.value = undefined
        openSelect.value = false
    }
    // fix: 选项框乱跑
    const getPopupContainer = (triggerNode: HTMLElement) => {
        // default document.body
        return triggerNode.parentNode as HTMLElement
    }
    return {
        openSelect,
        onClickSelect,
        onBlur,
        closeMenu,
        getPopupContainer
    }
}

export default useTreeSelect
