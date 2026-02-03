<template>
    <a-modal
        v-model:open="visible"
        title="选择设备"
        width="800px"
        :footer="null"
        @cancel="handleCancel"
    >
        <div class="device-select-modal">
            <div class="device-list">
                <p>设备选择组件 (Stub)</p>
                <a-button type="primary" @click="handleConfirm">确认</a-button>
            </div>
        </div>
    </a-modal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { Modal as AModal, Button as AButton } from 'ant-design-vue'

const props = defineProps({
    visible: {
        type: Boolean,
        default: false
    }
})

const emit = defineEmits(['update:visible', 'confirm'])

const visible = ref(props.visible)

watch(() => props.visible, v => visible.value = v)
watch(() => visible.value, v => emit('update:visible', v))

function handleCancel() {
    visible.value = false
}

function handleConfirm() {
    emit('confirm', [])
    visible.value = false
}
</script>

<style scoped>
.device-select-modal {
    padding: 16px;
}
</style>
