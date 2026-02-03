<template>
    <el-scrollbar>
        <vue-json-pretty showIcon :deep="2" :showDoubleQuotes="false" :data="showData" />
    </el-scrollbar>
</template>

<script setup lang="ts">
import VueJsonPretty from 'vue-json-pretty'
import 'vue-json-pretty/lib/styles.css'
defineProps<{
    showData: any
}>()
</script>
<style scoped lang="scss"></style>
