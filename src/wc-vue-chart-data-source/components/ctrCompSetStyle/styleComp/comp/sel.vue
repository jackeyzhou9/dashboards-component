<template>
    <div
        class="sel-box"
        :class="{
            hideSuffix: hideSuffix ?? false
        }"
        :style="{
            width: width ?? '120px'
        }"
    >
        <el-select v-model="selVal" @change="emit('changeStyleConfig', selVal)">
            <el-option
                v-for="item in options"
                :key="item.value"
                :label="item.label"
                :value="item.value"
            />
        </el-select>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElSelect, ElOption } from 'element-plus'
interface Props {
    defaultValue?: any
    hideSuffix?: boolean
    width?: string
    options: {
        label: string
        value: any
    }[]
}
const prop = defineProps<Props>()
const selVal = ref(prop.defaultValue)
interface Emits {
    (e: 'changeStyleConfig', value: any): void
}
const emit = defineEmits<Emits>()
</script>
<style scoped lang="scss">
.sel-box {
    width: 120px;
    :deep(.el-select) {
        width: 100%;
        min-width: auto;
    }
    &.hideSuffix :deep(.el-select__suffix) {
        display: none;
    }
}
</style>
