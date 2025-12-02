import type { CreateRoleRequest, UpdateRoleRequest, RoleResponse, RoleWithPermissionsResponse } from '@zjasjs/types'

export interface RoleDb {
    /** 角色ID */
    id: number
    /** 角色名称 */
    name: string
    /** 角色描述 */
    description: string | null
    /** 创建时间（时间戳） */
    created_at: number
}

/**
 * 角色权限关系表模型
 */
export interface RolePermission {
    id: number
    role_id: number
    permission_id: number
}

/**
 * 角色表插入时的数据类型
 * 用于 INSERT 操作
 */
export interface RoleInsertRow extends CreateRoleRequest {
    // CreateRoleRequest 已经包含了 name, description, permissionIds
    // permissionIds 不存储在 roles 表中，而是存储在 role_permissions 表中
}

/**
 * 角色更新时的数据类型
 * 用于 UPDATE 操作
 */
export interface RoleUpdateRow extends Omit<UpdateRoleRequest, 'permissionIds'> {
    // UpdateRoleRequest 已经包含了 id, name?, description?
    // permissionIds 不存储在 roles 表中，而是存储在 role_permissions 表中
}
