import type {
    Permission,
    PermissionAny,
    SavePermissionInput,
    GetPermissionNodesParams,
    GetPermissionsListParams
} from '@/api/permission/model'
import { QueryBuilder, type PaginatedResult } from '@/common/utils/queryBuilder'
import { dbManager } from '@/db'

/**
 * 解析 meta JSON 字符串为对象
 */
function parseMetaFields(permission: PermissionAny & { meta?: string | null }): PermissionAny {
    if (permission.meta && typeof permission.meta === 'string') {
        try {
            const meta = JSON.parse(permission.meta)
            return {
                ...permission,
                meta: meta
            } as PermissionAny
        } catch (e) {
            // JSON 解析失败，返回原对象
            return permission as PermissionAny
        }
    }
    return permission as PermissionAny
}

export class PermissionRepository {
    /**
     * 获取所有权限
     */
    findAllPermissions(): PermissionAny[] {
        const rows = new QueryBuilder<PermissionAny & { meta?: string | null }>(dbManager.getDB(), 'permissions')
            .select('*')
            .orderBy('parent_id ASC', 'id ASC')
            .execute()

        return rows.map(parseMetaFields)
    }

    /**
     * 根据parent_id获取权限节点
     */
    getPermissionNodesByParentId(params: GetPermissionNodesParams): PermissionAny[] {
        const rows = new QueryBuilder<PermissionAny & { meta?: string | null }>(dbManager.getDB(), 'permissions')
            .eq('parent_id', params.parent_id)
            .orderBy('id ASC')
            .execute()

        return rows.map(parseMetaFields)
    }

    /**
     * 检查权限是否有子权限
     */
    hasChildPermissions(permissionId: number): boolean {
        const database = dbManager.getDB()
        const stmt = database.prepare('SELECT COUNT(*) as count FROM permissions WHERE parent_id = ?')
        const result = stmt.get(permissionId) as { count: number }
        return result.count > 0
    }

    /**
     * 根据ID查找权限
     */
    findPermissionById(id: number): PermissionAny | null {
        const data = new QueryBuilder<PermissionAny & { meta?: string | null }>(dbManager.getDB(), 'permissions')
            .select('*')
            .eq('id', id)
            .execute()

        return data[0] ? parseMetaFields(data[0]) : null
    }

    /**
     * 根据权限ID数组获取权限列表
     */
    getPermissionsByIds(ids: number[]): PermissionAny[] {
        if (ids.length === 0) return []

        const data = new QueryBuilder<PermissionAny & { meta?: string | null }>(dbManager.getDB(), 'permissions')
            .select('*')
            .in('id', ids)
            .execute()

        return data.map(parseMetaFields)
    }

    /**
     * 获取权限列表（支持分页、类型筛选、名称搜索）
     */
    getPermissionsList(params: GetPermissionsListParams): PaginatedResult<PermissionAny> {
        const { page, limit } = params
        const results = new QueryBuilder<PermissionAny & { meta?: string | null }>(dbManager.getDB(), 'permissions')
            .eq('type', params.type)
            .like('name', params.name)
            .eq('access_level', params.access_level)
            .orderBy('parent_id ASC', 'id ASC')
            .paginate(page, limit)

        return {
            ...results,
            data: results.data.map(parseMetaFields)
        }
    }

    /**
     * UPSERT权限 (使用INSERT ... ON CONFLICT语法)
     * 注意：allowed_access_levels 字段必须由调用方提供
     */
    upsertPermission<T extends { id?: number }>(
        params: SavePermissionInput<T> & { allowed_access_levels: number }
    ): PermissionAny {
        const database = dbManager.getDB()

        // 构建 meta JSON 对象
        const metaObj: any = {}
        if (params.meta) {
            // 如果 params.meta 已经是对象，直接使用
            Object.assign(metaObj, params.meta)
        }
        const metaJson = Object.keys(metaObj).length > 0 ? JSON.stringify(metaObj) : null

        const stmt = database.prepare(`
            INSERT INTO permissions (id, name, type, meta, parent_id, access_level, allowed_access_levels)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                name = excluded.name,
                type = excluded.type,
                meta = excluded.meta,
                parent_id = excluded.parent_id,
                access_level = excluded.access_level,
                allowed_access_levels = excluded.allowed_access_levels
            RETURNING *
        `)

        const row = stmt.get(
            'id' in params ? params.id : null,
            params.name,
            params.type,
            metaJson,
            params.parent_id || null,
            params.access_level,
            params.allowed_access_levels
        ) as PermissionAny & { meta?: string | null }

        // 解析 meta JSON 字符串为对象
        return parseMetaFields(row)
    }
    /**
     * 删除权限（将子权限的parent_id置空，删除相关的角色权限关系）
     */
    deletePermission(id: number): boolean {
        const db = dbManager.getDB()

        const transaction = db.transaction(() => {
            // 1. 将子权限的 parent_id 置空
            db.prepare(`UPDATE permissions SET parent_id = NULL WHERE parent_id = ?`).run(id)

            // 2. 删除权限本身，role_permissions 会自动级联删除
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
}

export const permissionRepository = new PermissionRepository()
