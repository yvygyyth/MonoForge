<template>
    <component
        :is="
            h(
                ElButton,
                {
                    ...$attrs,
                    loading: computedLoading,
                    onClick: handleClick,
                    ref: changeRef
                },
                $slots
            )
        "
    ></component>
</template>

<script setup lang="ts">
import { ElButton, type ButtonInstance } from 'element-plus'
import { h, getCurrentInstance, ref, inject, computed, type VNodeRef, type Ref } from 'vue'

const props = defineProps<{
    onClick?: () => Promise<void> | void
}>()

const loading = ref(false)
const injectedLoading = inject<Ref<boolean> | undefined>('submitLoading', undefined)
const computedLoading = computed(() => injectedLoading?.value ?? loading.value)
const handleClick = async () => {
    if (loading.value) return
    loading.value = true
    try {
        await props.onClick?.()
    } finally {
        loading.value = false
    }
}

const vm = getCurrentInstance()
// 接收真实的按钮实例并挂到当前组件的 exposed，方便父级通过 ref 调用
const changeRef: VNodeRef = (ref) => {
    vm!.exposed = ref as ButtonInstance | null
}

defineExpose<ButtonInstance>()
</script>

<style scoped lang="scss"></style>
