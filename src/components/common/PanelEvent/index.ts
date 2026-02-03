import { defineComponent, h } from 'vue'

export const PanelClickEventList = defineComponent({
    name: 'PanelClickEventList',
    props: ['list', 'panelId'],
    emits: ['update:list'],
    setup(props, { emit }) {
        return () => h('div', 'PanelClickEventList Stub')
    }
})
