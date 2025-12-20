import { openEditForm } from '../useTableModal'
import { deleteRole } from '@/api/role'
import { eventBus } from '@/utils/eventBus'
import { REFRESH_LIST_EVENT } from '../constants'
import type { RoleWithPermissionsResponse } from '@zjasjs/types'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRoles } from '@/hooks/useCachedData'

export const useHandlers = () => {
    const { roles } = useRoles()

    const editOk = async (row: RoleWithPermissionsResponse) => {
        try {
            await openEditForm(row)
            ElMessage.success('编辑角色成功')
            eventBus.emit(REFRESH_LIST_EVENT)
            roles.clear()
        } catch (error) {
            // 用户取消操作，静默处理
        }
    }

    const deleteOk = async (row: RoleWithPermissionsResponse) => {
        try {
            await ElMessageBox.confirm('确定删除该角色吗？删除后无法恢复！', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            })
            await deleteRole(row.id)
            ElMessage.success('删除成功')
            eventBus.emit(REFRESH_LIST_EVENT)
            roles.clear()
        } catch (error: any) {
            // 用户取消操作，静默处理
        }
    }

    return {
        editOk,
        deleteOk
    }
}
