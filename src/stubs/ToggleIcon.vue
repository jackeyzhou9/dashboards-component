<template>
    <div class="toggle-icon-stub">
        <!-- ToggleIcon Stub -->
        <span v-if="isOpen">Close</span>
        <span v-else>Open</span>
    </div>
</template>
<script setup lang="ts">
defineProps<{ isOpen?: boolean }>()
</script>
