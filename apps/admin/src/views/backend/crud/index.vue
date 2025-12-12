<template>
    <div>
        <component :is="state.step"></component>
    </div>
</template>

<script setup lang="ts">
import { onActivated, onDeactivated, onUnmounted, onMounted } from 'vue'
import Start from '/@/views/backend/crud/start.vue'
import Design from '/@/views/backend/crud/design.vue'
import { state } from '/@/views/backend/crud/index'
import { closeHotUpdate, openHotUpdate } from '/@/utils/vite'

defineOptions({
    name: 'crud/crud',
    components: { Start, Design },
})

onMounted(() => {
    // 默认开启热更新，已移除自动关闭逻辑
    // closeHotUpdate('crud')
})

onActivated(() => {
    // 默认开启热更新，已移除自动关闭逻辑
    // closeHotUpdate('crud')
})

onDeactivated(() => {
    // 默认开启热更新，已移除自动开启逻辑
    // openHotUpdate('crud')
})

onUnmounted(() => {
    // 默认开启热更新，已移除自动开启逻辑
    // openHotUpdate('crud')
})
</script>

<style scoped lang="scss"></style>
