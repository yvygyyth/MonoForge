<template>
    <component
        :is="
            h(
                ElForm,
                {
                    ...$attrs,
                    onSubmit: handleSubmit,
                    ref: changeRef
                },
                {
                    default: () => {
                        const content = $slots.default?.() ?? []
                        const buttonNode =
                            $slots.button?.({ loading }) ?? h(ElButton, { loading, nativeType: 'submit' }, '提交')
                        return [...content, buttonNode]
                    }
                }
            )
        "
    ></component>
</template>

<script setup lang="ts">
import { ElForm, ElButton, type FormInstance } from 'element-plus'
import { h, getCurrentInstance, ref, provide, type VNodeRef } from 'vue'

const props = defineProps<{
    onSubmit?: () => Promise<void> | void
}>()

const loading = ref(false)
provide('submitLoading', loading)

const handleSubmit = async (e?: Event) => {
    e?.preventDefault()
    if (loading.value) return
    loading.value = true
    try {
        await props.onSubmit?.()
    } finally {
        loading.value = false
    }
}

const vm = getCurrentInstance()
// 接收真实的表单实例并挂到当前组件的 exposed，方便父级通过 ref 调用
const changeRef: VNodeRef = (ref) => {
    vm!.exposed = ref as FormInstance | null
}

defineExpose<FormInstance>()
</script>

<style scoped lang="scss"></style>
