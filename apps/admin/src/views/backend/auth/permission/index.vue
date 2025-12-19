<template>
    <div class="default-main ba-table-box">
        <TableSearchForm v-model="searchForm" :loading="permissionTree.loading" @submit="handleSearch" />
        <ActionAreaRender />
        <el-table
            ref="tableRef"
            v-loading="permissionTree.loading"
            :data="permissionTree.value"
            row-key="id"
            :row-class-name="createRowClassName"
            lazy
            :load="load"
            :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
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
import type { TableInstance } from 'element-plus'
import { useDragSort } from './useDragSort'
import { useRowAttributes } from './useRowAttributes'
import { createRowClassName } from './useTableConfig'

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
const tableRef = ref<TableInstance>()

const { rendererColumns } = useTableColumns()
const { render: ActionAreaRender } = useTableActionArea()

const handleSearch = () => {
    permissionTree.refresh()
}

const refreshList = async (pid?: number | null) => {
    // 如果没传 pid 或传了 null，刷新根节点
    if (pid === null || pid === undefined) {
        permissionTree.refresh()
        return
    }

    // 如果传了 pid，刷新特定节点的子节点
    if (!tableRef.value) return

    // 重新加载该节点的子节点数据
    const data = await request({ pid })
    // 使用 updateKeyChildren 更新节点的子节点
    tableRef.value.updateKeyChildren(String(pid), data)
}

const handleRefresh = (pid?: unknown) => {
    refreshList(pid as number | null | undefined)
}

const { initDragSort } = useDragSort(tableRef, permissionTree, refreshList)

// 监听 permissionTree 变化，自动给表格行添加属性
useRowAttributes(tableRef, permissionTree)

onMounted(() => {
    eventBus.on(REFRESH_LIST_EVENT, handleRefresh)
    // 初始化拖拽排序
    initDragSort()
})

onUnmounted(() => {
    eventBus.off(REFRESH_LIST_EVENT, handleRefresh)
})
</script>

<style scoped lang="scss">
// 拖拽排序按钮样式
:deep(.table-row-weigh-sort) {
    cursor: move;

    &:hover {
        opacity: 0.8;
    }
}

// 拖拽时的行样式
:deep(.ba-table-row) {
    opacity: 0.5;
    background-color: var(--el-color-primary-light-9);
}
</style>
