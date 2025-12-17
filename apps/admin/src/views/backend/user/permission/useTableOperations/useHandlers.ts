import { openAddForm, openEditForm } from '../useTableModal'
import { deletePermission } from '@/api/permission'
import { eventBus } from '@/utils/eventBus'
import { REFRESH_LIST_EVENT } from '../constants'
import type { PermissionNodeResponse } from '@zjasjs/types'
import { ElMessage, ElMessageBox } from 'element-plus'

export const useHandlers = () => {
    const addChildOk = async (row: PermissionNodeResponse) => {
        try {
            await openAddForm(row.id)
            // 刷新该节点的子节点列表
            eventBus.emit(REFRESH_LIST_EVENT, row.id)
        } catch (error) {
            // 用户取消操作，静默处理
        }
    }

    const editOk = async (row: PermissionNodeResponse) => {
        try {
            await openEditForm(row)
            // 刷新父节点的子节点列表
            eventBus.emit(REFRESH_LIST_EVENT, row.pid)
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
        } catch (error: any) {
            if (error !== 'cancel') {
                ElMessage.error(error?.message || '删除失败')
            }
        }
    }

    return {
        addChildOk,
        editOk,
        deleteOk
    }
}
