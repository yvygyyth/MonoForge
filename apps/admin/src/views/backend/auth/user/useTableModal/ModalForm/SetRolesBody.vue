<template>
    <el-form ref="formRef" :model="formData" :validate-on-rule-change="false">
        <a-form-item label="用户信息">
            <div class="user-info">
                <div><strong>账号：</strong>{{ user.account }}</div>
                <div><strong>昵称：</strong>{{ user.user_info.nickname }}</div>
            </div>
        </a-form-item>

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
import type { SetUserRolesRequest, UserResponse } from '@zjasjs/types'
import { useVModel } from '@vueuse/core'
import { useRoles } from '@/hooks/useCachedData'

const props = defineProps<{
    formData: SetUserRolesRequest
    user: UserResponse
}>()

const emit = defineEmits<{
    'update:formData': [value: SetUserRolesRequest]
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
