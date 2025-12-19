<template>
    <el-form ref="formRef" :model="formData" :rules="dynamicRules" label-width="100px">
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
        <!-- 动态 Meta 表单 -->
        <template v-if="shouldShowMetaForm">
            <el-divider content-position="left">扩展信息</el-divider>
            <ApiMeta
                v-if="formData.type === PermissionType.API"
                :model-value="formData.meta as any"
                @update:model-value="(val: any) => (formData.meta = val)"
            />
            <MeauMeta
                v-else-if="isMenuOrModule"
                :model-value="formData.meta as any"
                @update:model-value="(val: any) => (formData.meta = val)"
            />
        </template>
    </el-form>
</template>

<script setup lang="ts">
import { ref, computed, type PropType, watch } from 'vue'
import type { FormInstance } from 'element-plus'
import type { CreatePermissionRequest } from '@zjasjs/types'
import { Enabled, PermissionType, MenuType } from '@zjasjs/types'
import { PERMISSION_TYPE_MAP, ACCESS_LEVEL_MAP } from '@/api/permission/maps'
import { mapToLabelValueArray, traverseMap } from '@/utils/mapTrans'
import { AllowedAccessLevels } from '@zjasjs/types'
import { rules } from './rules'
import { useVModel } from '@vueuse/core'
import { useAsyncRequestRef } from '@/hooks/useAsyncRequestRef'
import { getPermissionTree } from '@/api/permission'
import ApiMeta, { apiMetaRules } from './ApiMeta'
import MeauMeta, { menuMetaRules } from './MeauMeta'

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

const permissionTypeOptions = mapToLabelValueArray(PERMISSION_TYPE_MAP)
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

// 判断是否显示 Meta 表单
const shouldShowMetaForm = computed(() => {
    return (
        formData.value.type === PermissionType.API ||
        formData.value.type === PermissionType.MENU ||
        formData.value.type === PermissionType.MODULE
    )
})

// 判断是否为菜单或模块类型
const isMenuOrModule = computed(() => {
    return formData.value.type === PermissionType.MENU || formData.value.type === PermissionType.MODULE
})

// 动态合并验证规则
const dynamicRules = computed(() => {
    const baseRules = { ...rules }
    if (formData.value.type === PermissionType.API) {
        return { ...baseRules, ...apiMetaRules }
    } else if (isMenuOrModule.value) {
        return { ...baseRules, ...menuMetaRules }
    }
    return baseRules
})

// 监听权限类型变化，清空或初始化 meta
watch(
    () => formData.value.type,
    (newType, oldType) => {
        if (newType !== oldType) {
            if (newType === PermissionType.API) {
                formData.value.meta = { method: '', route: '' }
            } else if (newType === PermissionType.MENU || newType === PermissionType.MODULE) {
                formData.value.meta = {
                    icon: '',
                    component: '',
                    path: '',
                    keepAlive: false,
                    menuType: MenuType.TAB
                }
            } else {
                formData.value.meta = undefined
            }
        }
    }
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
</style>
