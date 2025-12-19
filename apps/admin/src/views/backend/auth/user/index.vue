<template>
    <div class="default-main ba-table-box">
        <TableSearchForm v-model="searchForm" :loading="userList.loading" @submit="handleSearch" />
        <ActionAreaRender />
        <el-table ref="tableRef" v-loading="userList.loading" :data="userList.value" row-key="id">
            <el-table-column
                v-for="(column, index) in rendererColumns"
                :key="column.prop || `column-${index}`"
                v-bind="column"
            />
        </el-table>
        <el-pagination
            v-model:current-page="searchForm.page"
            v-model:page-size="searchForm.limit"
            :total="total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            style="margin-top: 16px; justify-content: flex-end"
        />
    </div>
</template>

<script setup lang="ts">
import { useAsyncRequestRef } from '@/hooks/useAsyncRequestRef'
import { queryUsers } from '@/api/user'
import type { UserResponse, QueryUsersRequest } from '@zjasjs/types'
import { useTableActionArea } from './useTableActionArea'
import { useTableColumns } from './useTableColumns'
import TableSearchForm from './useTableSearchForm/index.vue'
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { eventBus } from '@/utils/eventBus'
import { REFRESH_LIST_EVENT, defaultSearchForm } from './constants'
import type { TableInstance } from 'element-plus'

defineOptions({
    name: 'user/user'
})

const searchForm = ref<QueryUsersRequest>({ ...defaultSearchForm })
const total = ref(0)

const request = async (params: QueryUsersRequest) => {
    const res = await queryUsers({
        ...searchForm.value,
        ...params
    })
    // API 响应中的 total 字段是 count
    total.value = (res as any).count || res.data?.length || 0
    return res.data || []
}

const userList = useAsyncRequestRef<UserResponse[]>(() => request(searchForm.value), [])
const tableRef = ref<TableInstance>()

const { rendererColumns } = useTableColumns()
const { render: ActionAreaRender } = useTableActionArea()

const handleSearch = () => {
    searchForm.value.page = 1
    userList.refresh()
}

const handleSizeChange = (size: number) => {
    searchForm.value.limit = size
    searchForm.value.page = 1
    userList.refresh()
}

const handleCurrentChange = (page: number) => {
    searchForm.value.page = page
    userList.refresh()
}

const handleRefresh = () => {
    userList.refresh()
}

onMounted(() => {
    eventBus.on(REFRESH_LIST_EVENT, handleRefresh)
})

onUnmounted(() => {
    eventBus.off(REFRESH_LIST_EVENT, handleRefresh)
})
</script>

<style scoped lang="scss"></style>
