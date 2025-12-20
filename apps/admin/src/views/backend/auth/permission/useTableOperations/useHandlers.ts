import { openAddForm, openEditForm } from '../useTableModal'
import { deletePermission } from '@/api/permission'
import { eventBus } from '@/utils/eventBus'
import { REFRESH_LIST_EVENT } from '../constants'
import type { PermissionNodeResponse } from '@zjasjs/types'
import { ElMessage, ElMessageBox } from 'element-plus'
import { usePermissionTree } from '@/hooks/useCachedData'

export const useHandlers = () => {
    const { permissionTree } = usePermissionTree()

    const addChildOk = async (row: PermissionNodeResponse) => {
        try {
            const pid = await openAddForm(row.id, row.code)
            ElMessage.success('添加权限成功')
            // 刷新该节点的子节点列表
            eventBus.emit(REFRESH_LIST_EVENT, pid)
            permissionTree.clear()
        } catch (error) {
            // 用户取消操作，静默处理
        }
    }

    const editOk = async (row: PermissionNodeResponse) => {
        try {
            const pid = await openEditForm(row)
            ElMessage.success('编辑权限成功')
            // 刷新父节点的子节点列表

            if (pid !== row.pid) {
                eventBus.emit(REFRESH_LIST_EVENT, pid)
            }
            eventBus.emit(REFRESH_LIST_EVENT, row.pid)
            permissionTree.clear()
        } catch (error) {
            // 用户取消操作，静默处理
        }
    }

    const deleteOk = async (row: PermissionNodeResponse) => {
        try {
            await ElMessageBox.confirm('确定删除该权限吗？删除后无法恢复！', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            })
            await deletePermission(row.id)
            ElMessage.success('删除成功')
            // 刷新父节点的子节点列表
            eventBus.emit(REFRESH_LIST_EVENT, row.pid)
            permissionTree.clear()
        } catch (error: any) {
            // 用户取消操作，静默处理
        }
    }

    return {
        addChildOk,
        editOk,
        deleteOk
    }
}
