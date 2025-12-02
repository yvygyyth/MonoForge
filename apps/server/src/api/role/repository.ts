import type { RoleDb, RoleInsertRow, RoleUpdateRow, RolePermission } from '@/api/role/type'
import type { RoleResponse, RoleWithPermissionsResponse, GetRolesPageRequest } from '@zjasjs/types'
import { QueryBuilder, type PaginatedResult } from '@/common/utils/db/queryBuilder'
import { db } from '@/db'

export class RoleRepository {
    // ==============================
    // 数据映射方法
    // ==============================

    /**
     * 将查询结果转换为Role对象
     */
    private mapRowToRole(row: any): RoleResponse {
        return {
            id: row.id,
            name: row.name,
            description: row.description,
            created_at: row.created_at
        }
    }

    /**
     * 将查询结果转换为RoleWithPermissions对象
     */
    private mapRowToRoleWithPermissions(row: any): RoleWithPermissionsResponse {
        return {
            id: row.id,
            name: row.name,
            description: row.description,
            created_at: row.created_at,
            permissionIds: row.permission_ids ? JSON.parse(row.permission_ids) : []
        }
    }

    // ==============================
    // 角色相关操作
    // ==============================

    /**
     * 获取所有角色（不包含权限信息）
     */
    findAllRoles(): RoleResponse[] {
        const data = new QueryBuilder<RoleDb>(db, 'roles').select('*').orderBy('created_at DESC').execute()
        return data.map((row) => this.mapRowToRole(row))
    }

    /**
     * 分页获取角色（包含权限信息）
     */
    queryRolesByParams(params: GetRolesPageRequest): PaginatedResult<RoleWithPermissionsResponse> {
        const page = params.page ?? 1
        const limit = params.limit ?? 20
        const [start, end] = params.time_range ?? []

        const qb = new QueryBuilder<any>(db, 'roles r')

        // 动态条件
        const { data, total } = qb
            .select(
                'r.id',
                'r.name',
                'r.description',
                'r.created_at',
                'json_group_array(rp.permission_id) as permission_ids'
            )
            .join('role_permissions', 'rp', 'r.id = rp.role_id', 'LEFT')
            .timeRange('r.created_at', start, end)
            .group((nested) => nested.like('r.name', params.keyword).like('r.description', params.keyword, 'OR'))
            .groupBy('r.id', 'r.name', 'r.description', 'r.created_at')
            .orderBy('r.created_at DESC')
            .paginate(page, limit, 'r.id')

        return {
            data: data.map((row) => this.mapRowToRoleWithPermissions(row)),
            total
        }
    }

    /**
     * 根据ID查找角色
     */
    findRoleById(id: number): RoleResponse | null {
        const data = new QueryBuilder<RoleDb>(db, 'roles').select('*').where('id = ?', [id]).execute()

        return data.length > 0 ? this.mapRowToRole(data[0]) : null
    }

    /**
     * 根据ID查找角色（包含权限信息）
     */
    findRoleWithPermissionsById(id: number): RoleWithPermissionsResponse | null {
        const data = new QueryBuilder<any>(db, 'roles r')
            .select(
                'r.id',
                'r.name',
                'r.description',
                'r.created_at',
                'json_group_array(rp.permission_id) as permission_ids'
            )
            .join('role_permissions', 'rp', 'r.id = rp.role_id', 'LEFT')
            .where('r.id = ?', [id])
            .groupBy('r.id', 'r.name', 'r.description', 'r.created_at')
            .execute()

        return data.length > 0 ? this.mapRowToRoleWithPermissions(data[0]) : null
    }

    /**
     * 创建角色
     */
    createRole(params: RoleInsertRow): RoleResponse {
        const stmt = db.prepare(`
            INSERT INTO roles (name, description) 
            VALUES (?, ?)
            RETURNING *
        `)
        const result = stmt.get(params.name, params.description || null) as RoleDb

        return this.mapRowToRole(result)
    }

    /**
     * 更新角色
     */
    updateRole(params: RoleUpdateRow): RoleResponse {
        // 构建更新字段
        const updates: string[] = []
        const values: any[] = []

        if (params.name !== undefined) {
            updates.push('name = ?')
            values.push(params.name)
        }
        if (params.description !== undefined) {
            updates.push('description = ?')
            values.push(params.description)
        }

        if (updates.length === 0) {
            // 如果没有要更新的字段，直接返回原角色
            const role = this.findRoleById(params.id)
            if (!role) {
                throw new Error('Role not found')
            }
            return role
        }

        values.push(params.id) // 最后添加 id 用于 WHERE 条件

        const stmt = db.prepare(`
            UPDATE roles
            SET ${updates.join(', ')}
            WHERE id = ?
            RETURNING *
        `)
        const result = stmt.get(...values) as RoleDb

        return this.mapRowToRole(result)
    }

    /**
     * 删除角色
     */
    deleteRole(id: number): boolean {
        const stmt = db.prepare(`DELETE FROM roles WHERE id = ?`)
        const result = stmt.run(id)
        return result.changes > 0
    }

    // ==============================
    // 角色权限关系操作
    // ==============================

    /**
     * 获取角色的所有权限ID
     */
    getRolePermissionIds(roleId: number): number[] {
        const data = new QueryBuilder<RolePermission>(db, 'role_permissions')
            .select('permission_id')
            .where('role_id = ?', [roleId])
            .execute()

        return data.map((row) => row.permission_id)
    }

    /**
     * 设置角色权限（覆盖模式）
     */
    setRolePermissions(roleId: number, permissionIds: number[]): boolean {
        const transaction = db.transaction(() => {
            // 1. 删除现有的角色权限关系
            const deleteStmt = db.prepare(`DELETE FROM role_permissions WHERE role_id = ?`)
            deleteStmt.run(roleId)

            // 2. 插入新的角色权限关系
            if (permissionIds.length > 0) {
                const insertStmt = db.prepare(`INSERT INTO role_permissions (role_id, permission_id) VALUES (?, ?)`)
                for (const permissionId of permissionIds) {
                    insertStmt.run(roleId, permissionId)
                }
            }

            return true
        })

        try {
            return transaction()
        } catch (error) {
            console.error('Set role permissions failed:', error)
            return false
        }
    }

    /**
     * 添加角色权限
     */
    addRolePermissions(roleId: number, permissionIds: number[]): boolean {
        if (permissionIds.length === 0) return true

        try {
            const checkStmt = db.prepare(`SELECT id FROM role_permissions WHERE role_id = ? AND permission_id = ?`)
            const insertStmt = db.prepare(`INSERT INTO role_permissions (role_id, permission_id) VALUES (?, ?)`)

            for (const permissionId of permissionIds) {
                // 检查是否已存在，避免重复插入
                const existing = checkStmt.get(roleId, permissionId)

                if (!existing) {
                    insertStmt.run(roleId, permissionId)
                }
            }
            return true
        } catch (error) {
            console.error('Add role permissions failed:', error)
            return false
        }
    }

    /**
     * 根据多个角色ID获取所有权限ID数组（去重）
     */
    getPermissionIdsByRoleIds(roleIds: number[]): number[] {
        if (roleIds.length === 0) return []

        const placeholders = roleIds.map(() => '?').join(',')
        const data = new QueryBuilder<RolePermission>(db, 'role_permissions')
            .select('DISTINCT permission_id')
            .where(`role_id IN (${placeholders})`, roleIds)
            .execute()

        return data.map((row) => row.permission_id)
    }
}

export const roleRepository = new RoleRepository()
