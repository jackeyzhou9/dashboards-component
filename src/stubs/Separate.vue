<template>
    <div class="separate-component">
        <span class="separate-title">{{ title }}</span>
        <slot />
        <div v-if="!notButtomLine" class="separate-line" />
    </div>
</template>

<script setup lang="ts">
interface Props {
    title?: string
    notButtomLine?: boolean
}
defineProps<Props>()
</script>

<style scoped>
.separate-component {
    display: flex;
    align-items: center;
    gap: 8px;
}
.separate-title {
    font-weight: 500;
    font-size: 14px;
    color: var(--text-color-primary, #303133);
}
.separate-line {
    flex: 1;
    height: 1px;
    background: var(--border-color-light, #e4e7ed);
}
</style>

