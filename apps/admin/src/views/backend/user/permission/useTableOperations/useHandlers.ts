import { openAddForm } from '../useTableModal'
import { deletePermission } from '@/api/permission'
import { eventBus } from '@/utils/eventBus'
import { REFRESH_LIST_EVENT } from '../constants'
import type { PermissionNodeResponse } from '@zjasjs/types'
import { ElMessage, ElMessageBox } from 'element-plus'

export const useHandlers = () => {
    const addChildOk = async (row: PermissionNodeResponse) => {
        try {
            await openAddForm({ pid: row.id })
            eventBus.emit(REFRESH_LIST_EVENT)
        } catch (error) {
            // 用户取消操作，静默处理
        }
    }

    const editOk = async (row: PermissionNodeResponse) => {
        try {
            await openAddForm(row)
            eventBus.emit(REFRESH_LIST_EVENT)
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
            eventBus.emit(REFRESH_LIST_EVENT)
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
