<template>
    <el-form ref="formRef" :model="formData" :rules="rules" :validate-on-rule-change="false">
        <el-form-item label="新密码" prop="newPassword">
            <el-input
                v-model="formData.newPassword"
                type="password"
                placeholder="请输入新密码（6-100字符）"
                show-password
                clearable
            />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
            <el-input
                v-model="formData.confirmPassword"
                type="password"
                placeholder="请再次输入新密码"
                show-password
                clearable
            />
        </el-form-item>
    </el-form>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import type { ChangePasswordByIdRequest } from '@zjasjs/types'
import { useVModel } from '@vueuse/core'

const props = defineProps<{
    formData: ChangePasswordByIdRequest & { confirmPassword?: string }
}>()

const emit = defineEmits<{
    'update:formData': [value: ChangePasswordByIdRequest & { confirmPassword?: string }]
}>()

const formRef = ref<FormInstance>()

const formData = useVModel(props, 'formData', emit)

// 验证确认密码
const validateConfirmPassword = (_rule: any, value: string, callback: any) => {
    if (!value) {
        callback(new Error('请再次输入新密码'))
    } else if (value !== formData.value.newPassword) {
        callback(new Error('两次输入的密码不一致'))
    } else {
        callback()
    }
}

const rules: FormRules = {
    newPassword: [
        { required: true, message: '请输入新密码', trigger: 'blur' },
        { min: 6, max: 100, message: '密码长度必须在6-100字符之间', trigger: 'blur' }
    ],
    confirmPassword: [
        { required: true, message: '请再次输入新密码', trigger: 'blur' },
        { validator: validateConfirmPassword, trigger: 'blur' }
    ]
}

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
