<template>
    <div class="separate" :style="style"></div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps({
    direction: {
        type: String as () => 'horizontal' | 'vertical',
        default: 'horizontal'
    },
    size: {
        type: [Number, String],
        default: 16
    }
})

const style = computed(() => ({
    [props.direction === 'horizontal' ? 'height' : 'width']: 
        typeof props.size === 'number' ? `${props.size}px` : props.size
}))
</script>

<style scoped>
.separate {
    flex-shrink: 0;
}
</style>
