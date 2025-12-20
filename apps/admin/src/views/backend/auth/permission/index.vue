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

/**
 * 权限树节点类型（包含可选的 children 属性）
 */
type PermissionTreeNode = PermissionNodeResponse & {
    children?: PermissionTreeNode[]
}

const searchForm = ref<GetPermissionNodesRequest>({ ...defaultSearchForm })

const request = async (params: GetPermissionNodesRequest) => {
    const res = await getPermissionNodes({
        ...searchForm.value,
        ...params
    })
    return res.data
}

const permissionTree = useAsyncRequestRef<PermissionNodeResponse[]>(() => request(searchForm.value), [])
const tableRef = ref<TableInstance>()

/**
 * 递归查找节点
 */
const findNode = (nodes: PermissionTreeNode[], targetId: number): PermissionTreeNode | null => {
    for (const node of nodes) {
        if (node.id === targetId) {
            return node
        }
        if (node.children && node.children.length > 0) {
            const found = findNode(node.children, targetId)
            if (found) {
                return found
            }
        }
    }
    return null
}

/**
 * 更新节点的子节点数据和 hasChildren 状态
 */
const updateNodeChildren = (parentId: number, children: PermissionNodeResponse[]) => {
    const parentNode = findNode(permissionTree.value as PermissionTreeNode[], parentId)
    if (parentNode) {
        parentNode.children = children as PermissionTreeNode[]
        parentNode.hasChildren = children.length > 0
    }
}

const load = async (row: PermissionNodeResponse, treeNode: any, resolve: (data: PermissionNodeResponse[]) => void) => {
    const data = await request({ pid: row.id })
    // 将懒加载的数据添加到 permissionTree 中
    updateNodeChildren(row.id, data)
    resolve(data)
}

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
    // 直接更新 permissionTree 中的节点数据
    updateNodeChildren(pid, data)
    // 使用 updateKeyChildren 更新表格显示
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
