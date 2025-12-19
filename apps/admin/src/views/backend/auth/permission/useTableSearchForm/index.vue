<script setup lang="ts">
import { useVModel } from '@vueuse/core'
import { defaultSearchForm } from '../constants'
import type { GetPermissionNodesRequest } from '@zjasjs/types'
import { PERMISSION_TYPE_MAP, ACCESS_LEVEL_MAP } from '@/api/permission/maps'
import { mapToLabelValueArray } from '@/utils/mapTrans'

const props = defineProps({
    modelValue: {
        type: Object as () => GetPermissionNodesRequest,
        required: true
    },
    loading: {
        type: Boolean,
        default: false
    }
})

const emit = defineEmits<{
    'update:modelValue': [value: GetPermissionNodesRequest]
    submit: []
}>()

const searchQuery = useVModel(props, 'modelValue', emit)

const handleSubmit = () => {
    searchQuery.value.pid = void 0
    emit('submit')
}

const handleReset = () => {
    searchQuery.value = { ...defaultSearchForm }
    emit('submit')
}

// 使用 mapTrans 将 Map 转换为选项
const permissionTypeOptions = mapToLabelValueArray(PERMISSION_TYPE_MAP)

const accessLevelOptions = mapToLabelValueArray(ACCESS_LEVEL_MAP)
</script>

<template>
    <div class="table-searchForm">
        <el-form :model="searchQuery" inline>
            <el-form-item label="名称">
                <el-input
                    v-model="searchQuery.keyword"
                    placeholder="请输入权限名称"
                    clearable
                    style="width: 200px"
                    @keyup.enter="handleSubmit"
                />
            </el-form-item>
            <el-form-item label="类型">
                <el-select v-model="searchQuery.type" placeholder="请选择权限类型" clearable style="width: 150px">
                    <el-option
                        v-for="item in permissionTypeOptions"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                    />
                </el-select>
            </el-form-item>
            <el-form-item label="访问级别">
                <el-select
                    v-model="searchQuery.access_level"
                    placeholder="请选择访问级别"
                    clearable
                    style="width: 150px"
                >
                    <el-option
                        v-for="item in accessLevelOptions"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                    />
                </el-select>
            </el-form-item>
            <el-form-item>
                <el-button type="primary" :loading="loading" @click="handleSubmit">搜索</el-button>
                <el-button @click="handleReset">重置</el-button>
            </el-form-item>
        </el-form>
    </div>
</template>

<style lang="scss" scoped>
.table-searchForm {
    padding: 16px;
    background-color: var(--el-bg-color-page);
    margin-bottom: 16px;
    border-radius: 4px;
}
</style>
