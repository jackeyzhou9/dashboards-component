<template>
    <div class="wc-chart-iframe" ref="rootElement">
        <div class="ctr-iframe" v-if="iframeUrl">
            <iframe
                :src="iframeUrl"
                :key="iframeUrl"
                @load="onIframeLoad"
                v-bind="iframeAttrs"
            ></iframe>
        </div>
    </div>
</template>

<script setup lang="ts">
import { PropType, ref, computed } from 'vue'
import { IFrameOptionsType } from '@/types'
import { urlReg } from '@/lib/common'

const props = defineProps({
    options: {
        type: Object as PropType<IFrameOptionsType>,
        default: null
    }
})
const rootElement = ref<any>()
const init = ref(false)
const iframeUrl = computed(() => {
    if (!props.options?.url || !urlReg.test(props.options?.url)) {
        console.warn('[iframe] 无效的 URL:', props.options?.url)
        return ''
    }
    let url = props.options?.url
    // 是否有 http 或 https
    if (!/^https?:\/\//.test(url)) {
        url = `http://${url}`
    }
    if (!props.options?.params?.length) return url
    return `${url}?${props.options?.params.map(item => `${item.key}=${item.value}`).join('&')}`
})
const iframeAttrs = computed(() => {
    // return { sandbox: '' }
    return {}
})

function onIframeLoad() {
    init.value = true
    console.log('[iframe] 页面加载完成:', iframeUrl.value)
}
</script>

<style scoped>
.wc-chart-iframe {
    width: 100%;
    height: 100%;
}
.wc-chart-iframe .ctr-iframe {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
}
.wc-chart-iframe .ctr-iframe > iframe {
    width: 100%;
    height: 100%;
    border: none;
    outline: none;
}
</style>
