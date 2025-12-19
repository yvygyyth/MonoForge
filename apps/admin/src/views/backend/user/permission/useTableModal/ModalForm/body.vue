<template>
    <el-form ref="formRef" :model="formData" :rules="bindRules" :validate-on-rule-change="false">
        <el-form-item label="权限编码" prop="code">
            <el-input v-model="formData.code" placeholder="请输入权限编码" clearable />
        </el-form-item>
        <el-form-item label="权限名称" prop="name">
            <el-input v-model="formData.name" placeholder="请输入权限名称" clearable />
        </el-form-item>
        <el-form-item label="权限类型" prop="type">
            <el-select v-model="formData.type" placeholder="请选择权限类型" clearable style="width: 100%">
                <el-option
                    v-for="item in permissionTypeOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                    :disabled="item.disabled"
                />
            </el-select>
        </el-form-item>
        <el-form-item label="父权限ID" prop="pid">
            <el-tree-select
                v-model="formData.pid"
                node-key="id"
                clearable
                placeholder="请选择父权限, 不选择则创建顶级权限"
                :props="{ label: 'name', children: 'children' }"
                :check-strictly="true"
                :data="permissionTree.value"
                :render-after-expand="false"
                :style="{ width: '100%' }"
            />
        </el-form-item>
        <el-form-item label="是否启用" prop="enabled">
            <el-switch v-model="formData.enabled" :active-value="Enabled.ENABLED" :inactive-value="Enabled.DISABLED" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
            <el-input-number v-model="formData.sort" placeholder="请输入排序值" style="width: 100%" />
        </el-form-item>
        <el-form-item label="访问级别" prop="access_level">
            <el-select v-model="formData.access_level" placeholder="请选择访问级别" clearable style="width: 100%">
                <el-option
                    v-for="item in accessLevelOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                />
            </el-select>
        </el-form-item>
        <template v-if="DynamicMetaForm">
            <DynamicMetaForm v-model="formData.meta" />
        </template>
    </el-form>
</template>

<script setup lang="ts">
import { ref, computed, type PropType, watch, onMounted } from 'vue'
import type { FormInstance } from 'element-plus'
import type { CreatePermissionRequest } from '@zjasjs/types'
import { Enabled, PermissionType, MenuType } from '@zjasjs/types'
import { PERMISSION_TYPE_MAP, ACCESS_LEVEL_MAP } from '@/api/permission/maps'
import { traverseMap } from '@/utils/mapTrans'
import { AllowedAccessLevels } from '@zjasjs/types'
import { rules } from './rules'
import { useVModel } from '@vueuse/core'
import { useAsyncRequestRef } from '@/hooks/useAsyncRequestRef'
import { getPermissionTree } from '@/api/permission'
import { useDynamicMetaForm } from './useDynamicMetaForm'

const props = defineProps({
    allowedAccessLevels: {
        type: Number as PropType<AllowedAccessLevels>,
        default: AllowedAccessLevels.ALL
    },
    formData: {
        type: Object as PropType<CreatePermissionRequest>,
        required: true
    }
})

const emit = defineEmits<{
    'update:formData': [value: CreatePermissionRequest]
}>()

const formRef = ref<FormInstance>()

const formData = useVModel(props, 'formData', emit)

const type = computed(() => formData.value.type)

const { dynamicRules, DynamicMetaForm } = useDynamicMetaForm(type)

const permissionTypeOptions = traverseMap(PERMISSION_TYPE_MAP, (key, value) => {
    return {
        label: value,
        value: key,
        disabled: key === PermissionType.API
    }
})
const permissionTree = useAsyncRequestRef(async () => {
    const res = await getPermissionTree()
    return res.data
}, [])

const accessLevelOptions = computed(() => {
    return traverseMap(ACCESS_LEVEL_MAP, (key, value) => {
        return {
            label: value,
            value: key,
            disabled: (key & props.allowedAccessLevels) !== key
        }
    })
})

const bindRules = computed(() => {
    return {
        ...rules,
        ...dynamicRules.value
    }
})

defineExpose({
    validate: async () => {
        return await formRef.value?.validate()
    }
})

// onMounted(() => {
//     permissionTree.refresh()
// })
</script>

<style scoped lang="scss">
.el-form {
    padding: 20px;
}
</style>
