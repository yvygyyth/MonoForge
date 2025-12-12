<template>
    <div>
        <component :is="state.step"></component>
    </div>
</template>

<script setup lang="ts">
import Start from '/@/views/backend/crud/start.vue'
import Design from '/@/views/backend/crud/design.vue'
import { state } from '/@/views/backend/crud/index'

defineOptions({
    name: 'crud/crud',
    components: { Start, Design }
})
</script>

<style scoped lang="scss"></style>
