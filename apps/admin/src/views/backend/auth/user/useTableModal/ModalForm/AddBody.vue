<template>
    <el-form ref="formRef" :model="formData" :rules="rules" :validate-on-rule-change="false">
        <el-form-item label="账户名" prop="account">
            <el-input v-model="formData.account" placeholder="请输入账户名" clearable />
        </el-form-item>
        <el-form-item label="密码" prop="password">
            <el-input v-model="formData.password" type="password" placeholder="请输入密码" show-password clearable />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
            <el-input v-model="formData.nickname" placeholder="请输入昵称" clearable />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
            <el-input v-model="formData.email" placeholder="请输入邮箱" clearable />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
            <el-input v-model="formData.phone" placeholder="请输入手机号" clearable />
        </el-form-item>
        <el-form-item label="是否启用" prop="is_enabled">
            <el-switch
                v-model="formData.is_enabled"
                :active-value="UserEnabledStatus.ENABLED"
                :inactive-value="UserEnabledStatus.DISABLED"
            />
        </el-form-item>
        <el-form-item label="角色" prop="roleIds">
            <el-select v-model="formData.roleIds" multiple placeholder="请选择角色" clearable style="width: 100%">
                <el-option v-for="item in roleOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
        </el-form-item>
    </el-form>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { FormInstance } from 'element-plus'
import type { CreateUserRequest } from '@zjasjs/types'
import { UserEnabledStatus } from '@zjasjs/types'
import { rules } from './rules'
import { useVModel } from '@vueuse/core'
import { useRoles } from '@/hooks/useCachedData'

const props = defineProps<{
    formData: CreateUserRequest
}>()

const emit = defineEmits<{
    'update:formData': [value: CreateUserRequest]
}>()

const formRef = ref<FormInstance>()

const formData = useVModel(props, 'formData', emit)

// 获取角色列表和选项
const { roleOptions } = useRoles()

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
