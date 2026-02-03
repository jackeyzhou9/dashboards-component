<template>
    <p class="dec">{{ tips }}</p>
</template>

<script setup lang="ts">
defineProps<{
    tips: string
}>()
</script>
<style scoped lang="scss">
.dec {
    font-weight: 400;
    font-size: 10px;
    color: #868b91;
    line-height: 16px;
    margin: 0;
}
</style>
