<template>
    <el-select v-bind="$attrs" placeholder="Select">
        <el-option
            v-for="item in IconList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
        />
    </el-select>
</template>

<script setup lang="ts">
import { ElSelect, ElOption } from 'element-plus'
import { OptionType } from '@/types'
import useTranslate from '@/hook/useTranslate'
const { $t } = useTranslate()
const IconList: OptionType[] = [
    { value: 'emptyCircle', label: $t('emptyCircle') },
    { value: 'circle', label: $t('solidCircle') },
    { value: 'rect', label: $t('rectangular') },
    // { value: 'roundRect', label: $t('roundRect') },
    { value: 'triangle', label: $t('triangle') },
    { value: 'diamond', label: $t('diamond') },
    // { value: 'pin', label: $t('pin') },
    // { value: 'arrow', label: $t('arrow') },
    { value: 'none', label: $t('none') }
]
</script>
<style scoped lang="scss"></style>
