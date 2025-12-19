<template>
    <div class="modal-footer">
        <el-button @click="handleCancel">{{ cancelText }}</el-button>
        <LoadingButton type="primary" @click="handleConfirm">
            {{ confirmText }}
        </LoadingButton>
    </div>
</template>

<script setup lang="ts">
import LoadingButton from '@/components/LoadingButton/index.vue'
interface Props {
    confirmLoading?: boolean
    confirmText?: string
    cancelText?: string
    onConfirm: () => Promise<void>
}

const props = withDefaults(defineProps<Props>(), {
    confirmLoading: false,
    confirmText: '确认',
    cancelText: '取消',
    onConfirm: async () => {}
})

const emit = defineEmits<{
    cancel: []
}>()

const handleConfirm = async () => {
    await props.onConfirm()
}

const handleCancel = () => {
    emit('cancel')
}
</script>

<style scoped lang="scss">
.modal-footer {
    text-align: right;
    padding: 10px 20px;

    .el-button {
        margin-left: 10px;

        &:first-child {
            margin-left: 0;
        }
    }
}
</style>
