<template>
    <div class="default-main ba-table-box">
        <ActionAreaRender />
        <el-table
            :data="permissionTree.value"
            style="width: 100%"
            row-key="id"
            border
            lazy
            :load="load"
            :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
        >
            <el-table-column v-for="column in rendererColumns" :key="column.prop" v-bind="column" />
        </el-table>
    </div>
</template>

<script setup lang="ts">
import { useAsyncRequestRef } from '@/hooks/useAsyncRequestRef'
import { getPermissionNodes } from '@/api/permission'
import type { PermissionNodeResponse } from '@zjasjs/types'
import { useTableActionArea } from './useTableActionArea'
import { useTableColumns } from './useTableColumns'
import TableSearchForm from './useTableSearchForm/index.vue'
import { ref, onMounted, onUnmounted } from 'vue'
import { eventBus } from '@/utils/eventBus'
import { REFRESH_LIST_EVENT } from './constants'

defineOptions({
    name: 'user/permission'
})

const request = async (pid?: number) => {
    const res = await getPermissionNodes({ pid })
    return res.data
}

const load = async (row: PermissionNodeResponse, treeNode: any, resolve: (data: PermissionNodeResponse[]) => void) => {
    const data = await request(row.id)
    resolve(data)
}

const permissionTree = useAsyncRequestRef<PermissionNodeResponse[]>(request, [])

const { rendererColumns } = useTableColumns()
const { render: ActionAreaRender } = useTableActionArea()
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
