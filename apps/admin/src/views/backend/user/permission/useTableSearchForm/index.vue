<script setup lang="ts">
import { useVModel } from '@vueuse/core'
import { defaultSearchForm } from '../constants'

const props = defineProps({
    modelValue: {
        type: Object,
        required: true
    },
    loading: {
        type: Boolean,
        default: false
    }
})
const emit = defineEmits(['update:modelValue'])

const searchQuery = useVModel(props, 'modelValue', emit)

const handleSubmit = () => {}

const handleReset = () => {
    searchQuery.value = { ...defaultSearchForm }
}
</script>

<template>
    <div class="table-searchForm"></div>
</template>

<style lang="scss" scoped></style>
