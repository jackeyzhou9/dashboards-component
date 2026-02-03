<template>
    <div ref="editorEl" class="code-editor"></div>
</template>

<script setup lang="ts">
import { basicProps } from './helper/props'
import { useCodeEditor } from './hooks/useCodeEditor'

const emit = defineEmits(['update:modelValue', 'afterEditorInit', 'click'])
const props = defineProps({ ...basicProps })

const { editorEl } = useCodeEditor(props, { emit })
</script>

<style scoped lang="scss">
.dp-code-editor {
    display: block;
    position: relative;
    width: 100%;
    height: 100%;

    div.icon-pointer {
        cursor: pointer;
    }
}
</style>
