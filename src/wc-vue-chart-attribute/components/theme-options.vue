<template>
    <el-collapse v-model="activeName">
        <el-collapse-item title="主题配置" name="theme">
            <div class="common-item">
                <div class="common-head">
                    <div class="name">类型</div>
                </div>
                <el-segmented
                    v-model="configObj!.type"
                    :options="typeList"
                    @change="emitConfigChange"
                />
            </div>
        </el-collapse-item>
    </el-collapse>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElCollapse, ElCollapseItem, ElSegmented } from 'element-plus'
import { ThemeConfigType } from '@/types'
import { themeTypeDefault } from "@/defaultDefine"
const activeName = ref(['theme'])
const prop = defineProps<{
    config?: string
}>()
const configObj = ref<ThemeConfigType>(
    JSON.parse(prop.config || 'null') || {
        type: themeTypeDefault
    }
)
const typeList = [
    {
        value: 'westeros',
        label: 'westeros'
    },
    {
        value: 'macarons',
        label: 'macarons'
    }
]
const emit = defineEmits<{
    (e: 'configChange', value: ThemeConfigType): void
}>()
const emitConfigChange = () => {
    emit('configChange', { ...configObj.value })
}
</script>
<style scoped lang="scss"></style>
