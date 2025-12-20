<script setup lang="ts">
import { useVModel } from '@vueuse/core'
import { defaultSearchForm } from '../constants'
import type { QuerySiteConfigsRequest } from '@zjasjs/types'

const props = defineProps({
    modelValue: {
        type: Object as () => QuerySiteConfigsRequest,
        required: true
    },
    loading: {
        type: Boolean,
        default: false
    }
})

const emit = defineEmits<{
    'update:modelValue': [value: QuerySiteConfigsRequest]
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
            <el-form-item label="关键词">
                <el-input
                    v-model="searchQuery.keyword"
                    placeholder="请输入配置Key或描述"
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

