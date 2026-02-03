<template>
    <div class="query-form-stub">
        QueryForm Stub
        <slot name="btn-group"></slot>
    </div>
</template>
<script setup lang="ts">
// Stub component
defineProps(['modelValue', 'isCache', 'isMQTTQuery', 'encoderList'])
defineEmits(['update:modelValue', 'run'])
const getDeviceFormData = async () => []
const getQueryForm = async () => {}
defineExpose({ getDeviceFormData, getQueryForm })
</script>
