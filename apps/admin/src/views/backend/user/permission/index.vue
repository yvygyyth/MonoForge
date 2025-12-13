<template>
    <div class="default-main ba-table-box">
        <TableSearchForm v-model="searchForm" :loading="permissionTree.loading" @submit="handleSearch" />
        <ActionAreaRender />
        <el-table
            v-loading="permissionTree.loading"
            :data="permissionTree.value"
            row-key="id"
            lazy
            :load="load"
            :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
            default-expand-all
        >
            <el-table-column
                v-for="(column, index) in rendererColumns"
                :key="column.prop || `column-${index}`"
                v-bind="column"
            />
        </el-table>
    </div>
</template>

<script setup lang="ts">
import { useAsyncRequestRef } from '@/hooks/useAsyncRequestRef'
import { getPermissionNodes } from '@/api/permission'
import type { PermissionNodeResponse, GetPermissionNodesRequest } from '@zjasjs/types'
import { useTableActionArea } from './useTableActionArea'
import { useTableColumns } from './useTableColumns'
import TableSearchForm from './useTableSearchForm/index.vue'
import { ref, onMounted, onUnmounted } from 'vue'
import { eventBus } from '@/utils/eventBus'
import { REFRESH_LIST_EVENT, defaultSearchForm } from './constants'

defineOptions({
    name: 'user/permission'
})

const searchForm = ref<GetPermissionNodesRequest>({ ...defaultSearchForm })

const request = async (params: GetPermissionNodesRequest) => {
    const res = await getPermissionNodes({
        ...searchForm.value,
        ...params
    })
    return res.data
}

const load = async (row: PermissionNodeResponse, treeNode: any, resolve: (data: PermissionNodeResponse[]) => void) => {
    const data = await request({ pid: row.id })
    resolve(data)
}

const permissionTree = useAsyncRequestRef<PermissionNodeResponse[]>(() => request(searchForm.value), [])

const { rendererColumns } = useTableColumns()
const { render: ActionAreaRender } = useTableActionArea()

const handleSearch = () => {
    permissionTree.refresh()
}

const refreshList = () => {
    permissionTree.refresh()
}

onMounted(() => {
    eventBus.on(REFRESH_LIST_EVENT, refreshList)
})

onUnmounted(() => {
    eventBus.off(REFRESH_LIST_EVENT, refreshList)
})
</script>

<style scoped lang="scss"></style>
