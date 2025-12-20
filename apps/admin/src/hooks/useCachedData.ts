import { computed } from 'vue'
import { useAsyncRequestRefReadonly } from './useAsyncRequestRefReadonly'
import { getAllRoles } from '@/api/role'
import { getPermissionTree } from '@/api/permission'
import { getAllUserInfo } from '@/api/user'
import type { RoleResponse } from '@zjasjs/types'

/**
 * 获取角色列表（带缓存，只读）
 * @returns 角色列表的响应式引用和选项格式
 */
export const useRoles = () => {
    const roles = useAsyncRequestRefReadonly(async () => {
        const res = await getAllRoles()
        return res.data
    }, [])

    // 转换为选项格式，方便在 el-select 中使用
    const roleOptions = computed(() => {
        return roles.value.map((role: RoleResponse) => ({
            label: role.name,
            value: role.id
        }))
    })

    return {
        roles,
        roleOptions
    }
}

/**
 * 获取权限树（带缓存，只读）
 * @returns 权限树的响应式引用
 */
export const usePermissionTree = () => {
    const permissionTree = useAsyncRequestRefReadonly(async () => {
        const res = await getPermissionTree()
        return res.data
    }, [])

    return {
        permissionTree
    }
}

/**
 * 获取用户信息列表（带缓存，只读）
 * @returns 用户信息列表的响应式引用
 */

export const useUserInfoList = () => {
    const userInfoList = useAsyncRequestRefReadonly(async () => {
        const res = await getAllUserInfo()
        return res.data
    }, [])

    return {
        userInfoList
    }
}
