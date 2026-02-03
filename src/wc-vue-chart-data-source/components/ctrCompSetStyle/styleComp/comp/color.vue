<template>
    <div class="color-box">
        <colorPicker v-model="colorVal" />
        <span>
            {{ rgbaToHex(colorVal) }}
        </span>
    </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import colorPicker from '@/wc-vue-grid-style-sider/components/colorPicker.vue'
import { rgbaToHex } from '@/grid-layout/helpers/color'
interface Props {
    defaultValue?: string
}
const prop = defineProps<Props>()
const colorVal = ref(prop.defaultValue || '')
interface Emits {
    (e: 'changeStyleConfig', value: string): void
}
const emit = defineEmits<Emits>()
watch(colorVal, () => {
    emit('changeStyleConfig', rgbaToHex(colorVal.value))
})
</script>
<style scoped lang="scss">
.color-box {
    position: relative;
    width: 86px;
    height: 32px;
    > span {
        position: absolute;
        z-index: 100;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        font-size: 12px;
        line-height: 12px;
        pointer-events: none;
        color: #fff;
        mix-blend-mode: difference;
    }
    :deep(.el-color-picker) {
        width: 100%;
        .el-color-picker__trigger {
            border-radius: 8px;
            padding: 2px;
            width: 100%;
            > span,
            .el-color-picker__color-inner {
                border-radius: inherit;
                border: none;
            }
        }
        .el-icon {
            display: none;
        }
    }
}
</style>
