import type { UpdatePermissionRequest, GetPermissionNodesRequest } from '@zjasjs/types'
import { AccessLevel, Enabled } from '@zjasjs/types'
import { QueryBuilder } from '@/common/utils/db/queryBuilder'
import { db } from '@/db'
import type { PermissionDb, PermissionInsertRow, PermissionUpdateSortRow, ApiPermissionUpdateRow } from './type'

export class PermissionRepository {
    /**
     * 获取所有权限
     */
    findAllPermissions(): PermissionDb[] {
        const rows = new QueryBuilder<PermissionDb>(db, 'permissions')
            .select('*')
            .orderBy('pid ASC', 'sort ASC', 'id ASC')
            .execute()

        return rows
    }

    /**
     * 根据pid获取权限节点
     * 支持模糊查询name（通过keyword字段）、精确查询type和access_level
     * pid语义：
     *   - undefined: 不传pid，返回全部权限
     *   - null: 传了pid但值为null，返回根权限（pid IS NULL）
     *   - number: 传了具体的pid值，返回该父权限的子权限
     */
    getPermissionNodesByParentId(params: GetPermissionNodesRequest): PermissionDb[] {
        const queryBuilder = new QueryBuilder<PermissionDb>(db, 'permissions')

        // 根据pid的不同值进行不同的查询
        if (params.pid === undefined) {
            // 不传pid，返回全部权限（不添加pid条件）
            // 不做任何处理，继续后续的查询条件
        } else if (params.pid === null) {
            // 传了pid但值为null，返回根权限（pid IS NULL）
            queryBuilder.where('pid IS NULL')
        } else {
            // 传了具体的pid值，返回该父权限的子权限
            queryBuilder.eq('pid', params.pid)
        }

        // 模糊查询name（通过keyword字段）
        queryBuilder.like('name', params.keyword)

        // 精确查询type
        queryBuilder.eq('type', params.type)

        // 精确查询access_level
        queryBuilder.eq('access_level', params.access_level)

        // 精确查询enabled
        queryBuilder.eq('enabled', params.enabled)

        const rows = queryBuilder.orderBy('sort ASC', 'id ASC').execute()
        return rows
    }

    /**
     * 检查权限是否有子权限
     */
    hasChildPermissions(permissionId: number): boolean {
        const stmt = db.prepare('SELECT COUNT(*) as count FROM permissions WHERE pid = ?')
        const result = stmt.get(permissionId) as { count: number }
        return result.count > 0
    }

    /**
     * 根据ID查找权限
     */
    findPermissionById(id: number): PermissionDb | null {
        const data = new QueryBuilder<PermissionDb>(db, 'permissions').select('*').eq('id', id).execute()

        return data[0] ? data[0] : null
    }

    /**
     * 根据权限ID数组获取权限列表
     */
    getPermissionsByIds(ids: number[]): PermissionDb[] {
        if (ids.length === 0) return []

        const data = new QueryBuilder<PermissionDb>(db, 'permissions').select('*').in('id', ids).execute()

        return data
    }

    /**
     * 创建权限
     * allowed_access_levels 字段必须由调用方提供
     */
    createPermission(params: PermissionInsertRow): PermissionDb {
        // 构建 meta JSON 对象
        const metaObj: any = {}
        if (params.meta) {
            Object.assign(metaObj, params.meta)
        }
        const metaJson = Object.keys(metaObj).length > 0 ? JSON.stringify(metaObj) : null

        // sort 字段：如果提供了就使用，否则使用数据库默认值 0
        // enabled 字段：如果提供了就使用，否则使用数据库默认值 Enabled.ENABLED
        // 使用 COALESCE 让数据库处理默认值，或者直接传值
        const stmt = db.prepare(`
            INSERT INTO permissions (id, name, code, type, meta, pid, sort, enabled, access_level, allowed_access_levels)
            VALUES (?, ?, ?, ?, ?, ?, COALESCE(?, 0), COALESCE(?, 1), ?, ?)
            RETURNING *
        `)

        const row = stmt.get(
            null,
            params.name,
            params.code,
            params.type,
            metaJson,
            params.pid, // pid 可以是 number | null，null 表示根节点
            params.sort, // undefined 会被转换为 NULL，COALESCE 会使用 0
            params.enabled, // undefined 会被转换为 NULL，COALESCE 会使用 1 (Enabled.ENABLED)
            params.access_level,
            params.allowed_access_levels
        ) as PermissionDb

        return row
    }

    /**
     * 更新权限
     * 直接更新 name, code, type, meta, pid, access_level 字段
     */
    updatePermission(params: UpdatePermissionRequest): PermissionDb {
        // 构建 meta JSON 对象
        const metaObj: any = {}
        if (params.meta) {
            Object.assign(metaObj, params.meta)
        }
        const metaJson = Object.keys(metaObj).length > 0 ? JSON.stringify(metaObj) : null

        // 如果提供了 sort 就更新，否则保持原值（使用 COALESCE 保持原值）
        // 如果提供了 enabled 就更新，否则保持原值（使用 COALESCE 保持原值）
        const stmt = db.prepare(`
            UPDATE permissions
            SET name = ?,
                code = ?,
                type = ?,
                meta = ?,
                pid = ?,
                sort = COALESCE(?, sort),
                enabled = COALESCE(?, enabled),
                access_level = ?
            WHERE id = ?
            RETURNING *
        `)

        const row = stmt.get(
            params.name,
            params.code,
            params.type,
            metaJson,
            params.pid,
            params.sort, // undefined 会被转换为 NULL，COALESCE 会使用原值 sort
            params.enabled, // undefined 会被转换为 NULL，COALESCE 会使用原值 enabled
            params.access_level,
            params.id
        ) as PermissionDb

        return row
    }

    /**
     * 更新 API 类型权限（type = 3）
     * 只更新允许修改的字段：name, enabled, access_level, sort, pid
     * 不更新 type, meta, code（这些字段保持不变）
     */
    updateApiPermission(params: ApiPermissionUpdateRow): PermissionDb {
        const stmt = db.prepare(`
            UPDATE permissions
            SET name = COALESCE(?, name),
                enabled = COALESCE(?, enabled),
                access_level = COALESCE(?, access_level),
                sort = COALESCE(?, sort),
                pid = COALESCE(?, pid)
            WHERE id = ? AND type = 3
            RETURNING *
        `)

        const row = stmt.get(params.name, params.enabled, params.access_level, params.sort, params.pid, params.id) as
            | PermissionDb
            | undefined

        if (!row) {
            throw new Error('API 权限不存在或更新失败')
        }

        return row
    }
    /**
     * 删除权限
     * 将子节点的 pid 设置为 null（变成根节点），然后删除当前节点
     */
    deletePermission(id: number): boolean {
        const transaction = db.transaction(() => {
            // 将所有子节点的 pid 设置为 null（变成根节点）
            db.prepare(`UPDATE permissions SET pid = NULL WHERE pid = ?`).run(id)

            // 删除权限本身，role_permissions 会自动级联删除
            const result = db.prepare(`DELETE FROM permissions WHERE id = ?`).run(id)

            return result.changes > 0
        })

        try {
            return transaction()
        } catch (error) {
            console.error('Delete permission failed:', error)
            return false
        }
    }

    /**
     * 更新节点的pid和sort
     * @param id 节点ID
     * @param pid 新的父节点ID（null表示根节点，undefined表示不改变父节点）
     * @param sort 新的排序值
     */
    updatePermissionPidAndSort(id: number, pid: number | null | undefined, sort: number): PermissionDb {
        const stmt = db.prepare(`
            UPDATE permissions 
            SET pid = COALESCE(?, pid), sort = ? 
            WHERE id = ?
            RETURNING *
        `)

        const result = stmt.get(pid ?? undefined, sort, id) as PermissionDb
        if (!result) {
            throw new Error('节点不存在')
        }

        return result
    }

    /**
     * 批量更新节点的sort值（用于重新分配排序）
     * @param updates 要更新的节点数组，包含id和新的sort值
     */
    batchUpdateSort(updates: PermissionUpdateSortRow[]): void {
        const stmt = db.prepare(`UPDATE permissions SET sort = ? WHERE id = ?`)
        for (const update of updates) {
            stmt.run(update.sort, update.id)
        }
    }

    /**
     * 获取所有公开和登录权限（PUBLIC 和 PROTECTED）
     * @returns 所有 access_level 为 PUBLIC(1) 或 PROTECTED(2) 的权限列表
     */
    getPublicAndProtectedPermissions(): PermissionDb[] {
        const rows = new QueryBuilder<PermissionDb>(db, 'permissions')
            .select('*')
            .eq('enabled', Enabled.ENABLED) // 只返回启用的权限
            .in('access_level', [AccessLevel.PUBLIC, AccessLevel.PROTECTED])
            .orderBy('pid ASC', 'sort ASC', 'id ASC')
            .execute()

        return rows
    }

    /**
     * 一次性获取角色权限和公开/登录权限
     * @param roleIds 角色ID数组
     * @returns 合并后的权限列表（已去重）
     */
    getMyPermissions(roleIds: number[]): PermissionDb[] {
        if (roleIds.length === 0) {
            // 如果没有角色，只返回公开和登录权限
            return this.getPublicAndProtectedPermissions()
        }

        // 构建角色权限的占位符
        const placeholders = roleIds.map(() => '?').join(',')

        // 使用 SQL 一次性查询：角色权限 OR 公开/登录权限
        const sql = `
            SELECT DISTINCT p.*
            FROM permissions p
            WHERE p.enabled = ${Enabled.ENABLED}
              AND (
                p.id IN (SELECT permission_id FROM role_permissions WHERE role_id IN (${placeholders}))
                OR p.access_level IN (${AccessLevel.PUBLIC}, ${AccessLevel.PROTECTED})
              )
            ORDER BY p.pid ASC, p.sort ASC, p.id ASC
        `

        const stmt = db.prepare(sql)
        const rows = stmt.all(...roleIds) as PermissionDb[]

        return rows
    }
}

export const permissionRepository = new PermissionRepository()
