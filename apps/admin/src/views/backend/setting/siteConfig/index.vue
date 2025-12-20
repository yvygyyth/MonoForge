<template>
    <div class="default-main ba-table-box">
        <TableSearchForm v-model="searchForm" :loading="siteConfigList.loading" @submit="handleSearch" />
        <el-table v-loading="siteConfigList.loading" :data="siteConfigList.value" row-key="id">
            <el-table-column
                v-for="(column, index) in rendererColumns"
                :key="column.prop || `column-${index}`"
                v-bind="column"
            />
        </el-table>
        <TablePagination
            v-model="searchForm"
            :total="total"
            @size-change="handleRefresh"
            @current-change="handleRefresh"
        />
    </div>
</template>

<script setup lang="ts">
import { useAsyncRequestRef } from '@/hooks/useAsyncRequestRef'
import { querySiteConfigs } from '@/api/siteConfig'
import type { SiteConfigWithFormResponse, QuerySiteConfigsRequest } from '@zjasjs/types'
import { useTableColumns } from './useTableColumns'
import TableSearchForm from './useTableSearchForm/index.vue'
import TablePagination from '@/components/table/Pagination/index.vue'
import { ref, onMounted, onUnmounted } from 'vue'
import { eventBus } from '@/utils/eventBus'
import { REFRESH_LIST_EVENT, defaultSearchForm } from './constants'

defineOptions({
    name: 'setting/siteConfig'
})

const searchForm = ref<QuerySiteConfigsRequest>({ ...defaultSearchForm })
const total = ref(0)

const request = async (params: QuerySiteConfigsRequest) => {
    const res = await querySiteConfigs({
        ...searchForm.value,
        ...params
    })
    // API 响应中的 total 字段是 count
    total.value = (res as any).count || res.data?.length || 0
    return res.data || []
}

const siteConfigList = useAsyncRequestRef<SiteConfigWithFormResponse[]>(() => request(searchForm.value), [])

const { rendererColumns } = useTableColumns()

const handleRefresh = () => {
    siteConfigList.refresh()
}

const handleSearch = () => {
    searchForm.value.page = 1
    handleRefresh()
}

onMounted(() => {
    eventBus.on(REFRESH_LIST_EVENT, handleRefresh)
})

onUnmounted(() => {
    eventBus.off(REFRESH_LIST_EVENT, handleRefresh)
})
</script>

<style scoped lang="scss"></style>

