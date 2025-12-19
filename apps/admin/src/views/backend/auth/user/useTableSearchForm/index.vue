<script setup lang="ts">
import { useVModel } from '@vueuse/core'
import { defaultSearchForm } from '../constants'
import type { QueryUsersRequest } from '@zjasjs/types'

const props = defineProps({
    modelValue: {
        type: Object as () => QueryUsersRequest,
        required: true
    },
    loading: {
        type: Boolean,
        default: false
    }
})

const emit = defineEmits<{
    'update:modelValue': [value: QueryUsersRequest]
    submit: []
}>()

const searchQuery = useVModel(props, 'modelValue', emit)

const handleSubmit = () => {
    emit('submit')
}

const handleReset = () => {
    searchQuery.value = { ...defaultSearchForm }
    emit('submit')
}
</script>

<template>
    <div class="table-searchForm">
        <el-form :model="searchQuery" inline>
            <el-form-item label="账户名">
                <el-input
                    v-model="searchQuery.account"
                    placeholder="请输入账户名"
                    clearable
                    style="width: 200px"
                    @keyup.enter="handleSubmit"
                />
            </el-form-item>
            <el-form-item label="昵称">
                <el-input
                    v-model="searchQuery.nickname"
                    placeholder="请输入昵称"
                    clearable
                    style="width: 200px"
                    @keyup.enter="handleSubmit"
                />
            </el-form-item>
            <el-form-item label="邮箱">
                <el-input
                    v-model="searchQuery.email"
                    placeholder="请输入邮箱"
                    clearable
                    style="width: 200px"
                    @keyup.enter="handleSubmit"
                />
            </el-form-item>
            <el-form-item label="手机号">
                <el-input
                    v-model="searchQuery.phone"
                    placeholder="请输入手机号"
                    clearable
                    style="width: 200px"
                    @keyup.enter="handleSubmit"
                />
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

