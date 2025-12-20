import { openEditForm, openChangePasswordForm, openSetRolesForm } from '../useTableModal'
import { deleteUser } from '@/api/user'
import { eventBus } from '@/utils/eventBus'
import { REFRESH_LIST_EVENT } from '../constants'
import type { UserResponse } from '@zjasjs/types'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserInfoList } from '@/hooks/useCachedData'

export const useHandlers = () => {
    const { userInfoList } = useUserInfoList()

    const editOk = async (row: UserResponse) => {
        try {
            await openEditForm(row)
            ElMessage.success('编辑用户成功')
            eventBus.emit(REFRESH_LIST_EVENT)
            userInfoList.clear()
        } catch (error) {
            // 用户取消操作，静默处理
        }
    }

    const deleteOk = async (row: UserResponse) => {
        try {
            await ElMessageBox.confirm('确定删除该用户吗？删除后无法恢复！', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            })
            await deleteUser(row.id)
            ElMessage.success('删除成功')
            eventBus.emit(REFRESH_LIST_EVENT)
            userInfoList.clear()
        } catch (error: any) {
            // 用户取消操作，静默处理
        }
    }

    const changePasswordOk = async (row: UserResponse) => {
        try {
            await openChangePasswordForm(row)
            ElMessage.success('修改密码成功')
            eventBus.emit(REFRESH_LIST_EVENT)
        } catch (error) {
            // 用户取消操作，静默处理
        }
    }

    const setRolesOk = async (row: UserResponse) => {
        try {
            await openSetRolesForm(row)
            ElMessage.success('授权角色成功')
            eventBus.emit(REFRESH_LIST_EVENT)
        } catch (error) {
            // 用户取消操作，静默处理
        }
    }

    return {
        editOk,
        deleteOk,
        changePasswordOk,
        setRolesOk
    }
}
