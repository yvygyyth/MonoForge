import { SYSTEM_CONSTANTS } from '@/types/constants'
import { roleService } from '@/api/role/service'
import { db } from '@/db'

/**
 * 初始化超管角色（id=1），并绑定全部权限
 * - 如果角色已存在：更新权限列表（覆盖模式，确保拥有所有权限）
 * - 如果角色不存在：创建id=1的角色并绑定所有权限
 * @param permissionIds 所有需要赋予超管的权限ID
 * @returns 超管角色ID（始终为1）
 */
export function initRoleSeed(permissionIds: number[]) {
    const roleId = SYSTEM_CONSTANTS.DEFAULT_ADMIN_ID // 确保使用 id=1
    const existingRole = roleService.getRoleById(roleId)

    if (existingRole) {
        // 角色已存在，更新权限列表（覆盖模式，确保拥有所有权限）
        roleService.setRolePermissions(roleId, permissionIds)
        return
    }

    // 角色不存在，创建id=1的角色并绑定所有权限
    // 注意：由于需要指定 id=1，直接使用数据库操作
    const stmt = db.prepare(`
        INSERT INTO roles (id, name, description, created_at) 
        VALUES (?, ?, ?, ?)
    `)
    const now = Math.floor(Date.now() / 1000)
    stmt.run(roleId, SYSTEM_CONSTANTS.SUPER_ADMIN_ROLE_NAME, SYSTEM_CONSTANTS.SUPER_ADMIN_ROLE_DESC, now)

    // 设置权限
    roleService.setRolePermissions(roleId, permissionIds)
}
