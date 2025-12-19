<template>
    <el-form ref="formRef" :model="formData" :rules="bindRules" :validate-on-rule-change="false">
        <el-form-item label="账户名" prop="account">
            <el-input v-model="formData.account" placeholder="请输入账户名" clearable />
        </el-form-item>
        <el-form-item v-if="!isEdit" label="密码" prop="password">
            <el-input
                v-model="formData.password"
                type="password"
                placeholder="请输入密码"
                show-password
                clearable
            />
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
        <el-form-item v-if="roleOptions.length > 0" label="角色" prop="roleIds">
            <el-select
                v-model="formData.roleIds"
                multiple
                placeholder="请选择角色"
                clearable
                style="width: 100%"
            >
                <el-option
                    v-for="item in roleOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                />
            </el-select>
        </el-form-item>
    </el-form>
</template>

<script setup lang="ts">
import { ref, computed, type PropType } from 'vue'
import type { FormInstance } from 'element-plus'
import type { CreateUserRequest, UpdateUserRequest } from '@zjasjs/types'
import { UserEnabledStatus } from '@zjasjs/types'
import { rules } from './rules'
import { useVModel } from '@vueuse/core'
import { useAsyncRequestRef } from '@/hooks/useAsyncRequestRef'

type FormData = CreateUserRequest | UpdateUserRequest

const props = defineProps({
    formData: {
        type: Object as PropType<FormData>,
        required: true
    }
})

const emit = defineEmits<{
    'update:formData': [value: FormData]
}>()

const formRef = ref<FormInstance>()

const formData = useVModel(props, 'formData', emit)

// 判断是否为编辑模式
const isEdit = computed(() => {
    return 'id' in formData.value
})

// 动态规则：编辑模式下密码不是必填
const bindRules = computed(() => {
    const baseRules = { ...rules }
    if (isEdit.value) {
        // 编辑模式下移除密码必填规则
        const { password, ...restRules } = baseRules
        return restRules
    }
    return baseRules
})

// 角色选项（暂时为空，后续可以接入角色API）
const roleOptions = ref<Array<{ label: string; value: number }>>([])

// 如果需要加载角色列表，可以取消注释以下代码
// const roles = useAsyncRequestRef(async () => {
//     const res = await getAllRoles()
//     return res.data
// }, [])
//
// roleOptions.value = computed(() => {
//     return roles.value.map((role) => ({
//         label: role.name,
//         value: role.id
//     }))
// })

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

