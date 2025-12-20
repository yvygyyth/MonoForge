<template>
    <el-form ref="formRef" :model="formData" :rules="rules" :validate-on-rule-change="false">
        <el-form-item label="角色名称" prop="name">
            <el-input v-model="formData.name" placeholder="请输入角色名称" clearable />
        </el-form-item>
        <el-form-item label="描述" prop="description">
            <el-input
                v-model="formData.description"
                type="textarea"
                :rows="3"
                placeholder="请输入描述（可选）"
                clearable
            />
        </el-form-item>
        <el-form-item label="权限" prop="permissionIds">
            <el-tree
                ref="treeRef"
                :data="permissionTree.value"
                :props="{ label: 'name', children: 'children' }"
                show-checkbox
                node-key="id"
                :default-checked-keys="formData.permissionIds"
                @check="handleCheck"
            />
        </el-form-item>
    </el-form>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type { FormInstance } from 'element-plus'
import type { CreateRoleRequest, UpdateRoleRequest } from '@zjasjs/types'
import { rules } from './rules'
import { useVModel } from '@vueuse/core'
import { usePermissionTree } from '@/hooks/useCachedData'
import type { ElTree } from 'element-plus'

const props = defineProps<{
    formData: CreateRoleRequest | UpdateRoleRequest
}>()

const emit = defineEmits<{
    'update:formData': [value: CreateRoleRequest | UpdateRoleRequest]
}>()

const formRef = ref<FormInstance>()
const treeRef = ref<InstanceType<typeof ElTree>>()

const formData = useVModel(props, 'formData', emit)

// 获取权限树
const { permissionTree } = usePermissionTree()

// 处理树节点选中事件
const handleCheck = () => {
    if (!treeRef.value) return
    const checkedKeys = treeRef.value.getCheckedKeys() as number[]
    formData.value.permissionIds = checkedKeys
}

// 监听 formData.permissionIds 变化，同步到树
watch(
    () => formData.value.permissionIds,
    (newVal) => {
        if (treeRef.value && newVal) {
            treeRef.value.setCheckedKeys(newVal || [])
        }
    },
    { immediate: true }
)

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

.el-tree {
    max-height: 300px;
    overflow-y: auto;
}
</style>
