<template>
    <el-form ref="formRef" :model="formData" :rules="rules" :validate-on-rule-change="false">
        <!-- TODO: 动态表单组件完成后，在这里根据form_config渲染动态表单 -->
    </el-form>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { FormInstance } from 'element-plus'
import type { UpdateSiteConfigByKeyRequest } from '@zjasjs/types'
import { useVModel } from '@vueuse/core'
import { rules } from './rules'

const props = defineProps<{
    formData: UpdateSiteConfigByKeyRequest
    formConfig?: string // 动态表单配置，JSON字符串
}>()

const emit = defineEmits<{
    'update:formData': [value: UpdateSiteConfigByKeyRequest]
}>()

const formRef = ref<FormInstance>()
const formData = useVModel(props, 'formData', emit)

defineExpose({
    validate: async () => {
        return await formRef.value?.validate()
    }
})
</script>

<style scoped lang="scss">
.el-form {
    padding: 20px;
}
</style>

